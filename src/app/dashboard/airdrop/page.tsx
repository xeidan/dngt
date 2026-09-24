"use client";

import { useEffect, useMemo, useState } from "react";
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

type DashboardData = {
  username: string | null;
  referral_count: number | string;
  chairs: number | string;
  referral_reward_chairs: number | string;
  rank_name: string;
  title: string;
  minimum_chairs: number | string;
  next_rank_name: string | null;
  next_rank_chairs: number | string | null;
  leaderboard_rank: number | string | null;
};

type LeaderboardEntry = {
  rank: number;
  username: string;
  referrals: number;
  chairs: number;
  rank_name: string;
  title: string;
};

type RankEntry = {
  rank_name: string;
  title: string;
  minimum_chairs: number | string;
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

const AIRDROP_CAMPAIGN_ID =
  "0f6a5902-b1a0-4ef5-86e9-b82faf3a461e";

type ReferralPageData = {
  dashboard: DashboardData | null;
  leaderboard: LeaderboardEntry[];
  ranks: RankEntry[];
  redemption_opens_at: string | null;
};

export default function ReferralsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [data, setData] = useState<ReferralPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [redeemOpen, setRedeemOpen] = useState(false);
  const [airdropStatus, setAirdropStatus] =
    useState<AirdropStatus | null>(null);
  const [airdropLoading, setAirdropLoading] = useState(true);
  const [airdropError, setAirdropError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadPage() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          if (mounted) setLoading(false);
          return;
        }

        const [
          { data: result, error },
          { data: airdropResult, error: airdropStatusError },
        ] = await Promise.all([
          supabase.rpc("get_referral_page_data", {
            p_user_id: user.id,
            p_limit: 20,
          }),
          supabase.rpc("get_my_airdrop_status", {
            p_campaign_id: AIRDROP_CAMPAIGN_ID,
          }),
        ]);

        if (airdropStatusError) {
          console.error(
            "DNGT AIRDROP STATUS ERROR:",
            airdropStatusError,
          );
          if (mounted) {
            setAirdropError("Unable to load your airdrop status.");
          }
        } else if (mounted) {
          setAirdropStatus(airdropResult as AirdropStatus);
        }

        if (error) {
          console.error("DNGT REFERRAL PAGE ERROR:", error);
          return;
        }

        if (!mounted) return;

        const raw = (result ?? {}) as Partial<ReferralPageData>;

        setData({
          dashboard: raw.dashboard ?? null,
          leaderboard: Array.isArray(raw.leaderboard)
            ? raw.leaderboard.map((entry) => ({
                rank: Number(entry.rank),
                username: entry.username,
                referrals: Number(entry.referrals),
                chairs: Number(entry.chairs),
                rank_name: entry.rank_name,
                title: entry.title,
              }))
            : [],
          ranks: Array.isArray(raw.ranks)
            ? raw.ranks.map((entry) => ({
                rank_name: entry.rank_name,
                title: entry.title,
                minimum_chairs: Number(entry.minimum_chairs),
              }))
            : [],
          redemption_opens_at: raw.redemption_opens_at ?? null,
        });
      } catch (error) {
        console.error("DNGT REFERRAL LOAD ERROR:", error);
      } finally {
        if (mounted) {
          setLoading(false);
          setAirdropLoading(false);
        }
      }
    }

    loadPage();

    return () => {
      mounted = false;
    };
  }, [supabase]);

  const dashboard = data?.dashboard ?? null;
  const username = dashboard?.username ?? "";
  const referrals = Number(dashboard?.referral_count ?? 0);
  const chairs = Number(dashboard?.chairs ?? 0);

  const airdropChairs = Number(airdropStatus?.chairs ?? 0);
  const airdropAllocation = Number(
    airdropStatus?.allocation ?? 0,
  );
  const airdropPercentage = Number(
    airdropStatus?.allocation_percentage ?? 0,
  );
  const airdropEligible = Boolean(airdropStatus?.eligible);

  const referralReward = Number(
    dashboard?.referral_reward_chairs ?? 0,
  );

  const currentRank = dashboard?.rank_name ?? "—";
  const currentTitle = dashboard?.title ?? "—";

  const nextRankName = dashboard?.next_rank_name ?? null;

  const nextRankChairs =
    dashboard?.next_rank_chairs == null
      ? null
      : Number(dashboard.next_rank_chairs);

  const rankProgress =
    nextRankChairs !== null && nextRankChairs > 0
      ? Math.min(100, Math.max(0, (chairs / nextRankChairs) * 100))
      : 100;

  const chairsToNext =
    nextRankChairs === null
      ? 0
      : Math.max(0, nextRankChairs - chairs);

  const nextRankTitle =
    nextRankChairs === null
      ? null
      : data?.ranks.find(
          (rank) => Number(rank.minimum_chairs) === nextRankChairs,
        )?.title ?? nextRankName;

  const redemptionDate = data?.redemption_opens_at
    ? new Date(data.redemption_opens_at)
    : null;

  const redemptionLabel =
    redemptionDate && !Number.isNaN(redemptionDate.getTime())
      ? redemptionDate.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
      : "13 Oct";

  const siteUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "";

  const referralPath = username ? `/@${username}` : "";

  const referralUrl = siteUrl
    ? `${siteUrl}${referralPath}`
    : referralPath;

  const displayReferralLink = username
    ? `dngt.io/@${username}`
    : "Loading…";

  async function copyReferralLink() {
    if (!referralUrl) return;

    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);

      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("DNGT COPY ERROR:", error);
    }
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

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F7F2] text-[#003B73]">
      <SiteHeader active="airdrop" />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#003B73]/10 bg-white">
        <div
          className="pointer-events-none absolute -right-10 -top-20 text-[280px] font-black leading-none text-[#003B73]/[0.025]"
          aria-hidden="true"
        >
          #
        </div>

        <div className="mx-auto max-w-7xl px-5 pb-14 pt-[120px] md:px-8 md:pb-20">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <div className="mb-6 flex items-center gap-3 text-[9px] font-black tracking-[0.22em] text-[#0057A8]">
                <span className="h-[3px] w-8 bg-[#F5E900]" />
                THE CREW PROGRAM
              </div>

              <h1 className="max-w-4xl text-5xl font-black leading-[0.84] tracking-[-0.065em] md:text-7xl lg:text-8xl">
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

            <div className="relative overflow-hidden bg-[#003B73] p-7 text-white md:p-8">
              <div
                className="pointer-events-none absolute -right-5 -top-10 text-[180px] font-black leading-none text-white/[0.025]"
                aria-hidden="true"
              >
                #
              </div>

              <div className="relative">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[8px] font-black tracking-[0.2em] text-white/40">
                      YOUR CHAIRS
                    </div>

                    <div className="mt-3 text-5xl font-black leading-none tracking-[-0.06em] text-[#F5E900] md:text-6xl">
                      {loading ? "—" : chairs.toLocaleString()}
                    </div>

                    <div className="mt-2 text-[8px] font-black tracking-[0.18em] text-white/40">
                      REDEEMABLE FOR $DNGT FROM{" "}
                      {redemptionLabel.toUpperCase()}
                    </div>
                  </div>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F5E900] text-[#003B73]">
                    <ChairIcon size={20} />
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-px bg-white/10">
                  <HeroStat
                    label="REFERRALS"
                    value={
                      loading ? "—" : referrals.toLocaleString()
                    }
                  />

                  <HeroStat
                    label="RANK"
                    value={loading ? "—" : currentRank}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setLeaderboardOpen(true)}
                  className="mt-4 flex w-full items-center justify-between bg-white/10 px-4 py-4 text-left transition hover:bg-white/15"
                >
                  <div className="flex items-center gap-3">
                    <Trophy size={15} className="text-[#F5E900]" />

                    <div>
                      <div className="text-[8px] font-black tracking-[0.18em] text-white/45">
                        COMMUNITY
                      </div>
                      <div className="mt-1 text-xs font-black">
                        VIEW LEADERBOARD
                      </div>
                    </div>
                  </div>

                  <ArrowRight size={15} className="text-white/60" />
                </button>

                <button
                  type="button"
                  onClick={() => setRedeemOpen(true)}
                  className="mt-2 flex w-full items-center justify-between bg-white/10 px-4 py-4 text-left transition hover:bg-white/15"
                >
                  <div className="flex items-center gap-3">
                    <ChairIcon size={17} className="text-[#F5E900]" />

                    <div>
                      <div className="text-[8px] font-black tracking-[0.18em] text-white/45">
                        CHAIRS
                      </div>
                      <div className="mt-1 text-xs font-black">
                        REDEEM CHAIRS
                      </div>
                    </div>
                  </div>

                  <ArrowRight size={15} className="text-white/60" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_370px]">
          <div>
            {/* SHARE */}
            <div className="relative overflow-hidden bg-[#F5E900] p-6 md:p-8">
              <div
                className="pointer-events-none absolute -right-5 -top-10 text-[170px] font-black leading-none text-[#003B73]/[0.045]"
                aria-hidden="true"
              >
                ↗
              </div>

              <div className="relative">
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

                <p className="mt-4 max-w-lg text-xs leading-5 text-[#003B73]/60">
                  Send your link. When someone joins through it,
                  your account gets the configured Chair reward.
                  Build your balance now for redemption from{" "}
                  {redemptionLabel}.
                </p>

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
                    className="flex items-center justify-center gap-2 bg-[#003B73] px-6 py-4 text-[8px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {copied ? (
                      <>
                        <Check size={14} />
                        COPIED
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        COPY LINK
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={shareReferral}
                    disabled={!username}
                    className="flex items-center justify-center gap-2 border-2 border-[#003B73] px-6 py-4 text-[8px] font-black tracking-[0.15em] text-[#003B73] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Share2 size={14} />
                    SHARE
                  </button>
                </div>
              </div>
            </div>

            {/* AIRDROP STATUS */}
            <div className="mt-12">
              <div className="mb-7">
                <div className="text-[8px] font-black tracking-[0.22em] text-[#0057A8]">
                  01 — AIRDROP
                </div>

                <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] md:text-4xl">
                  YOUR AIRDROP STATUS
                </h2>
              </div>

              <div className="border border-[#003B73]/10 bg-white p-6 md:p-8">
                {airdropLoading ? (
                  <div>
                    <div className="text-[8px] font-black tracking-[0.18em] text-[#0057A8]">
                      CHECKING ELIGIBILITY
                    </div>
                    <p className="mt-4 text-sm text-[#003B73]/45">
                      Loading your airdrop status…
                    </p>
                  </div>
                ) : airdropError ? (
                  <div>
                    <div className="text-[8px] font-black tracking-[0.18em] text-red-600">
                      AIRDROP STATUS
                    </div>
                    <p className="mt-4 text-sm leading-6 text-red-700">
                      {airdropError}
                    </p>
                  </div>
                ) : airdropEligible ? (
                  <>
                    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.18em] text-[#0057A8]">
                          <ChairIcon size={15} />
                          ELIGIBLE
                        </div>

                        <div className="mt-3 text-4xl font-black leading-none tracking-[-0.05em] md:text-5xl">
                          {airdropAllocation.toLocaleString()} DNGT
                        </div>

                        <p className="mt-3 text-xs text-[#003B73]/45">
                          Your current airdrop allocation is based on your
                          frozen Chair snapshot.
                        </p>
                      </div>

                      <div className="text-left md:text-right">
                        <div className="text-3xl font-black tracking-[-0.05em]">
                          {airdropChairs.toLocaleString()}
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-[8px] font-black tracking-[0.14em] text-[#003B73]/35 md:justify-end">
                          <ChairIcon size={13} />
                          CHAIRS
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 grid gap-px border border-[#003B73]/10 bg-[#003B73]/10 sm:grid-cols-3">
                      <div className="bg-white p-5">
                        <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
                          ALLOCATION SHARE
                        </div>
                        <div className="mt-2 text-xl font-black">
                          {airdropPercentage.toFixed(2)}%
                        </div>
                      </div>

                      <div className="bg-white p-5">
                        <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
                          CLAIM STATUS
                        </div>
                        <div className="mt-2 text-xl font-black text-[#0057A8]">
                          {airdropStatus?.claim_status ?? "UNCLAIMED"}
                        </div>
                      </div>

                      <div className="bg-white p-5">
                        <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
                          REDEMPTION
                        </div>
                        <div className="mt-2 text-xl font-black">
                          {redemptionLabel}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-[#003B73]/10 pt-5">
                      <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
                        RECEIVING WALLET
                      </div>
                      <div className="mt-2 break-all font-mono text-[10px] text-[#003B73]/60">
                        {airdropStatus?.wallet_address ?? "—"}
                      </div>
                    </div>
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
                      {airdropStatus?.eligibility_reason ===
                      "WALLET_NOT_CONNECTED"
                        ? "Connect your wallet to qualify for the airdrop."
                        : airdropStatus?.eligibility_reason ===
                          "EMAIL_NOT_VERIFIED"
                        ? "Verify your email to qualify for the airdrop."
                        : airdropStatus?.eligibility_reason ===
                          "NOT_ENOUGH_CHAIRS"
                        ? "Earn at least 1 Chair to qualify for the airdrop."
                        : "Complete the required account activity to qualify."}
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* RANK */}
            <div className="mt-12">
              <div className="mb-7">
                <div className="text-[8px] font-black tracking-[0.22em] text-[#0057A8]">
                  01 — LEVEL UP
                </div>

                <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] md:text-4xl">
                  {loading ? "YOUR RANK" : currentTitle}
                </h2>
              </div>

              <div className="border border-[#003B73]/10 bg-white p-6 md:p-8">
                <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
                  <div>
                    <div className="text-[8px] font-black tracking-[0.18em] text-[#0057A8]">
                      {loading ? "—" : currentRank.toUpperCase()}
                    </div>

                    <div className="mt-2 text-4xl font-black leading-none tracking-[-0.05em] md:text-5xl">
                      {loading ? "—" : currentTitle}
                    </div>

                    <div className="mt-3 text-xs text-[#003B73]/45">
                      {nextRankName
                        ? `${chairsToNext.toLocaleString()} Chairs to ${nextRankTitle}`
                        : "You reached the top."}
                    </div>
                  </div>

                  <div className="text-left md:text-right">
                    <div className="flex items-center gap-2 md:justify-end">
                      <ChairIcon size={17} />
                      <div className="text-3xl font-black tracking-[-0.05em]">
                        {loading ? "—" : chairs.toLocaleString()}
                      </div>
                    </div>

                    <div className="mt-1 text-[8px] font-black tracking-[0.14em] text-[#003B73]/35">
                      CHAIRS
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <div className="h-3 overflow-hidden bg-[#003B73]/[0.06]">
                    <div
                      className="h-full bg-[#0057A8] transition-all duration-700"
                      style={{ width: `${rankProgress}%` }}
                    />
                  </div>

                  <div className="mt-3 flex justify-between text-[8px] font-black tracking-[0.1em] text-[#003B73]/35">
                    <span>
                      {loading
                        ? "—"
                        : `${chairs.toLocaleString()} CHAIRS`}
                    </span>

                    <span>
                      {nextRankChairs !== null
                        ? `${nextRankChairs.toLocaleString()} CHAIRS`
                        : "TOP"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ALL RANKS */}
            <div className="mt-12">
              <div className="mb-7">
                <div className="text-[8px] font-black tracking-[0.22em] text-[#0057A8]">
                  02 — THE LADDER
                </div>

                <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] md:text-4xl">
                  CLIMB THE CHAIRMAN LADDER
                </h2>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {data?.ranks.length ? (
                  data.ranks.map((rank, index) => {
                    const isCurrent =
                      rank.title === currentTitle;

                    return (
                      <div
                        key={rank.rank_name}
                        className={`flex items-center justify-between gap-4 border p-4 transition ${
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

                          <div className="min-w-0">
                            <div className="truncate text-sm font-black">
                              {rank.title}
                            </div>


                          </div>
                        </div>

                        <div
                          className={`shrink-0 text-right text-[9px] font-black ${
                            isCurrent
                              ? "text-[#F5E900]"
                              : "text-[#0057A8]"
                          }`}
                        >
                          {rank.minimum_chairs.toLocaleString()}

                          <div
                            className={`mt-1 text-[6px] tracking-[0.12em] ${
                              isCurrent
                                ? "text-white/40"
                                : "text-[#003B73]/25"
                            }`}
                          >
                            CHAIRS
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="border border-[#003B73]/10 bg-white p-6 text-sm text-[#003B73]/45 sm:col-span-2">
                    Rank ladder loading…
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SIDE */}
          <aside className="space-y-5">
            <div className="bg-[#003B73] p-6 text-white md:p-7">
              <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                <Gift size={15} />
                THE PAYOFF
              </div>

              <div className="mt-6">
                <div className="text-4xl font-black leading-none tracking-[-0.06em] text-[#F5E900]">
                  {redemptionLabel}
                </div>

                <div className="mt-3 text-[8px] font-black tracking-[0.18em] text-white/40">
                  CHAIRS BECOME REDEEMABLE FOR $DNGT
                </div>
              </div>

              <div className="mt-7 border-t border-white/10 pt-5">
                <p className="text-xs leading-5 text-white/50">
                  Build your Chair balance before redemption
                  opens. The conversion and redemption flow can
                  be configured separately without changing this
                  engagement system.
                </p>
              </div>
            </div>

            <div className="border border-[#003B73]/10 bg-white p-6 md:p-7">
              <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.18em] text-[#0057A8]">
                <Zap size={14} />
                EASY MODE
              </div>

              <div className="mt-6 space-y-5">
                <MiniStep
                  number="01"
                  title="BRING YOUR CREW"
                  text="Share your personal link."
                />

                <MiniStep
                  number="02"
                  title="STACK CHAIRS"
                  text="Successful referrals add to your Chair balance."
                />

                <MiniStep
                  number="03"
                  title="CLIMB"
                  text="More Chairs unlock higher ranks."
                />

                <MiniStep
                  number="04"
                  title="REDEEM"
                  text={`Use your Chairs for $DNGT from ${redemptionLabel}.`}
                />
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

              <p className="mt-4 text-xs leading-5 text-[#003B73]/55">
                Missions, streaks and community activities can
                plug into the same Chair system later.
              </p>

              <Link
                href="/dashboard/missions"
                className="group mt-6 flex items-center justify-center gap-2 bg-[#003B73] px-5 py-4 text-[8px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
              >
                EXPLORE
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>

            <Link
              href="/application"
              className="group flex items-center justify-between border border-[#003B73]/10 bg-white p-5 transition hover:border-[#003B73]/25"
            >
              <div>
                <div className="text-[7px] font-black tracking-[0.16em] text-[#003B73]/35">
                  WANT $DNGT?
                </div>

                <div className="mt-1 text-sm font-black">
                  GET $DNGT
                </div>
              </div>

              <div className="flex h-9 w-9 items-center justify-center bg-[#003B73] text-white transition group-hover:bg-[#0057A8]">
                <ArrowRight size={14} />
              </div>
            </Link>
          </aside>
        </div>
      </section>

      {/* LEADERBOARD MODAL */}
      {leaderboardOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#003B73]/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setLeaderboardOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="leaderboard-title"
            className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden bg-[#F7F7F2] shadow-2xl"
          >
            {/* MODAL HEADER */}
            <div className="flex shrink-0 items-center justify-between bg-[#003B73] px-5 py-5 text-white sm:px-7">
              <div>
                <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                  <Trophy size={15} />
                  COMMUNITY RANKINGS
                </div>

                <h2
                  id="leaderboard-title"
                  className="mt-2 text-2xl font-black tracking-[-0.04em] sm:text-3xl"
                >
                  LEADERBOARD
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setLeaderboardOpen(false)}
                aria-label="Close leaderboard"
                className="flex h-10 w-10 shrink-0 items-center justify-center bg-white/10 text-white transition hover:bg-white/20"
              >
                <X size={18} />
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="min-h-0 overflow-y-auto">
              <div className="grid grid-cols-[48px_1fr_85px_95px] border-b border-[#003B73]/10 bg-white px-4 py-4 text-[8px] font-black tracking-[0.14em] text-[#003B73]/40 sm:grid-cols-[58px_1fr_100px_120px] sm:px-6">
                <div>#</div>
                <div>MEMBER</div>
                <div className="text-right">REFERRALS</div>
                <div className="text-right">CHAIRS</div>
              </div>

              {data?.leaderboard.length ? (
                data.leaderboard.map((entry) => {
                  const isCurrent =
                    entry.username.toLowerCase() ===
                    username.toLowerCase();

                  return (
                    <div
                      key={`${entry.rank}-${entry.username}`}
                      className={`grid grid-cols-[48px_1fr_85px_95px] items-center border-b border-[#003B73]/[0.07] px-4 py-5 last:border-b-0 sm:grid-cols-[58px_1fr_100px_120px] sm:px-6 ${
                        isCurrent
                          ? "bg-[#F5E900]/20"
                          : "bg-white"
                      }`}
                    >
                      <div>
                        {entry.rank <= 3 ? (
                          <div
                            className={`flex h-7 w-7 items-center justify-center text-[9px] font-black ${
                              entry.rank === 1
                                ? "bg-[#003B73] text-white"
                                : "border border-[#003B73]/15"
                            }`}
                          >
                            {entry.rank}
                          </div>
                        ) : (
                          <span className="pl-2 text-[9px] font-black text-[#003B73]/45">
                            {entry.rank}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-black">
                            @{entry.username}
                          </span>

                          {isCurrent && (
                            <span className="hidden border border-[#0057A8]/20 bg-[#0057A8]/5 px-2 py-1 text-[7px] font-black tracking-[0.12em] text-[#0057A8] sm:inline-block">
                              YOU
                            </span>
                          )}
                        </div>

                        <div className="mt-1 truncate text-[7px] font-black tracking-[0.1em] text-[#003B73]/30">
                          {entry.title}
                        </div>
                      </div>

                      <div className="text-right text-sm font-black">
                        {entry.referrals.toLocaleString()}
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-black text-[#0057A8]">
                          {entry.chairs.toLocaleString()}
                        </div>

                        <div className="mt-1 text-[7px] font-black tracking-[0.1em] text-[#003B73]/30">
                          CHAIRS
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white px-6 py-14 text-center">
                  <Trophy
                    size={22}
                    className="mx-auto text-[#003B73]/25"
                  />

                  <p className="mt-4 text-[9px] font-black tracking-[0.16em] text-[#003B73]/40">
                    {loading ? "LOADING" : "NO RANKINGS YET"}
                  </p>
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}
            <div className="flex shrink-0 items-center justify-between border-t border-[#003B73]/10 bg-white px-5 py-4 sm:px-6">
              <div className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/35">
                TOP {data?.leaderboard.length ?? 0}
              </div>

              <button
                type="button"
                onClick={() => setLeaderboardOpen(false)}
                className="bg-[#003B73] px-5 py-3 text-[8px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REDEEM CHAIRS MODAL */}
      {redeemOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#003B73]/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setRedeemOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="redeem-title"
            className="flex w-full max-w-lg flex-col overflow-hidden bg-[#F7F7F2] shadow-2xl"
          >
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between bg-[#003B73] px-5 py-5 text-white sm:px-7">
              <div>
                <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                  <ChairIcon size={17} />
                  CHAIRS
                </div>

                <h2
                  id="redeem-title"
                  className="mt-2 text-2xl font-black tracking-[-0.04em] sm:text-3xl"
                >
                  REDEEM CHAIRS
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setRedeemOpen(false)}
                aria-label="Close chair redemption modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center bg-white/10 text-white transition hover:bg-white/20"
              >
                <X size={18} />
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="bg-white px-6 py-10 text-center sm:px-8 sm:py-12">
              <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#F5E900] text-[#003B73]">
                <ChairIcon size={25} />
              </div>

              <h3 className="mt-6 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
                NOT AVAILABLE YET
              </h3>

              <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-[#003B73]/55">
                Chairs can&apos;t be redeemed until <strong className="font-black text-[#003B73]">13 October 2026</strong>. Keep earning Chairs and come back when redemption opens.
              </p>
            </div>

            {/* MODAL FOOTER */}
            <div className="flex justify-end border-t border-[#003B73]/10 bg-white px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => setRedeemOpen(false)}
                className="bg-[#003B73] px-5 py-3 text-[8px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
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

function HeroStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="bg-[#003B73] py-4 text-center">
      <div className="text-[7px] font-black tracking-[0.14em] text-white/30">
        {label}
      </div>

      <div className="mt-1 text-lg font-black text-white">
        {value}
      </div>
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
        <div className="text-[10px] font-black tracking-[0.05em]">
          {title}
        </div>

        <p className="mt-1 text-[11px] leading-5 text-[#003B73]/45">
          {text}
        </p>
      </div>
    </div>
  );
}

function ChairIcon({ size = 20, className }: { size?: number; className?: string }) {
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
      <path
        d="M7 5.5C7 4.672 7.672 4 8.5 4h7C16.328 4 17 4.672 17 5.5v5H7v-5Z"
        fill="currentColor"
      />
      <path
        d="M5 10.5h14c1.105 0 2 .895 2 2v1.5H3v-1.5c0-1.105.895-2 2-2Z"
        fill="currentColor"
      />
      <path
        d="M5 14h14v1.5c0 .828-.672 1.5-1.5 1.5h-11C5.672 17 5 16.328 5 15.5V14Z"
        fill="currentColor"
      />
      <path
        d="M6 17v3M18 17v3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}