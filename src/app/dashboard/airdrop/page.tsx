"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";

import {
  ArrowRight,
  Check,
  Copy,
  Gift,
  LayoutDashboard,
  Menu,
  Package,
  Share2,
  ShoppingBag,
  Trophy,
  Users,
  X,
  Zap,
} from "lucide-react";

const referralLink = "dngt.io/r/ABC123";

/*
|--------------------------------------------------------------------------
| BACKEND DATA
|--------------------------------------------------------------------------
| Placeholder values for now.
| Replace these with API/database data when the referral backend is ready.
|--------------------------------------------------------------------------
*/

const referralStats = {
  referrals: "—",
  qualified: "—",
  earned: "—",
  rank: "—",
};

const leaderboard = [
  { rank: "01", username: "—", referrals: "—", earned: "—" },
  { rank: "02", username: "—", referrals: "—", earned: "—" },
  { rank: "03", username: "—", referrals: "—", earned: "—" },
  { rank: "04", username: "—", referrals: "—", earned: "—" },
  { rank: "05", username: "—", referrals: "—", earned: "—" },
  { rank: "06", username: "—", referrals: "—", earned: "—" },
  { rank: "07", username: "—", referrals: "—", earned: "—" },
  { rank: "08", username: "—", referrals: "—", earned: "—" },
  { rank: "09", username: "—", referrals: "—", earned: "—" },
  { rank: "10", username: "—", referrals: "—", earned: "—" },
];

