"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { parseUnits } from "viem";
import { useAccount, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  Gift,
  Share2,
  Trophy,
  Users,
  X,
  Zap,
} from "lucide-react";

import SiteHeader from "@/components/site/site-header";
import { createClient } from "@/lib/supabase/client";
import { DNGT_AIRDROP_ABI } from "@/lib/web3/dngt-airdrop";

/* -------------------------------------------------------------------------- */
/* CONFIG                                                                     */
/* -------------------------------------------------------------------------- */

const AIRDROP_CAMPAIGN_ID = "bd5fb4d3-05d3-406c-a79f-08d21f8826c3";
const ONCHAIN_AIRDROP_CAMPAIGN_ID = BigInt(0);

const DNGT_AIRDROP_ADDRESS =
  "0x3Bd2dec89463d7bB64Ddeac104Ff91183C1584C1" as const;

const CLAIM_START = new Date("2026-10-13T00:00:00.000Z");
const CLAIM_END = new Date("2027-10-13T00:00:00.000Z");

/*
 * The Chair ladder is now owned by this page.
 * We do NOT use the old database rank_name/title values for the user's
 * displayed rank. This prevents the old "Novice" system from appearing.
 */
const CHAIR_LADDER = [
  { name: "Area Boy", title: "Area Boy", chairs: 0 },
  { name: "Chairman", title: "Chairman", chairs: 500 },
  { name: "Local Government Chairman", title: "Local Government Chairman", chairs: 2500 },
  { name: "Honourable Member", title: "Honourable Member", chairs: 10000 },
  { name: "House of Representatives", title: "House of Representatives", chairs: 30000 },
  { name: "Senator", title: "Senator", chairs: 75000 },
  { name: "Governor", title: "Governor", chairs: 200000 },
  { name: "Vice President", title: "Vice President", chairs: 500000 },
  { name: "President", title: "President", chairs: 1500000 },
  { name: "Oil Refinery Owner", title: "Oil Refinery Owner", chairs: 5000000 },
] as const;

type Dashboard = {
  username: string | null;
  referral_count: number | string;
  chairs: number | string;
};

type LeaderboardEntry = {
  rank: number;
  username: string;
  referrals: number | string;
  chairs: number | string;
};

type AirdropStatus = {
  campaign_id: string;
  campaign_name: string;
  campaign_status: string;
  allocation_pool: number | string;
  minimum_chairs: number | string;
  ends_at: string;
  eligible: boolean;
  eligibility_reason: string | null;
  wallet_address: string | null;
  chairs: number | string;
  allocation: number | string;
  allocation_percentage: number | string;
  claim_status: string;
  claimed_at: string | null;
  claim_transaction_hash: string | null;
};

type AirdropClaimData = {
  campaign_id: string;
  index: number;
  wallet_address: string;
  amount: string | number;
  proof: string[];
  claim_status: string;
  claimed_at: string | null;
  claim_transaction_hash: string | null;
};

type PageData = {
  dashboard: Dashboard | null;
  leaderboard: LeaderboardEntry[];
};

type ClaimPhase = "BEFORE" | "OPEN" | "ENDED";

function getRank(chairs: number) {
  type ChairRank = (typeof CHAIR_LADDER)[number];

  let current: ChairRank = CHAIR_LADDER[0];
  let next: ChairRank | null = CHAIR_LADDER[1];

  for (let i = 0; i < CHAIR_LADDER.length; i++) {
    if (chairs >= CHAIR_LADDER[i].chairs) {
      current = CHAIR_LADDER[i];
      next = CHAIR_LADDER[i + 1] ?? null;
    }
  }

  return { current, next };
}

function getProgress(chairs: number) {
  const { current, next } = getRank(chairs);

  if (!next) return 100;

  const range = next.chairs - current.chairs;
  const progress = ((chairs - current.chairs) / range) * 100;

  return Math.min(100, Math.max(0, progress));
}

function getClaimPhase(): ClaimPhase {
  const now = Date.now();

  if (now < CLAIM_START.getTime()) return "BEFORE";
  if (now >= CLAIM_END.getTime()) return "ENDED";

  return "OPEN";
}

