"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";

/* ================================================================
   ACCOUNT DATA
================================================================ */

const account = {
  name: "Daniel",
  email: "daniel@example.com",
};

const purchase = {
  id: "DNGT-48219371",
  amount: 2_000_000,
  tokens: 380_952,
  price: 5.25,
  status: "TOKENS ISSUED",
};

const wallet = {
  address: "0x1111111111111111111111111111111111111111",
  network: "BASE",
};


/* ================================================================
   HELPERS
================================================================ */

const formatNaira = (value: number) =>
  `₦${value.toLocaleString("en-NG")}`;

const formatNumber = (value: number) =>
  value.toLocaleString("en-NG");

const shortenAddress = (address: string) =>
  `${address.slice(0, 6)}...${address.slice(-4)}`;


/* ================================================================
   PAGE
================================================================ */

export default function DashboardPage() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyWallet() {
    try {
      await navigator.clipboard.writeText(wallet.address);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-[#071A2F]">


      {/* ============================================================
          NAVIGATION
      ============================================================ */}

      <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-white/95 backdrop-blur-xl">

        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-8">


          {/* BRAND */}

          <Link
            href="/"
            className="flex shrink-0 items-center"
          >
            <Image
              src="/dngt-header-logo.png"
              alt="DNGT"
              width={150}
              height={150}
              priority
              className="h-auto w-[85px] object-contain md:w-[100px]"
            />
          </Link>


          {/* DESKTOP NAV */}

          <nav className="hidden items-center gap-7 lg:flex">

            <DashboardNavLink
              href="/dashboard"
              label="OVERVIEW"
              active
            />

            <DashboardNavLink
              href="/application"
              label="BUY $DNGT"
            />

            <DashboardNavLink
              href="/tokenomics"
              label="TOKENOMICS"
            />

            <DashboardNavLink
              href="/dashboard/airdrop"
              label="AIRDROP"
            />

          </nav>


          {/* DESKTOP ACCOUNT */}

          <div className="hidden items-center gap-4 md:flex">

            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center border border-[#003B73]/10 text-[#003B73] transition hover:bg-[#F4F4F0]"
              aria-label="Notifications"
            >
              <Bell size={16} />
            </button>


            <div className="relative">

              <button
                type="button"
                onClick={() =>
                  setProfileOpen((value) => !value)
                }
                className="flex items-center gap-3 border border-[#003B73]/10 bg-white px-3 py-2.5"
              >

                <span className="flex h-8 w-8 items-center justify-center bg-[#003B73] text-[8px] font-black text-white">
                  DK
                </span>

                <span className="text-left">

                  <span className="block text-[8px] font-black tracking-[0.12em] text-[#003B73]">
                    {account.name.toUpperCase()}
                  </span>

                  <span className="block text-[7px] text-[#003B73]/40">
                    ACCOUNT
                  </span>

                </span>

                <ChevronDown
                  size={13}
                  className={`text-[#003B73]/40 transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />

              </button>


              {profileOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] w-48 border border-[#003B73]/10 bg-white p-2 shadow-xl">

                  <Link
                    href="/"
                    className="flex items-center gap-3 px-3 py-3 text-[8px] font-black tracking-[0.12em] text-[#003B73] hover:bg-[#F4F4F0]"
                  >
                    <ExternalLink size={13} />
                    BACK TO SITE
                  </Link>

                  <button
                    type="button"
                    className="flex w-full items-center gap-3 px-3 py-3 text-[8px] font-black tracking-[0.12em] text-[#003B73] hover:bg-[#F4F4F0]"
                  >
                    <LogOut size={13} />
                    LOG OUT
                  </button>

                </div>
              )}

            </div>

          </div>


          {/* MOBILE CONTROLS */}

          <div className="flex items-center gap-2 md:hidden">

            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center border border-[#003B73]/10 text-[#003B73]"
              aria-label="Notifications"
            >
              <Bell size={16} />
            </button>

            <button
              type="button"
              onClick={() =>
                setMobileMenu((value) => !value)
              }
              className="flex h-10 w-10 items-center justify-center border border-[#003B73]/10 text-[#003B73]"
              aria-label="Toggle menu"
              aria-expanded={mobileMenu}
            >
              {mobileMenu ? (
                <X size={17} />
              ) : (
                <Menu size={17} />
              )}
            </button>

          </div>

        </div>


        {/* ============================================================
            MOBILE MENU
        ============================================================ */}

        {mobileMenu && (
          <div className="border-t border-[#003B73]/10 bg-white px-5 py-5 md:hidden">

            <nav className="space-y-1">

              <MobileNavLink
                href="/dashboard"
                icon={<LayoutDashboard size={15} />}
                label="OVERVIEW"
                active
              />

              <MobileNavLink
                href="/application"
                icon={<Package size={15} />}
                label="BUY $DNGT"
              />

              <MobileNavLink
                href="/tokenomics"
                icon={<ShieldCheck size={15} />}
                label="TOKENOMICS"
              />

              <MobileNavLink
                href="/dashboard/airdrop"
                icon={<Sparkles size={15} />}
                label="AIRDROP"
              />

              <MobileNavLink
                href="/"
                icon={<ExternalLink size={15} />}
                label="BACK TO SITE"
              />

            </nav>

          </div>
        )}

      </header>


      {/* ============================================================
          DASHBOARD CONTENT
      ============================================================ */}

      <div className="mx-auto max-w-[1500px] px-5 py-7 md:px-8 md:py-10">


        {/* ============================================================
            PAGE HEADER
        ============================================================ */}

        <section className="mb-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

          <div>

            <div className="mb-4 flex items-center gap-3 text-[8px] font-black tracking-[0.2em] text-[#003B73]">

              <span className="h-[3px] w-8 bg-[#F5E900]" />

              DNGT ACCOUNT

            </div>

            <h1 className="text-[clamp(3.2rem,7vw,6rem)] font-black leading-[0.78] tracking-[-0.07em] text-[#003B73]">

              HELLO,
              <br />

              {account.name.toUpperCase()}

              <span className="text-[#F5E900]">
                .
              </span>

            </h1>

            <p className="mt-5 max-w-lg text-sm leading-6 text-[#071A2F]/50">
              Your $DNGT, wallet and account activity — all in one place.
            </p>

          </div>


          <div className="flex flex-col gap-3 sm:flex-row">

            <Link
              href="/airdrop"
              className="flex h-12 items-center justify-center gap-3 border border-[#003B73] px-6 text-[9px] font-black tracking-[0.16em] text-[#003B73] transition hover:bg-white"
            >
              AIRDROP
              <ArrowUpRight size={14} />
            </Link>

            <Link
              href="/buy"
              className="group flex h-12 items-center justify-center gap-3 bg-[#003B73] px-6 text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-[#0057A8]"
            >
              BUY MORE $DNGT

              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

          </div>

        </section>


        {/* ============================================================
            MAIN ACCOUNT HERO
        ============================================================ */}

        <section className="mb-5 grid gap-5 lg:grid-cols">


{/* YOUR $DNGT + TOKEN STATUS */}

<div className="relative overflow-hidden bg-[#003B73] p-6 text-white md:p-8">

  {/* Background $ */}
  <div
    className="pointer-events-none absolute -right-10 -top-16 text-[190px] font-black leading-none text-white/[0.025]"
    aria-hidden="true"
  >
    $
  </div>

  <div className="relative">

    {/* HEADER */}
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">

      <div>

        <div className="text-[8px] font-black tracking-[0.2em] text-white/40">
          YOUR $DNGT
        </div>

        <div className="mt-3 flex items-end gap-3">

          <h2 className="text-[clamp(3rem,6vw,5rem)] font-black leading-none tracking-[-0.07em]">
            {formatNumber(purchase.tokens)}
          </h2>

          <span className="mb-1 text-[9px] font-black tracking-[0.16em] text-[#F5E900]">
            $DNGT
          </span>

        </div>

      </div>

      {/* STATUS */}
      <div className="inline-flex w-fit items-center gap-2 border border-[#F5E900]/30 bg-[#F5E900]/10 px-3 py-2 text-[7px] font-black tracking-[0.14em] text-[#F5E900]">

        <span className="h-1.5 w-1.5 rounded-full bg-[#F5E900]" />

        {purchase.status}

      </div>

    </div>


    {/* STATS */}
    <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">

      <DarkStat
        label="PURCHASE"
        value={formatNaira(purchase.amount)}
      />

      <DarkStat
        label="PRICE"
        value="₦5.25"
      />

      <DarkStat
        label="TRADING OPENS"
        value="OCT 13"
      />

    </div>


    {/* TOKEN STATUS */}
    <div className="mt-6 border-t border-white/10 pt-6">

      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">

        <div>

          <div className="text-[8px] font-black tracking-[0.2em] text-white/40">
            TOKEN STATUS
          </div>

          <h3 className="mt-2 text-[clamp(2.5rem,5vw,4rem)] font-black leading-[0.85] tracking-[-0.06em]">
            LOCKED<span className="text-[#F5E900]">.</span>
          </h3>

        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F5E900] text-[#003B73]">
          <LockKeyhole size={19} />
        </div>

      </div>


      <p className="mt-5 max-w-lg text-xs leading-6 text-white/55">
        Your $DNGT has been issued to your wallet.
        Tokens remain non-transferable until October 13.
      </p>


      {/* TRADING DATE */}
      <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">

        <span className="text-[7px] font-black tracking-[0.16em] text-white/35">
          TRADING OPENS
        </span>

        <span className="text-sm font-black text-[#F5E900]">
          OCTOBER 13
        </span>

      </div>

    </div>

  </div>

</div>

        </section>





        {/* ============================================================
            CONTENT GRID
        ============================================================ */}

        <div className="grid gap-5 lg:grid-cols-[1.55fr_0.85fr]">


          {/* ========================================================
              LEFT
          ======================================================== */}

          <div className="space-y-5">


            {/* RECENT ACTIVITY */}

            <section className="border border-[#003B73]/10 bg-white">

              <div className="flex flex-col gap-2 border-b border-[#003B73]/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-between md:px-8">

                <div>

                  <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                    ACTIVITY
                  </div>

                  <h2 className="mt-2 text-xl font-black tracking-[-0.04em] text-[#003B73]">
                    RECENT ACTIVITY
                  </h2>

                </div>

                <span className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/25">
                  YOUR ACCOUNT
                </span>

              </div>


              <div className="divide-y divide-[#003B73]/10">

                <ActivityRow
                  icon={<Check size={14} />}
                  title="$DNGT PURCHASE"
                  detail="Purchase confirmed"
                  value={`+${formatNumber(purchase.tokens)} $DNGT`}
                />

                <ActivityRow
                  icon={<Wallet size={14} />}
                  title="WALLET CONNECTED"
                  detail={`${wallet.network} network`}
                  value={shortenAddress(wallet.address)}
                />

                <ActivityRow
                  icon={<LockKeyhole size={14} />}
                  title="TOKENS LOCKED"
                  detail="Transferability opens October 13"
                  value="LOCKED"
                />

              </div>

            </section>



          </div>


          {/* ========================================================
              RIGHT
          ======================================================== */}

          <aside className="space-y-5">


            {/* WALLET */}

            <section className="bg-[#071A2F] text-white">

              <div className="border-b border-white/10 px-6 py-5">

                <div className="flex items-center justify-between">

                  <div>

                    <div className="text-[8px] font-black tracking-[0.18em] text-white/35">
                      WALLET
                    </div>

                    <h2 className="mt-2 text-xl font-black tracking-[-0.04em]">
                      YOUR WALLET
                    </h2>

                  </div>

                  <Wallet
                    size={19}
                    className="text-[#F5E900]"
                  />

                </div>

              </div>


              <div className="p-6">

                <div className="text-[7px] font-black tracking-[0.16em] text-white/30">
                  CONNECTED
                </div>


                <div className="mt-3 flex items-center justify-between gap-3 border border-white/10 bg-white/[0.03] px-4 py-3">

                  <span className="truncate font-mono text-[10px] text-white/75">
                    {shortenAddress(wallet.address)}
                  </span>

                  <button
                    type="button"
                    onClick={copyWallet}
                    className="shrink-0 text-white/35 transition hover:text-white"
                    aria-label="Copy wallet address"
                  >
                    {copied ? (
                      <Check size={14} />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>

                </div>


                <div className="mt-4 grid grid-cols-2 gap-3">

                  <DarkMiniCard
                    label="NETWORK"
                    value={wallet.network}
                  />

                  <DarkMiniCard
                    label="ASSET"
                    value="$DNGT"
                  />

                </div>


                <div className="mt-5 flex items-center gap-2 text-[8px] text-white/35">

                  <span className="h-1.5 w-1.5 rounded-full bg-[#F5E900]" />

                  Wallet connected

                </div>

              </div>

            </section>


            {/* TOKENOMICS */}


          </aside>

        </div>


        {/* ============================================================
            DISCLAIMER
        ============================================================ */}

        <section className="mt-5 border border-[#003B73]/10 bg-white px-6 py-5 md:px-8">

          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <div className="flex items-start gap-3">

              <ShieldCheck
                size={15}
                className="mt-0.5 shrink-0 text-[#003B73]/30"
              />

              <p className="max-w-3xl text-[8px] leading-5 text-[#071A2F]/35">
                $DNGT is an independent meme token inspired by the
                Dangote Refinery IPO and Nigerian internet culture.
                It is not issued by, sponsored by, endorsed by or
                affiliated with Dangote Industries.
              </p>

            </div>


            <Link
              href="/tokenomics"
              className="shrink-0 text-[8px] font-black tracking-[0.14em] text-[#003B73]"
            >
              VIEW TOKENOMICS →
            </Link>

          </div>

        </section>

      </div>


      {/* ============================================================
          FOOTER
      ============================================================ */}

      <footer className="mt-8 border-t border-[#003B73]/10 bg-white">

        <div className="mx-auto flex max-w-[1500px] flex-col gap-4 px-5 py-7 md:flex-row md:items-center md:justify-between md:px-8">

          <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/30">
            © 2026 DNGT. INDEPENDENT DIGITAL ASSET CONCEPT.
          </div>

          <div className="flex gap-6 text-[7px] font-black tracking-[0.14em] text-[#003B73]/40">

            <Link
              href="/tokenomics"
              className="transition hover:text-[#003B73]"
            >
              TOKENOMICS
            </Link>

            <Link
              href="/"
              className="transition hover:text-[#003B73]"
            >
              HOME
            </Link>

          </div>

        </div>

      </footer>

    </main>
  );
}


/* ================================================================
   NAV COMPONENTS
================================================================ */

function DashboardNavLink({
  href,
  label,
  active = false,
}: {
  href: string;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group relative py-3 text-[9px] font-black tracking-[0.14em] text-[#003B73]"
    >
      {label}

      <span
        className={`absolute bottom-0 left-0 h-[3px] bg-[#F5E900] transition-all duration-300 ${
          active
            ? "w-full"
            : "w-0 group-hover:w-full"
        }`}
      />
    </Link>
  );
}


function MobileNavLink({
  href,
  icon,
  label,
  active = false,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-4 text-[9px] font-black tracking-[0.14em] ${
        active
          ? "bg-[#003B73] text-white"
          : "text-[#003B73] hover:bg-[#F4F4F0]"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}


/* ================================================================
   DASHBOARD COMPONENTS
================================================================ */

function DarkStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border border-white/10 bg-white/[0.04] p-4">

      <div className="text-[7px] font-black tracking-[0.14em] text-white/30">
        {label}
      </div>

      <div className="mt-2 text-sm font-black text-white">
        {value}
      </div>

    </div>
  );
}


function DarkMiniCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border border-white/10 p-4">

      <div className="text-[7px] font-black tracking-[0.14em] text-white/30">
        {label}
      </div>

      <div className="mt-2 text-sm font-black text-white">
        {value}
      </div>

    </div>
  );
}


function QuickAction({
  href,
  icon,
  label,
  description,
  yellow = false,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  description: string;
  yellow?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group border p-5 transition hover:-translate-y-0.5 hover:shadow-lg ${
        yellow
          ? "border-[#003B73] bg-[#F5E900]"
          : "border-[#003B73]/10 bg-white"
      }`}
    >

      <div className="flex items-start justify-between gap-4">

        <div
          className={`flex h-9 w-9 items-center justify-center ${
            yellow
              ? "bg-[#003B73] text-[#F5E900]"
              : "bg-[#F4F4F0] text-[#003B73]"
          }`}
        >
          {icon}
        </div>

        <ArrowUpRight
          size={15}
          className={`transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
            yellow
              ? "text-[#003B73]/50"
              : "text-[#003B73]/25"
          }`}
        />

      </div>

      <div className="mt-5 text-[9px] font-black tracking-[0.14em] text-[#003B73]">
        {label}
      </div>

      <p
        className={`mt-2 text-[10px] leading-5 ${
          yellow
            ? "text-[#003B73]/55"
            : "text-[#071A2F]/40"
        }`}
      >
        {description}
      </p>

    </Link>
  );
}


function ActivityRow({
  icon,
  title,
  detail,
  value,
}: {
  icon: ReactNode;
  title: string;
  detail: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-5 md:px-8">

      <div className="flex min-w-0 items-center gap-4">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#F4F4F0] text-[#003B73]">
          {icon}
        </div>

        <div className="min-w-0">

          <div className="text-[8px] font-black tracking-[0.14em] text-[#003B73]">
            {title}
          </div>

          <div className="mt-1 truncate text-[9px] text-[#071A2F]/35">
            {detail}
          </div>

        </div>

      </div>


      <div className="shrink-0 text-right text-[8px] font-black text-[#003B73] sm:text-[9px]">
        {value}
      </div>

    </div>
  );
}


function AccountRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-5 border-b border-[#003B73]/10 py-4 last:border-0">

      <span className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/40">
        {label}
      </span>

      <span className="max-w-[65%] truncate text-right text-[10px] font-black text-[#003B73]">
        {value}
      </span>

    </div>
  );
}