export default function ReferralsPage() {
  const [copied, setCopied] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  async function copyReferralLink() {
    try {
      await navigator.clipboard.writeText(`https://${referralLink}`);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  }

  async function shareReferral() {
    const shareData = {
      title: "$DNGT — THE MEME IPO",
      text: "Join DNGT through my referral link.",
      url: `https://${referralLink}`,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await copyReferralLink();
      }
    } catch {
      // User cancelled sharing.
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F7F2] text-[#003B73]">
    {/* ------------------------------------------------------------------ */}
    {/* NAVBAR                                                             */}
    {/* ------------------------------------------------------------------ */}

    <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-[#F7F7F2]/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:px-8">

        {/* LOGO */}
        <Link
          href="/dashboard"
          className="flex shrink-0 items-center"
        >
          <img
            src="/dngt-header-logo.png"
            alt="DNGT"
            className="h-14 w-auto"
          />
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden items-center gap-7 lg:flex">

          <SiteNavLink href="/dashboard">
            OVERVIEW
          </SiteNavLink>

          <SiteNavLink href="/application">
            GET $DNGT
          </SiteNavLink>

          <SiteNavLink href="/tokenomics">
            TOKENOMICS
          </SiteNavLink>

          {/* ACTIVE PAGE */}
          <SiteNavLink
            href="/dashboard/airdrop"
            active
          >
            AIRDROP
          </SiteNavLink>

          <SiteNavLink
            href="/merch"
            icon={<ShoppingBag size={13} />}
          >
            MERCH
          </SiteNavLink>

        </nav>

        {/* DASHBOARD */}
        <Link
          href="/dashboard"
          className="hidden h-10 items-center border border-[#003B73]/15 bg-[#F7F7F2] px-6 text-[8px] font-black tracking-[0.16em] text-[#003B73] transition hover:border-[#003B73]/30 hover:bg-white lg:flex"
        >
          DASHBOARD
        </Link>

        {/* MOBILE */}
        <div className="flex items-center gap-2 lg:hidden">

          <Link
            href="/dashboard"
            className="flex h-9 items-center bg-[#003B73] px-3 text-[8px] font-black tracking-[0.12em] text-white"
          >
            DASHBOARD
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenu((value) => !value)}
            aria-label={
              mobileMenu ? "Close menu" : "Open menu"
            }
            aria-expanded={mobileMenu}
            className="flex h-9 w-9 items-center justify-center border border-[#003B73]/15 bg-white"
          >
            {mobileMenu ? (
              <X size={17} />
            ) : (
              <Menu size={17} />
            )}
          </button>

        </div>
      </div>

      {/* MOBILE MENU */}
      {mobileMenu && (
        <div className="border-t border-[#003B73]/10 bg-white lg:hidden">
          <div className="mx-auto max-w-7xl px-5 py-4 md:px-8">

            <div className="grid gap-1">

              <MobileSiteNavLink
                href="/dashboard"
                onClick={() => setMobileMenu(false)}
              >
                OVERVIEW
              </MobileSiteNavLink>

              <MobileSiteNavLink
                href="/application"
                onClick={() => setMobileMenu(false)}
              >
                GET $DNGT
              </MobileSiteNavLink>

              <MobileSiteNavLink
                href="/tokenomics"
                onClick={() => setMobileMenu(false)}
              >
                TOKENOMICS
              </MobileSiteNavLink>

              <MobileSiteNavLink
                href="/dashboard/airdrop"
                active
                onClick={() => setMobileMenu(false)}
              >
                AIRDROP
              </MobileSiteNavLink>

              <MobileSiteNavLink
                href="/merch"
                icon={<ShoppingBag size={14} />}
                onClick={() => setMobileMenu(false)}
              >
                MERCH
              </MobileSiteNavLink>

              <div className="my-2 h-px bg-[#003B73]/10" />

              <MobileSiteNavLink
                href="/dashboard"
                icon={<LayoutDashboard size={14} />}
                onClick={() => setMobileMenu(false)}
              >
                BACK TO DASHBOARD
              </MobileSiteNavLink>

            </div>
          </div>
        </div>
      )}
    </header>

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                               */}
      {/* ------------------------------------------------------------------ */}

      <section className="relative overflow-hidden border-b border-[#003B73]/10 bg-white">
        <div
          className="pointer-events-none absolute -right-10 -top-20 text-[280px] font-black leading-none text-[#003B73]/[0.025]"
          aria-hidden="true"
        >
          #
        </div>

        <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            {/* HERO COPY */}
            <div>
              <div className="mb-6 flex items-center gap-3 text-[9px] font-black tracking-[0.22em] text-[#0057A8]">
                <span className="h-[3px] w-8 bg-[#F5E900]" />
                REFERRAL PROGRAM
              </div>

              <h1 className="max-w-4xl text-5xl font-black leading-[0.84] tracking-[-0.065em] md:text-7xl lg:text-8xl">
                BRING
                <br />
                YOUR
                <br />
                <span className="text-[#0057A8]">
                  PEOPLE.
                </span>
              </h1>

              <p className="mt-8 max-w-xl text-sm leading-7 text-[#003B73]/55 md:text-base">
                Share DNGT with your people. Every qualified
                referral earns you 5,000 $DNGT.
              </p>
            </div>

            {/* EARNINGS CARD */}
            <div className="relative overflow-hidden bg-[#003B73] p-7 text-white md:p-8">
              <div
                className="pointer-events-none absolute -right-5 -top-10 text-[180px] font-black leading-none text-white/[0.025]"
                aria-hidden="true"
              >
                $
              </div>

              <div className="relative">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[8px] font-black tracking-[0.2em] text-white/40">
                      YOUR REFERRAL EARNINGS
                    </div>

                    <div className="mt-3 text-5xl font-black leading-none tracking-[-0.06em] text-[#F5E900] md:text-6xl">
                      {referralStats.earned}
                    </div>

                    <div className="mt-2 text-[8px] font-black tracking-[0.18em] text-white/40">
                      $DNGT EARNED
                    </div>
                  </div>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F5E900] text-[#003B73]">
                    <Trophy size={18} />
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-3 gap-px bg-white/10">
                  <HeroStat
                    label="REFERRALS"
                    value={referralStats.referrals}
                  />

                  <HeroStat
                    label="QUALIFIED"
                    value={referralStats.qualified}
                  />

                  <HeroStat
                    label="RANK"
                    value={`#${referralStats.rank}`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* MAIN                                                               */}
      {/* ------------------------------------------------------------------ */}

      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_370px]">
          {/* LEFT COLUMN */}
          <div>
            {/* REFERRAL LINK */}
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
                  YOUR REFERRAL LINK
                </div>

                <h2 className="mt-5 max-w-xl text-3xl font-black leading-[0.9] tracking-[-0.05em] md:text-4xl">
                  SHARE IT.
                  <br />
                  CLIMB THE RANKS.
                </h2>

                <p className="mt-4 max-w-lg text-xs leading-5 text-[#003B73]/60">
                  Send your referral link to your people and
                  watch your position on the leaderboard rise.
                </p>

                <div className="mt-7 flex flex-col gap-2 sm:flex-row">
                  <div className="flex min-w-0 flex-1 items-center border border-[#003B73]/15 bg-white px-4 py-4">
                    <span className="truncate text-xs font-black">
                      {referralLink}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={copyReferralLink}
                    className="flex items-center justify-center gap-2 bg-[#003B73] px-6 py-4 text-[8px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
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
                    className="flex items-center justify-center gap-2 border-2 border-[#003B73] px-6 py-4 text-[8px] font-black tracking-[0.15em] text-[#003B73] transition hover:bg-white"
                  >
                    <Share2 size={14} />
                    SHARE
                  </button>
                </div>
              </div>
            </div>

            {/* LEADERBOARD */}
            <div className="mt-12">
              <div className="mb-7 flex items-end justify-between gap-5">
                <div>
                  <div className="text-[8px] font-black tracking-[0.22em] text-[#0057A8]">
                    01 — THE RANKINGS
                  </div>

                  <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] md:text-4xl">
                    LEADERBOARD
                  </h2>
                </div>

                <div className="hidden items-center gap-2 text-right sm:flex">
                  <Trophy size={14} />

                  <span className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/40">
                    5,000 $DNGT / QUALIFIED REFERRAL
                  </span>
                </div>
              </div>

              <div className="overflow-hidden border border-[#003B73]/10 bg-white">
                {/* TABLE HEADER */}
                <div className="hidden grid-cols-[70px_1fr_150px_150px] gap-4 border-b border-[#003B73]/10 bg-[#003B73]/[0.025] px-5 py-4 text-[7px] font-black tracking-[0.16em] text-[#003B73]/35 md:grid">
                  <div>RANK</div>
                  <div>MEMBER</div>
                  <div>REFERRALS</div>
                  <div className="text-right">
                    EARNED
                  </div>
                </div>

                {leaderboard.map((member, index) => {
                  const podium = index <= 2;

                  return (
                    <div
                      key={member.rank}
                      className={`relative border-b border-[#003B73]/10 px-5 py-5 last:border-b-0 md:grid md:grid-cols-[70px_1fr_150px_150px] md:items-center md:gap-4 ${
                        podium
                          ? "bg-[#F5E900]/[0.12]"
                          : "bg-white"
                      }`}
                    >
                      {/* RANK */}
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 items-center justify-center text-[9px] font-black ${
                            index === 0
                              ? "bg-[#F5E900] text-[#003B73]"
                              : index === 1
                                ? "bg-[#003B73] text-white"
                                : index === 2
                                  ? "bg-[#0057A8] text-white"
                                  : "bg-[#003B73]/5 text-[#003B73]/50"
                          }`}
                        >
                          {member.rank}
                        </div>

                        <span className="text-[7px] font-black tracking-[0.12em] text-[#003B73]/30 md:hidden">
                          RANK
                        </span>
                      </div>

                      {/* MEMBER */}
                      <div className="mt-4 md:mt-0">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center bg-[#003B73] text-[8px] font-black text-white">
                            ?
                          </div>

                          <div>
                            <div className="text-xs font-black">
                              {member.username}
                            </div>

                            <div className="mt-1 text-[7px] font-black tracking-[0.1em] text-[#003B73]/30 md:hidden">
                              MEMBER
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* REFERRALS */}
                      <div className="mt-4 flex items-center justify-between md:mt-0 md:block">
                        <span className="text-[7px] font-black tracking-[0.12em] text-[#003B73]/30 md:hidden">
                          REFERRALS
                        </span>

                        <span className="text-sm font-black">
                          {member.referrals}
                        </span>
                      </div>

                      {/* EARNED */}
                      <div className="mt-3 flex items-center justify-between md:mt-0 md:block md:text-right">
                        <span className="text-[7px] font-black tracking-[0.12em] text-[#003B73]/30 md:hidden">
                          EARNED
                        </span>

                        <span className="text-sm font-black text-[#0057A8]">
                          {member.earned}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* YOUR POSITION */}
            <div className="mt-5 border-2 border-[#003B73] bg-white p-5 md:p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center bg-[#003B73] text-[#F5E900]">
                    <Users size={19} />
                  </div>

                  <div>
                    <div className="text-[7px] font-black tracking-[0.18em] text-[#003B73]/35">
                      YOUR POSITION
                    </div>

                    <div className="mt-1 text-2xl font-black tracking-[-0.04em]">
                      #{referralStats.rank}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 sm:flex sm:items-center sm:gap-10">
                  <div>
                    <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/30">
                      REFERRALS
                    </div>

                    <div className="mt-1 text-lg font-black">
                      {referralStats.referrals}
                    </div>
                  </div>

                  <div>
                    <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/30">
                      EARNED
                    </div>

                    <div className="mt-1 text-lg font-black text-[#0057A8]">
                      {referralStats.earned}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <aside className="space-y-5">
            {/* REWARD */}
            <div className="bg-[#003B73] p-6 text-white md:p-7">
              <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                <Gift size={15} />
                REFERRAL REWARD
              </div>

              <div className="mt-6">
                <div className="text-5xl font-black leading-none tracking-[-0.06em] text-[#F5E900]">
                  5,000
                </div>

                <div className="mt-2 text-[8px] font-black tracking-[0.18em] text-white/40">
                  $DNGT PER QUALIFIED REFERRAL
                </div>
              </div>

              <div className="mt-7 border-t border-white/10 pt-5">
                <p className="text-xs leading-5 text-white/45">
                  Bring people into DNGT and earn $DNGT
                  when their referral qualifies.
                </p>
              </div>
            </div>

            {/* HOW IT WORKS */}
            <div className="border border-[#003B73]/10 bg-white p-6 md:p-7">
              <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.18em] text-[#0057A8]">
                <Zap size={14} />
                HOW IT WORKS
              </div>

              <div className="mt-6 space-y-5">
                <MiniStep
                  number="01"
                  title="SHARE"
                  text="Send your referral link."
                />

                <MiniStep
                  number="02"
                  title="THEY JOIN"
                  text="Your friend creates an account."
                />

                <MiniStep
                  number="03"
                  title="YOU EARN"
                  text="Qualified referrals earn you 5,000 $DNGT."
                />
              </div>
            </div>

            {/* AIRDROP */}
            <div className="bg-[#F5E900] p-6">
              <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.18em]">
                <Gift size={14} />
                MORE WAYS TO EARN
              </div>

              <h3 className="mt-5 text-2xl font-black leading-[0.9] tracking-[-0.04em]">
                COMPLETE
                <br />
                TASKS.
              </h3>

              <p className="mt-4 text-xs leading-5 text-[#003B73]/55">
                Complete community tasks and earn
                additional $DNGT.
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

            {/* BUY */}
            <Link
              href="/application"
              className="group flex items-center justify-between border border-[#003B73]/10 bg-white p-5 transition hover:border-[#003B73]/25"
            >
              <div>
                <div className="text-[7px] font-black tracking-[0.16em] text-[#003B73]/35">
                  WANT MORE?
                </div>

                <div className="mt-1 text-sm font-black">
                  BUY $DNGT
                </div>
              </div>

              <div className="flex h-9 w-9 items-center justify-center bg-[#003B73] text-white transition group-hover:bg-[#0057A8]">
                <ArrowRight size={14} />
              </div>
            </Link>
          </aside>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* FOOTER                                                             */}
      {/* ------------------------------------------------------------------ */}

      <footer className="border-t border-[#003B73]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="text-[9px] font-black tracking-[0.18em] text-[#003B73]/35">
            $DNGT — THE MEME IPO
          </div>

          <div className="flex flex-wrap gap-5 text-[9px] font-black tracking-[0.14em] text-[#003B73]/45">
            <Link
              href="/dashboard"
              className="transition hover:text-[#003B73]"
            >
              DASHBOARD
            </Link>

            <Link
              href="/application"
              className="transition hover:text-[#003B73]"
            >
              GET $DNGT
            </Link>

            <Link
              href="/tokenomics"
              className="transition hover:text-[#003B73]"
            >
              TOKENOMICS
            </Link>

            <Link
              href="/dashboard/airdrop"
              className="transition hover:text-[#003B73]"
            >
              AIRDROP
            </Link>

            <Link
              href="/merch"
              className="transition hover:text-[#003B73]"
            >
              MERCH
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

function SiteNavLink({
  href,
  children,
  icon,
  active = false,
}: {
  href: string;
  children: ReactNode;
  icon?: ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group relative flex items-center gap-1.5 text-[9px] font-black tracking-[0.16em] transition ${
        active
          ? "text-[#003B73]"
          : "text-[#003B73]/50 hover:text-[#003B73]"
      }`}
    >
      {icon}
      {children}

      <span
        className={`absolute -bottom-[22px] left-0 h-[2px] bg-[#F5E900] transition-all ${
          active
            ? "w-full"
            : "w-0 group-hover:w-full"
        }`}
      />
    </Link>
  );
}

function MobileSiteNavLink({
  href,
  children,
  icon,
  active = false,
  onClick,
}: {
  href: string;
  children: ReactNode;
  icon?: ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center justify-between border px-4 py-3 text-[9px] font-black tracking-[0.15em] transition ${
        active
          ? "border-[#003B73]/10 bg-[#F5E900]/15 text-[#003B73]"
          : "border-transparent text-[#003B73]/60 hover:border-[#003B73]/10 hover:bg-[#F7F7F2]"
      }`}
    >
      <span className="flex items-center gap-2">
        {icon}
        {children}
      </span>

      <ArrowRight
        size={13}
        className={
          active
            ? "text-[#003B73]"
            : "text-[#003B73]/25"
        }
      />
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* NAVIGATION                                                                 */
/* -------------------------------------------------------------------------- */

function NavLink({
  href,
  children,
  icon,
}: {
  href: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-1.5 text-[9px] font-black tracking-[0.16em] text-[#003B73]/50 transition hover:text-[#003B73]"
    >
      {icon}
      {children}

      <span className="block h-[2px] w-0 bg-[#F5E900] transition-all group-hover:w-full" />
    </Link>
  );
}

function MobileNavLink({
  href,
  children,
  icon,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center justify-between border border-transparent px-4 py-3 text-[9px] font-black tracking-[0.15em] text-[#003B73]/60 transition hover:border-[#003B73]/10 hover:bg-[#F7F7F2]"
    >
      <span className="flex items-center gap-2">
        {icon}
        {children}
      </span>

      <ArrowRight
        size={13}
        className="text-[#003B73]/25"
      />
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* COMPONENTS                                                                 */
/* -------------------------------------------------------------------------- */

function HeroStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="bg-[#003B73] py-4">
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