function formatCountdown(target: Date) {
  const seconds = Math.max(0, Math.floor((target.getTime() - Date.now()) / 1000));

  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export default function AirdropPage() {
  const supabase = useMemo(() => createClient(), []);
  const { address } = useAccount();

  const {
    writeContract,
    data: claimTxHash,
    isPending: isClaimPending,
    error: claimWriteError,
  } = useWriteContract();

  const { isLoading: isClaimConfirming, isSuccess: isClaimConfirmed } =
    useWaitForTransactionReceipt({ hash: claimTxHash });

  const [page, setPage] = useState<PageData | null>(null);
  const [airdropStatus, setAirdropStatus] = useState<AirdropStatus | null>(null);
  const [claimData, setClaimData] = useState<AirdropClaimData | null>(null);

  const [loading, setLoading] = useState(true);
  const [airdropLoading, setAirdropLoading] = useState(true);
  const [airdropError, setAirdropError] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [redeemOpen, setRedeemOpen] = useState(false);
  const [now, setNow] = useState(Date.now());

  const loadPage = useCallback(async () => {
    setLoading(true);
    setAirdropLoading(true);
    setAirdropError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setPage(null);
        setAirdropStatus(null);
        setClaimData(null);
        return;
      }

      /*
       * Load the normal dashboard data and airdrop status together.
       *
       * IMPORTANT:
       * We deliberately do NOT call get_my_airdrop_claim_data here unless
       * the user is actually eligible. A user with no allocation should not
       * generate a 400 merely by opening this page.
       */
      const [referralResponse, statusResponse] = await Promise.all([
        supabase.rpc("get_referral_page_data", {
          p_user_id: user.id,
          p_limit: 20,
        }),
        supabase.rpc("get_my_airdrop_status", {
          p_campaign_id: AIRDROP_CAMPAIGN_ID,
        }),
      ]);

      const raw = (referralResponse.data ?? {}) as {
        dashboard?: Dashboard | null;
        leaderboard?: LeaderboardEntry[];
      };

      setPage({
        dashboard: raw.dashboard ?? null,
        leaderboard: Array.isArray(raw.leaderboard)
          ? raw.leaderboard.map((entry) => ({
              rank: Number(entry.rank),
              username: entry.username,
              referrals: Number(entry.referrals ?? 0),
              chairs: Number(entry.chairs ?? 0),
            }))
          : [],
      });

      if (statusResponse.error) {
        /*
         * "No allocation found" is treated as a normal non-eligible state.
         * Other status errors remain visible.
         */
        const message = statusResponse.error.message ?? "";

        if (
          message.toLowerCase().includes("no airdrop allocation") ||
          message.toLowerCase().includes("not eligible")
        ) {
          setAirdropStatus(null);
          setAirdropError(null);
        } else {
          console.error("[DNGT] AIRDROP STATUS ERROR:", statusResponse.error);
          setAirdropStatus(null);
          setAirdropError("Unable to load your airdrop status.");
        }
      } else {
        const status = statusResponse.data as AirdropStatus | null;
        setAirdropStatus(status);
        setAirdropError(null);

        /*
         * Only eligible users need the Merkle proof.
         * This eliminates the 400 seen in the browser console for users
         * who do not have an allocation.
         */
        if (status?.eligible) {
          const claimResponse = await supabase.rpc("get_my_airdrop_claim_data", {
            p_campaign_id: AIRDROP_CAMPAIGN_ID,
          });

          if (claimResponse.error) {
            console.error("[DNGT] CLAIM DATA ERROR:", claimResponse.error);
            setClaimData(null);
          } else {
            setClaimData(claimResponse.data as AirdropClaimData);
          }
        } else {
          setClaimData(null);
        }
      }
    } catch (error) {
      console.error("[DNGT] AIRDROP PAGE ERROR:", error);
      setAirdropError("Unable to load airdrop data.");
    } finally {
      setLoading(false);
      setAirdropLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isClaimConfirmed) return;

    const timer = window.setTimeout(() => {
      void loadPage();
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [isClaimConfirmed, loadPage]);

  const dashboard = page?.dashboard ?? null;
  const username = dashboard?.username ?? "";
  const referrals = Number(dashboard?.referral_count ?? 0);
  const chairs = Number(dashboard?.chairs ?? 0);

  /*
   * The displayed rank is calculated from Chairs.
   * The old database rank_name/title fields are intentionally ignored.
   */
  const { current: currentRank, next: nextRank } = getRank(chairs);
  const rankProgress = getProgress(chairs);
  const chairsToNext = nextRank ? Math.max(0, nextRank.chairs - chairs) : 0;

  const phase = useMemo(() => {
    void now;
    return getClaimPhase();
  }, [now]);

  const redemptionLabel = formatDate(CLAIM_START);
  const countdown = formatCountdown(CLAIM_START);

  const airdropEligible = Boolean(airdropStatus?.eligible);
  const airdropAllocation = Number(airdropStatus?.allocation ?? 0);
  const airdropChairs = Number(airdropStatus?.chairs ?? 0);
  const airdropPercentage = Number(
    airdropStatus?.allocation_percentage ?? 0,
  );

  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";
  const referralUrl = username
    ? `${siteUrl}/@${username}`
    : "";
  const displayReferralLink = username
    ? `dngt.io/@${username}`
    : "Loading…";

  const claimState =
    airdropStatus?.claim_status?.toUpperCase() === "CLAIMED"
      ? "CLAIMED"
      : phase === "BEFORE"
        ? "NOT_STARTED"
        : phase === "ENDED"
          ? "ENDED"
          : !address
            ? "CONNECT_WALLET"
            : claimData &&
                address.toLowerCase() !== claimData.wallet_address.toLowerCase()
              ? "WRONG_WALLET"
              : isClaimPending
                ? "SUBMITTING"
                : isClaimConfirming
                  ? "CONFIRMING"
                  : isClaimConfirmed
                    ? "CONFIRMED"
                    : "READY";

  async function copyReferralLink() {
    if (!referralUrl) return;

    await navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function shareReferral() {
    if (!referralUrl) return;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "$DNGT — THE MEME IPO",
          text: "Join DNGT through my referral link.",
          url: referralUrl,
        });
      } else {
        await copyReferralLink();
      }
    } catch {
      // User cancelled sharing.
    }
  }

  async function handleClaim() {
    setClaimError(null);

    if (phase === "BEFORE") {
      setClaimError("Claims have not opened yet.");
      return;
    }

    if (phase === "ENDED") {
      setClaimError("This claim campaign has ended.");
      return;
    }

    if (!address) {
      setClaimError("Connect the receiving wallet first.");
      return;
    }

    if (!claimData) {
      setClaimError("Your airdrop claim data is not available.");
      return;
    }

    if (address.toLowerCase() !== claimData.wallet_address.toLowerCase()) {
      setClaimError("Connect the wallet assigned to this airdrop.");
      return;
    }

    if (claimData.claim_status.toUpperCase() === "CLAIMED") {
      setClaimError("This airdrop has already been claimed.");
      return;
    }

    try {
      writeContract({
        address: DNGT_AIRDROP_ADDRESS,
        abi: DNGT_AIRDROP_ABI,
        functionName: "claim",
        args: [
          ONCHAIN_AIRDROP_CAMPAIGN_ID,
          BigInt(claimData.index),
          address,
          parseUnits(String(claimData.amount), 18),
          claimData.proof as `0x${string}`[],
        ],
      });
    } catch (error) {
      console.error("[DNGT] CLAIM ERROR:", error);
      setClaimError(
        error instanceof Error ? error.message : "Unable to submit claim.",
      );
    }
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F7F2] text-[#003B73]">
      <SiteHeader active="airdrop" />

      {/* HERO */}
      <section className="border-b border-[#003B73]/10 bg-white">
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-[120px] md:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <div className="mb-6 flex items-center gap-3 text-[9px] font-black tracking-[0.22em] text-[#0057A8]">
                <span className="h-[3px] w-8 bg-[#F5E900]" />
                THE CREW PROGRAM
              </div>

              <h1 className="text-5xl font-black leading-[0.84] tracking-[-0.065em] md:text-7xl lg:text-8xl">
                BRING
                <br />
                YOUR
                <br />
                <span className="text-[#0057A8]">CREW.</span>
              </h1>

              <p className="mt-8 max-w-xl text-sm leading-7 text-[#003B73]/60 md:text-base">
                Bring your people. Stack Chairs. Starting{" "}
                <strong className="font-black text-[#003B73]">
                  {redemptionLabel}
                </strong>
                , your Chairs can be redeemed for $DNGT.
              </p>

              <div className="mt-6 inline-flex items-center gap-3 border border-[#0057A8]/15 bg-[#0057A8]/[0.04] px-4 py-3">
                <ChairIcon size={17} />
                <span className="text-[9px] font-black tracking-[0.12em] text-[#0057A8]">
                  CHAIRS → $DNGT
                </span>
              </div>
            </div>

            <div className="bg-[#003B73] p-7 text-white md:p-8">
              <div className="text-[8px] font-black tracking-[0.2em] text-white/40">
                YOUR CHAIRS
              </div>

              <div className="mt-3 text-5xl font-black leading-none text-[#F5E900] md:text-6xl">
                {loading ? "—" : chairs.toLocaleString()}
              </div>

              <div className="mt-2 text-[8px] font-black tracking-[0.18em] text-white/40">
                REDEEMABLE FOR $DNGT FROM {redemptionLabel.toUpperCase()}
              </div>

              <div className="mt-8 grid grid-cols-2 gap-px bg-white/10">
                <HeroStat
                  label="REFERRALS"
                  value={loading ? "—" : referrals.toLocaleString()}
                />
                <HeroStat
                  label="RANK"
                  value={loading ? "—" : currentRank.name}
                />
              </div>

              <button
                type="button"
                onClick={() => setLeaderboardOpen(true)}
                className="mt-4 flex w-full items-center justify-between bg-white/10 px-4 py-4 text-left"
              >
                <span className="flex items-center gap-3">
                  <Trophy size={15} className="text-[#F5E900]" />
                  <span>
                    <span className="block text-[8px] font-black tracking-[0.18em] text-white/45">
                      COMMUNITY
                    </span>
                    <span className="mt-1 block text-xs font-black">
                      VIEW LEADERBOARD
                    </span>
                  </span>
                </span>
                <ArrowRight size={15} className="text-white/60" />
              </button>

              <button
                type="button"
                onClick={() => setRedeemOpen(true)}
                className="mt-2 flex w-full items-center justify-between bg-white/10 px-4 py-4 text-left"
              >
                <span className="flex items-center gap-3">
                  <ChairIcon size={17} className="text-[#F5E900]" />
                  <span>
                    <span className="block text-[8px] font-black tracking-[0.18em] text-white/45">
                      CHAIRS
                    </span>
                    <span className="mt-1 block text-xs font-black">
                      REDEEM CHAIRS
                    </span>
                  </span>
                </span>
                <ArrowRight size={15} className="text-white/60" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_370px]">
          <div>
            {/* REFERRAL */}
            <div className="bg-[#F5E900] p-6 md:p-8">
              <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.2em]">
                <Share2 size={15} />
                YOUR LINK
              </div>

              <h2 className="mt-5 text-3xl font-black leading-[0.9] tracking-[-0.05em] md:text-4xl">
                SHARE.
                <br />
                STACK.
                <br />
                REDEEM.
              </h2>

              <div className="mt-7 flex flex-col gap-2 sm:flex-row">
                <div className="flex min-w-0 flex-1 items-center border border-[#003B73]/15 bg-white px-4 py-4">
                  <span className="truncate text-xs font-black">
                    {displayReferralLink}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={copyReferralLink}
                  disabled={!username}
                  className="flex items-center justify-center gap-2 bg-[#003B73] px-6 py-4 text-[8px] font-black tracking-[0.15em] text-white disabled:opacity-50"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "COPIED" : "COPY LINK"}
                </button>

                <button
                  type="button"
                  onClick={shareReferral}
                  disabled={!username}
                  className="flex items-center justify-center gap-2 border-2 border-[#003B73] px-6 py-4 text-[8px] font-black tracking-[0.15em] disabled:opacity-50"
                >
                  <Share2 size={14} />
                  SHARE
                </button>
              </div>
            </div>

            {/* AIRDROP */}
            <div className="mt-12">
              <SectionHeading number="01" title="YOUR AIRDROP STATUS" />

              <div className="border border-[#003B73]/10 bg-white p-6 md:p-8">
                {airdropLoading ? (
                  <LoadingBlock />
                ) : airdropError ? (
                  <ErrorBlock message={airdropError} />
                ) : airdropEligible ? (
                  <>
                    <div className="text-[8px] font-black tracking-[0.18em] text-[#0057A8]">
                      ELIGIBLE
                    </div>

                    <div className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-5xl">
                      {airdropAllocation.toLocaleString()} DNGT
                    </div>

                    <p className="mt-3 text-xs text-[#003B73]/45">
                      Your allocation is based on the finalized Chair snapshot.
                    </p>

                    <div className="mt-8 grid gap-px border border-[#003B73]/10 bg-[#003B73]/10 sm:grid-cols-3">
                      <StatBox
                        label="SNAPSHOT CHAIRS"
                        value={airdropChairs.toLocaleString()}
                      />
                      <StatBox
                        label="ALLOCATION SHARE"
                        value={`${airdropPercentage.toFixed(2)}%`}
                      />
                      <StatBox
                        label="CLAIM STATUS"
                        value={airdropStatus?.claim_status ?? "UNCLAIMED"}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setRedeemOpen(true)}
                      className="mt-6 w-full bg-[#003B73] px-6 py-4 text-[9px] font-black tracking-[0.18em] text-white"
                    >
                      {phase === "BEFORE" ? "VIEW REDEMPTION" : "REDEEM DNGT"}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="text-[8px] font-black tracking-[0.18em] text-[#0057A8]">
                      NOT ELIGIBLE YET
                    </div>

                    <h3 className="mt-3 text-3xl font-black tracking-[-0.05em]">
                      KEEP BUILDING.
                    </h3>

                    <p className="mt-4 max-w-xl text-sm leading-6 text-[#003B73]/50">
                      Build your Chair balance and complete the requirements
                      for the finalized airdrop campaign.
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* CURRENT RANK */}
            <div className="mt-12">
              <SectionHeading number="02" title="YOUR CHAIRMAN RANK" />

              <div className="border border-[#003B73]/10 bg-white p-6 md:p-8">
                <div className="text-[8px] font-black tracking-[0.18em] text-[#0057A8]">
                  {currentRank.name.toUpperCase()}
                </div>

                <div className="mt-2 text-4xl font-black tracking-[-0.05em] md:text-5xl">
                  {currentRank.title}
                </div>

                <div className="mt-3 text-xs text-[#003B73]/45">
                  {nextRank
                    ? `${chairsToNext.toLocaleString()} Chairs to ${nextRank.name}`
                    : "You reached the top."}
                </div>

                <div className="mt-8 h-3 overflow-hidden bg-[#003B73]/[0.06]">
                  <div
                    className="h-full bg-[#0057A8] transition-all duration-700"
                    style={{ width: `${rankProgress}%` }}
                  />
                </div>

                <div className="mt-3 flex justify-between text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
                  <span>{chairs.toLocaleString()} CHAIRS</span>
                  <span>
                    {nextRank ? nextRank.chairs.toLocaleString() : "TOP"} CHAIRS
                  </span>
                </div>
              </div>
            </div>

            {/* LADDER */}
            <div className="mt-12">
              <SectionHeading number="03" title="CLIMB THE CHAIRMAN LADDER" />

              <div className="grid gap-2 sm:grid-cols-2">
                {CHAIR_LADDER.map((rank, index) => {
                  const isCurrent = rank.name === currentRank.name;

                  return (
                    <div
                      key={rank.name}
                      className={`flex items-center justify-between gap-4 border p-4 ${
                        isCurrent
                          ? "border-[#0057A8] bg-[#0057A8] text-white"
                          : "border-[#003B73]/10 bg-white"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center text-[8px] font-black ${
                            isCurrent
                              ? "bg-[#F5E900] text-[#003B73]"
                              : "bg-[#003B73] text-white"
                          }`}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div className="text-sm font-black">{rank.title}</div>
                      </div>

                      <div
                        className={`shrink-0 text-right text-[9px] font-black ${
                          isCurrent ? "text-[#F5E900]" : "text-[#0057A8]"
                        }`}
                      >
                        {rank.chairs.toLocaleString()}
                        <div className="mt-1 text-[6px] tracking-[0.12em] opacity-40">
                          CHAIRS
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="bg-[#003B73] p-6 text-white md:p-7">
              <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                <Gift size={15} />
                THE PAYOFF
              </div>

              <div className="mt-6 text-4xl font-black text-[#F5E900]">
                {redemptionLabel}
              </div>

              <div className="mt-3 text-[8px] font-black tracking-[0.18em] text-white/40">
                CHAIRS BECOME REDEEMABLE FOR $DNGT
              </div>
            </div>

            <div className="border border-[#003B73]/10 bg-white p-6 md:p-7">
              <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
                <Zap size={14} />
                EASY MODE
              </div>

              <div className="mt-6 space-y-5">
                <MiniStep number="01" title="BRING YOUR CREW" text="Share your personal link." />
                <MiniStep number="02" title="STACK CHAIRS" text="Successful referrals add to your Chair balance." />
                <MiniStep number="03" title="CLIMB" text="More Chairs unlock higher ranks." />
                <MiniStep number="04" title="REDEEM" text={`Use your Chairs for $DNGT from ${redemptionLabel}.`} />
              </div>
            </div>

            <div className="bg-[#F5E900] p-6">
              <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.18em]">
                <Users size={14} />
                WHAT'S NEXT
              </div>

              <h3 className="mt-5 text-2xl font-black leading-[0.9] tracking-[-0.04em]">
                MORE WAYS.
                <br />
                MORE CHAIRS.
              </h3>

              <Link
                href="/dashboard/missions"
                className="group mt-6 flex items-center justify-center gap-2 bg-[#003B73] px-5 py-4 text-[8px] font-black tracking-[0.15em] text-white"
              >
                EXPLORE
                <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* LEADERBOARD */}
      {leaderboardOpen && (
        <ModalBackdrop onClose={() => setLeaderboardOpen(false)}>
          <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden bg-[#F7F7F2]">
            <ModalHeader
              icon={<Trophy size={15} className="text-[#F5E900]" />}
              eyebrow="COMMUNITY"
              title="LEADERBOARD"
              onClose={() => setLeaderboardOpen(false)}
            />

            <div className="min-h-0 overflow-y-auto">
              {page?.leaderboard.length ? (
                page.leaderboard.map((entry) => {
                  const entryChairs = Number(entry.chairs);
                  const entryRank = getRank(entryChairs);
                  const isCurrent =
                    entry.username.toLowerCase() === username.toLowerCase();

                  return (
                    <div
                      key={`${entry.rank}-${entry.username}`}
                      className={`grid grid-cols-[48px_1fr_75px_85px] items-center border-b border-[#003B73]/[0.07] px-4 py-5 ${
                        isCurrent ? "bg-[#F5E900]/20" : "bg-white"
                      }`}
                    >
                      <div className="text-sm font-black">{entry.rank}</div>

                      <div className="min-w-0">
                        <div className="truncate text-sm font-black">
                          @{entry.username}
                        </div>
                        <div className="mt-1 truncate text-[7px] font-black tracking-[0.1em] text-[#003B73]/30">
                          const entryRank = getRank(entryChairs);
                        </div>
                      </div>

                      <div className="text-right text-sm font-black">
                        {Number(entry.referrals).toLocaleString()}
                      </div>

                      <div className="text-right text-sm font-black text-[#0057A8]">
                        {entryChairs.toLocaleString()}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white px-6 py-14 text-center">
                  <Trophy size={22} className="mx-auto text-[#003B73]/25" />
                  <p className="mt-4 text-[9px] font-black tracking-[0.16em] text-[#003B73]/40">
                    {loading ? "LOADING" : "NO RANKINGS YET"}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-[#003B73]/10 bg-white px-5 py-4">
              <button
                type="button"
                onClick={() => setLeaderboardOpen(false)}
                className="bg-[#003B73] px-5 py-3 text-[8px] font-black tracking-[0.15em] text-white"
              >
                CLOSE
              </button>
            </div>
          </div>
        </ModalBackdrop>
      )}

      {/* REDEEM / CLAIM */}
      {redeemOpen && (
        <ModalBackdrop onClose={() => setRedeemOpen(false)}>
          <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden bg-[#F7F7F2]">
            <ModalHeader
              icon={<ChairIcon size={17} className="text-[#F5E900]" />}
              eyebrow="CHAIRS"
              title="REDEEM DNGT"
              onClose={() => setRedeemOpen(false)}
            />

            <div className="overflow-y-auto bg-white px-6 py-10 sm:px-8">
              {!airdropEligible ? (
                <div className="text-center">
                  <ChairIcon size={30} className="mx-auto text-[#003B73]" />
                  <h3 className="mt-6 text-2xl font-black">NOT ELIGIBLE</h3>
                  <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-[#003B73]/55">
                    Your account does not currently have a finalized airdrop
                    allocation.
                  </p>
                </div>
              ) : phase === "BEFORE" ? (
                <div className="text-center">
                  <div className="text-[8px] font-black tracking-[0.18em] text-[#0057A8]">
                    REDEMPTION OPENS
                  </div>

                  <h3 className="mt-3 text-3xl font-black">{redemptionLabel}</h3>

                  <div className="mt-8 grid grid-cols-4 gap-2">
                    <CountdownBox value={countdown.days} label="DAYS" />
                    <CountdownBox value={countdown.hours} label="HOURS" />
                    <CountdownBox value={countdown.minutes} label="MIN" />
                    <CountdownBox value={countdown.seconds} label="SEC" />
                  </div>

                  <div className="mt-7 border border-[#003B73]/10 bg-[#F7F7F2] p-5">
                    <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
                      YOUR ALLOCATION
                    </div>
                    <div className="mt-2 text-3xl font-black text-[#0057A8]">
                      {airdropAllocation.toLocaleString()} DNGT
                    </div>
                  </div>
                </div>
              ) : phase === "ENDED" ? (
                <div className="text-center">
                  <X size={30} className="mx-auto text-[#003B73]" />
                  <h3 className="mt-6 text-2xl font-black">CLAIMS CLOSED</h3>
                  <p className="mt-4 text-sm text-[#003B73]/50">
                    The claim window for this campaign has ended.
                  </p>
                </div>
              ) : (
                <div>
                  <div className="text-[8px] font-black tracking-[0.18em] text-[#0057A8]">
                    YOUR $DNGT ALLOCATION
                  </div>

                  <div className="mt-3 text-4xl font-black">
                    {airdropAllocation.toLocaleString()}
                  </div>

                  <div className="mt-1 text-[8px] font-black tracking-[0.14em] text-[#003B73]/35">
                    DNGT
                  </div>

                  <div className="mt-7 border border-[#003B73]/10 bg-[#F7F7F2] p-5">
                    <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
                      ASSIGNED WALLET
                    </div>
                    <div className="mt-2 text-sm font-black">
                      {claimData?.wallet_address
                        ? shortAddress(claimData.wallet_address)
                        : airdropStatus?.wallet_address
                          ? shortAddress(airdropStatus.wallet_address)
                          : "—"}
                    </div>
                  </div>

                  {claimState === "CONNECT_WALLET" && (
                    <ClaimNotice>
                      Connect the wallet assigned to this airdrop to continue.
                    </ClaimNotice>
                  )}

                  {claimState === "WRONG_WALLET" && (
                    <ClaimNotice>
                      The connected wallet does not match the wallet assigned to
                      this allocation.
                    </ClaimNotice>
                  )}

                  {claimState === "CLAIMED" && (
                    <ClaimNotice success>
                      This allocation has already been claimed.
                    </ClaimNotice>
                  )}

                  {claimError && (
                    <div className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                      {claimError}
                    </div>
                  )}

                  {claimWriteError && (
                    <div className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                      {claimWriteError.message}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleClaim}
                    disabled={[
                      "SUBMITTING",
                      "CONFIRMING",
                      "CONFIRMED",
                      "CLAIMED",
                      "CONNECT_WALLET",
                      "WRONG_WALLET",
                    ].includes(claimState)}
                    className="mt-6 w-full bg-[#003B73] px-6 py-4 text-[9px] font-black tracking-[0.18em] text-white disabled:opacity-50"
                  >
                    {claimState === "SUBMITTING"
                      ? "CONFIRM IN WALLET…"
                      : claimState === "CONFIRMING"
                        ? "CONFIRMING…"
                        : claimState === "CONFIRMED"
                          ? "CLAIM CONFIRMED"
                          : claimState === "CLAIMED"
                            ? "ALREADY CLAIMED"
                            : claimState === "CONNECT_WALLET"
                              ? "CONNECT WALLET"
                              : claimState === "WRONG_WALLET"
                                ? "WRONG WALLET"
                                : "CLAIM DNGT"}
                  </button>

                  {claimTxHash && (
                    <div className="mt-4 break-all text-[8px] text-[#003B73]/40">
                      Transaction:
                      <br />
                      {claimTxHash}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-[#003B73]/10 bg-white px-5 py-4">
              <button
                type="button"
                onClick={() => setRedeemOpen(false)}
                className="bg-[#003B73] px-5 py-3 text-[8px] font-black tracking-[0.15em] text-white"
              >
                CLOSE
              </button>
            </div>
          </div>
        </ModalBackdrop>
      )}

      <footer className="border-t border-[#003B73]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="text-[9px] font-black tracking-[0.18em] text-[#003B73]/35">
            $DNGT — THE MEME IPO
          </div>

          <div className="flex flex-wrap gap-5 text-[9px] font-black tracking-[0.14em] text-[#003B73]/45">
            <Link href="/dashboard">DASHBOARD</Link>
            <Link href="/application">GET $DNGT</Link>
            <Link href="/tokenomics">TOKENOMICS</Link>
            <Link href="/dashboard/airdrop">AIRDROP</Link>
            <Link href="/merch">MERCH</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* SMALL COMPONENTS                                                           */
/* -------------------------------------------------------------------------- */

function SectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <div className="mb-7">
      <div className="text-[8px] font-black tracking-[0.22em] text-[#0057A8]">
        {number} — {title === "YOUR AIRDROP STATUS" ? "AIRDROP" : "LEVEL UP"}
      </div>
      <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] md:text-4xl">
        {title}
      </h2>
    </div>
  );
}

function ModalBackdrop({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#003B73]/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </div>
  );
}

function ModalHeader({
  icon,
  eyebrow,
  title,
  onClose,
}: {
  icon: ReactNode;
  eyebrow: string;
  title: string;
  onClose: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center justify-between bg-[#003B73] px-5 py-5 text-white sm:px-7">
      <div>
        <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
          {icon}
          {eyebrow}
        </div>
        <h2 className="mt-2 text-2xl font-black tracking-[-0.04em]">
          {title}
        </h2>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="flex h-10 w-10 items-center justify-center bg-white/10"
        aria-label="Close"
      >
        <X size={18} />
      </button>
    </div>
  );
}

function CountdownBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="bg-[#003B73] p-3 text-white">
      <div className="text-xl font-black">{String(value).padStart(2, "0")}</div>
      <div className="mt-1 text-[6px] font-black tracking-[0.12em] text-white/40">
        {label}
      </div>
    </div>
  );
}

function ClaimNotice({
  children,
  success = false,
}: {
  children: ReactNode;
  success?: boolean;
}) {
  return (
    <div
      className={`mt-5 border px-4 py-4 text-xs leading-5 ${
        success
          ? "border-[#0057A8]/20 bg-[#0057A8]/[0.05] text-[#0057A8]"
          : "border-[#003B73]/10 bg-[#F7F7F2] text-[#003B73]/55"
      }`}
    >
      {children}
    </div>
  );
}

function LoadingBlock() {
  return (
    <div className="animate-pulse">
      <div className="h-3 w-32 bg-[#003B73]/10" />
      <div className="mt-5 h-10 w-64 bg-[#003B73]/10" />
      <div className="mt-4 h-4 w-full max-w-md bg-[#003B73]/10" />
    </div>
  );
}

function ErrorBlock({ message }: { message: string }) {
  return (
    <div>
      <div className="text-[8px] font-black tracking-[0.18em] text-red-600">
        AIRDROP STATUS
      </div>
      <p className="mt-4 text-sm leading-6 text-red-700">{message}</p>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white p-5">
      <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
        {label}
      </div>
      <div className="mt-2 text-xl font-black">{value}</div>
    </div>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#003B73] py-4 text-center">
      <div className="text-[7px] font-black tracking-[0.14em] text-white/30">
        {label}
      </div>
      <div className="mt-1 text-lg font-black text-white">{value}</div>
    </div>
  );
}

function MiniStep({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#003B73] text-[8px] font-black text-[#F5E900]">
        {number}
      </div>
      <div>
        <div className="text-[10px] font-black tracking-[0.05em]">{title}</div>
        <p className="mt-1 text-[11px] leading-5 text-[#003B73]/45">{text}</p>
      </div>
    </div>
  );
}

function ChairIcon({
  size = 20,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M7 5.5C7 4.672 7.672 4 8.5 4h7C16.328 4 17 4.672 17 5.5v5H7v-5Z" fill="currentColor" />
      <path d="M5 10.5h14c1.105 0 2 .895 2 2v1.5H3v-1.5c0-1.105.895-2 2-2Z" fill="currentColor" />
      <path d="M5 14h14v1.5c0 .828-.672 1.5-1.5 1.5h-11C5.672 17 5 16.328 5 15.5V14Z" fill="currentColor" />
      <path d="M6 17v3M18 17v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
