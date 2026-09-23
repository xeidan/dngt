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

        const { data: result, error } = await supabase.rpc(
          "get_referral_page_data",
          {
            p_user_id: user.id,
            p_limit: 20,
          },
        );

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
          redemption_opens_at:
            raw.redemption_opens_at ?? null,
        });
      } catch (error) {
        console.error("DNGT REFERRAL LOAD ERROR:", error);
      } finally {
        if (mounted) setLoading(false);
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
  const referralReward = Number(
    dashboard?.referral_reward_chairs ?? 0,
  );

  const currentRank = dashboard?.rank_name ?? "—";
  const currentTitle = dashboard?.title ?? "—";
  const minimumChairs = Number(
    dashboard?.minimum_chairs ?? 0,
  );

  const nextRankName = dashboard?.next_rank_name ?? null;
  const nextRankChairs =
    dashboard?.next_rank_chairs == null
      ? null
      : Number(dashboard.next_rank_chairs);

  const leaderboardRank =
    dashboard?.leaderboard_rank == null
      ? null
      : Number(dashboard.leaderboard_rank);

  const rankProgress =
    nextRankChairs !== null && nextRankChairs > 0
      ? Math.min(100, Math.max(0, (chairs / nextRankChairs) * 100))
      : 100;

  const chairsToNext =
    nextRankChairs === null
      ? 0
      : Math.max(0, nextRankChairs - chairs);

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
    <main className="min-h-screen bg-[#F7F7F2] text-[#003B73]">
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
                <Gift size={15} className="text-[#0057A8]" />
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
                      REDEEMABLE FOR $DNGT FROM {redemptionLabel.toUpperCase()}
                    </div>
                  </div>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F5E900] text-[#003B73]">
                    <Trophy size={18} />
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

            {/* YOUR NUMBERS */}
            <div className="mt-12">
              <div className="mb-7">
                <div className="text-[8px] font-black tracking-[0.22em] text-[#0057A8]">
                  01 — YOUR NUMBERS
                </div>

                <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] md:text-4xl">
                  THE SCOREBOARD
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                  label="REFERRALS"
                  value={
                    loading ? "—" : referrals.toLocaleString()
                  }
                />
                <StatCard
                  label="CHAIRS"
                  value={loading ? "—" : chairs.toLocaleString()}
                />
                <StatCard
                  label="PER REFERRAL"
                  value={
                    loading
                      ? "—"
                      : referralReward.toLocaleString()
                  }
                />
              </div>
            </div>

            {/* RANK */}
            <div className="mt-12">
              <div className="mb-7">
                <div className="text-[8px] font-black tracking-[0.22em] text-[#0057A8]">
                  02 — LEVEL UP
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
                        ? `${chairsToNext.toLocaleString()} Chairs to ${nextRankName}`
                        : "You reached the top."}
                    </div>
                  </div>

                  <div className="text-left md:text-right">
                    <div className="text-3xl font-black tracking-[-0.05em]">
                      {loading ? "—" : chairs.toLocaleString()}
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
                  03 — THE LADDER
                </div>

                <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] md:text-4xl">
                  CLIMB THE CHAIRMAN LADDER
                </h2>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {data?.ranks.length ? (
                  data.ranks.map((rank, index) => {
                    const isCurrent = rank.rank_name === currentRank;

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
                            <div
                              className={`mt-1 text-[7px] font-black tracking-[0.14em] ${
                                isCurrent
                                  ? "text-white/55"
                                  : "text-[#003B73]/35"
                              }`}
                            >
                              {rank.rank_name.toUpperCase()}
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

            {/* LEADERBOARD */}
            <div className="mt-12">
              <div className="mb-7 flex items-end justify-between gap-5">
                <div>
                  <div className="text-[8px] font-black tracking-[0.22em] text-[#0057A8]">
                    04 — THE RANKINGS
                  </div>

                  <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] md:text-4xl">
                    LEADERBOARD
                  </h2>
                </div>

                {leaderboardRank && (
                  <div className="hidden text-right sm:block">
                    <div className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/35">
                      YOUR PLACE
                    </div>
                    <div className="mt-1 text-xl font-black">
                      #{leaderboardRank}
                    </div>
                  </div>
                )}
              </div>

              <div className="overflow-hidden border border-[#003B73]/10 bg-white">
                <div className="grid grid-cols-[50px_1fr_85px_100px] border-b border-[#003B73]/10 bg-[#003B73]/[0.025] px-4 py-4 text-[8px] font-black tracking-[0.14em] text-[#003B73]/40 sm:grid-cols-[56px_1fr_90px_110px] sm:px-5">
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
                        className={`grid grid-cols-[50px_1fr_85px_100px] items-center border-b border-[#003B73]/[0.07] px-4 py-5 last:border-b-0 sm:grid-cols-[56px_1fr_90px_110px] sm:px-5 ${
                          isCurrent
                            ? "bg-[#0057A8]/[0.04]"
                            : ""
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
                  <div className="px-6 py-14 text-center">
                    <Trophy
                      size={22}
                      className="mx-auto text-[#003B73]/25"
                    />
                    <p className="mt-4 text-[9px] font-black tracking-[0.16em] text-[#003B73]/40">
                      {loading
                        ? "LOADING"
                        : "NO RANKINGS YET"}
                    </p>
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
                href="/dashboard/airdrop"
                className="group mt-6 flex items-center justify-center gap-2 bg-[#003B73] px-5 py-4 text-[8px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
              >
                GO TO AIRDROP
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

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border border-[#003B73]/10 bg-white p-6">
      <div className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/35">
        {label}
      </div>
      <div className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#003B73]">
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
