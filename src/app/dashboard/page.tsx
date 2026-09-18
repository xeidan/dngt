"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";

const application = {
  id: "DNGT-48219371",
  amount: 2_000_000,
  requestedTokens: 380_952,
  status: "PENDING ALLOCATION",
};

const stats = [
  {
    label: "PROPOSED PRICE",
    value: "₦5.25",
    suffix: "/ $DNGT",
  },
  {
    label: "IPO ALLOCATION",
    value: "2B",
    suffix: "$DNGT",
  },
  {
    label: "MAX / WALLET",
    value: "₦10M",
    suffix: "",
  },
];

export default function DashboardPage() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const formatNaira = (value: number) =>
    `₦${value.toLocaleString("en-NG")}`;

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-[#071A2F]">
      {/* ============================================================
          NAVBAR
      ============================================================ */}
      <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-8">
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src="/dngt-header-logo.png"
              alt="DNGT"
              width={150}
              height={150}
              priority
              className="h-auto w-[85px] object-contain md:w-[100px]"
            />
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <div className="text-right">
              <div className="text-[7px] font-black tracking-[0.18em] text-[#003B73]/35">
                ACCOUNT
              </div>

              <div className="mt-1 text-[9px] font-black tracking-[0.12em] text-[#003B73]">
                DNGT INVESTOR PORTAL
              </div>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setProfileOpen((value) => !value)
                }
                className="flex items-center gap-3 border border-[#003B73]/10 bg-white px-4 py-3"
              >
                <span className="flex h-7 w-7 items-center justify-center bg-[#003B73] text-[8px] font-black text-white">
                  DK
                </span>

                <span className="text-left">
                  <span className="block text-[8px] font-black tracking-[0.12em] text-[#003B73]">
                    DANIEL
                  </span>

                  <span className="block text-[7px] text-[#003B73]/40">
                    ACCOUNT
                  </span>
                </span>

                <ChevronDown
                  size={13}
                  className="text-[#003B73]/50"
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
            >
              {mobileMenu ? (
                <X size={17} />
              ) : (
                <Menu size={17} />
              )}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="border-t border-[#003B73]/10 bg-white px-5 py-5 md:hidden">
            <div className="space-y-1">
              <Link
                href="/dashboard"
                className="flex items-center gap-3 bg-[#003B73] px-4 py-4 text-[9px] font-black tracking-[0.14em] text-white"
              >
                <LayoutDashboard size={14} />
                DASHBOARD
              </Link>

              <Link
                href="/application"
                className="flex items-center gap-3 px-4 py-4 text-[9px] font-black tracking-[0.14em] text-[#003B73] hover:bg-[#F4F4F0]"
              >
                <FileText size={14} />
                APPLICATION
              </Link>

              <Link
                href="/transparency"
                className="flex items-center gap-3 px-4 py-4 text-[9px] font-black tracking-[0.14em] text-[#003B73] hover:bg-[#F4F4F0]"
              >
                <ShieldCheck size={14} />
                TRANSPARENCY
              </Link>

              <Link
                href="/"
                className="flex items-center gap-3 px-4 py-4 text-[9px] font-black tracking-[0.14em] text-[#003B73] hover:bg-[#F4F4F0]"
              >
                <ExternalLink size={14} />
                BACK TO SITE
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ============================================================
          PAGE
      ============================================================ */}
      <div className="mx-auto max-w-[1500px] px-5 py-8 md:px-8 md:py-12">
        {/* HEADER */}
        <section className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-5 flex items-center gap-3 text-[9px] font-black tracking-[0.2em] text-[#003B73]">
              <span className="h-[2px] w-8 bg-[#F5E900]" />
              ACCOUNT OVERVIEW
            </div>

            <h1 className="text-[clamp(3rem,7vw,6.5rem)] font-black leading-[0.84] tracking-[-0.06em] text-[#003B73]">
              YOUR
              <br />
              DNGT.
            </h1>

            <p className="mt-6 max-w-lg text-sm leading-6 text-[#071A2F]/50">
              Manage your application, track your allocation and
              view your DNGT account activity.
            </p>
          </div>

          <Link
            href="/application"
            className="inline-flex h-12 items-center justify-center gap-3 bg-[#003B73] px-6 text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-[#0057A8]"
          >
            VIEW APPLICATION
            <ArrowRight size={14} />
          </Link>
        </section>

        {/* ==========================================================
            STATUS BANNER
        ========================================================== */}
        <section className="mb-5 border border-[#F5E900] bg-[#F5E900] p-5 md:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center bg-[#003B73] text-white">
                <FileText size={16} />
              </div>

              <div>
                <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/55">
                  APPLICATION STATUS
                </div>

                <div className="mt-1 text-sm font-black tracking-[-0.01em] text-[#003B73]">
                  {application.status}
                </div>

                <p className="mt-1 text-[10px] leading-5 text-[#003B73]/55">
                  Application {application.id}
                </p>
              </div>
            </div>

            <Link
              href="/application"
              className="flex items-center gap-2 text-[8px] font-black tracking-[0.14em] text-[#003B73]"
            >
              VIEW DETAILS
              <ArrowRight size={13} />
            </Link>
          </div>
        </section>

        {/* ==========================================================
            MAIN GRID
        ========================================================== */}
        <div className="grid gap-5 lg:grid-cols-[1.55fr_0.9fr]">
          {/* LEFT */}
          <div className="space-y-5">
            {/* APPLICATION CARD */}
            <section className="border border-[#003B73]/10 bg-[#003B73] text-white">
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-5 md:px-8">
                <div>
                  <div className="text-[8px] font-black tracking-[0.18em] text-white/45">
                    YOUR APPLICATION
                  </div>

                  <div className="mt-1 text-[9px] font-black tracking-[0.12em] text-white">
                    {application.id}
                  </div>
                </div>

                <span className="border border-[#F5E900]/40 px-3 py-2 text-[7px] font-black tracking-[0.14em] text-[#F5E900]">
                  PENDING
                </span>
              </div>

              <div className="grid md:grid-cols-2">
                <div className="border-b border-white/10 p-6 md:border-b-0 md:border-r md:p-8">
                  <div className="text-[8px] font-black tracking-[0.16em] text-white/40">
                    APPLICATION VALUE
                  </div>

                  <div className="mt-3 text-[clamp(2.3rem,5vw,4.5rem)] font-black leading-none tracking-[-0.05em] text-white">
                    {formatNaira(application.amount)}
                  </div>

                  <div className="mt-3 text-[9px] text-white/40">
                    At proposed offer price of ₦5.25 / $DNGT
                  </div>
                </div>

                <div className="p-6 md:p-8">
                  <div className="text-[8px] font-black tracking-[0.16em] text-white/40">
                    TOKENS REQUESTED
                  </div>

                  <div className="mt-3 text-[clamp(2.3rem,5vw,4.5rem)] font-black leading-none tracking-[-0.05em] text-[#F5E900]">
                    {application.requestedTokens.toLocaleString()}
                  </div>

                  <div className="mt-3 text-[9px] text-white/40">
                    $DNGT
                  </div>
                </div>
              </div>
            </section>

            {/* ALLOCATION */}
            <section className="border border-[#003B73]/10 bg-white">
              <div className="border-b border-[#003B73]/10 px-6 py-5 md:px-8">
                <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
                  ALLOCATION
                </div>

                <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#003B73]">
                  APPLICATION BREAKDOWN
                </h2>
              </div>

              <div className="divide-y divide-[#003B73]/10">
                <DashboardRow
                  label="REQUESTED"
                  value="380,952 $DNGT"
                />

                <DashboardRow
                  label="ALLOCATED"
                  value="—"
                  muted
                />

                <DashboardRow
                  label="REFUND"
                  value="—"
                  muted
                />

                <DashboardRow
                  label="ALLOCATION STATUS"
                  value="PENDING"
                  highlight
                />
              </div>
            </section>

            {/* NEXT STEPS */}
            <section className="border border-[#003B73]/10 bg-white">
              <div className="border-b border-[#003B73]/10 px-6 py-5 md:px-8">
                <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
                  PROCESS
                </div>

                <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#003B73]">
                  WHAT HAPPENS NEXT
                </h2>
              </div>

              <div className="grid md:grid-cols-3">
                <ProcessStep
                  number="01"
                  title="APPLICATION"
                  description="Your application is recorded against your account."
                  active
                />

                <ProcessStep
                  number="02"
                  title="ALLOCATION"
                  description="Final allocation is calculated according to the offering mechanism."
                />

                <ProcessStep
                  number="03"
                  title="DISTRIBUTION"
                  description="Allocated $DNGT is distributed according to the final process."
                />
              </div>
            </section>
          </div>

          {/* RIGHT */}
          <aside className="space-y-5">
            {/* ACCOUNT */}
            <section className="border border-[#003B73]/10 bg-white">
              <div className="border-b border-[#003B73]/10 px-6 py-5">
                <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
                  ACCOUNT
                </div>

                <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#003B73]">
                  ACCOUNT DETAILS
                </h2>
              </div>

              <div className="p-6">
                <AccountRow
                  label="NAME"
                  value="Daniel"
                />

                <AccountRow
                  label="EMAIL"
                  value="daniel@example.com"
                />

                <AccountRow
                  label="ACCOUNT"
                  value="ACTIVE"
                />
              </div>
            </section>

            {/* WALLET */}
            <section className="border border-[#003B73]/10 bg-[#071A2F] text-white">
              <div className="border-b border-white/10 px-6 py-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[8px] font-black tracking-[0.18em] text-white/40">
                      WALLET
                    </div>

                    <h2 className="mt-2 text-xl font-black tracking-[-0.03em]">
                      CONNECTED WALLET
                    </h2>
                  </div>

                  <Wallet
                    size={20}
                    className="text-[#F5E900]"
                  />
                </div>
              </div>

              <div className="p-6">
                <div className="text-[8px] font-black tracking-[0.16em] text-white/40">
                  ADDRESS
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 border border-white/10 px-4 py-3">
                  <span className="truncate font-mono text-[10px] text-white/80">
                    0x1111...1111
                  </span>

                  <button
                    type="button"
                    className="shrink-0 text-white/45 transition hover:text-white"
                    aria-label="Copy wallet address"
                  >
                    <Copy size={14} />
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="border border-white/10 p-4">
                    <div className="text-[7px] font-black tracking-[0.14em] text-white/35">
                      NETWORK
                    </div>

                    <div className="mt-2 text-sm font-black text-white">
                      BASE
                    </div>
                  </div>

                  <div className="border border-white/10 p-4">
                    <div className="text-[7px] font-black tracking-[0.14em] text-white/35">
                      ASSET
                    </div>

                    <div className="mt-2 text-sm font-black text-white">
                      USDC
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* DNGT NUMBERS */}
            <section className="border border-[#003B73]/10 bg-white">
              <div className="border-b border-[#003B73]/10 px-6 py-5">
                <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
                  THE NUMBERS
                </div>
              </div>

              <div className="divide-y divide-[#003B73]/10">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-end justify-between gap-5 px-6 py-5"
                  >
                    <span className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/40">
                      {stat.label}
                    </span>

                    <span className="text-right text-sm font-black text-[#003B73]">
                      {stat.value}
                      {stat.suffix && (
                        <span className="ml-1 text-[#003B73]/45">
                          {stat.suffix}
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* TRANSPARENCY */}
            <Link
              href="/transparency"
              className="group block border border-[#003B73] bg-[#F5E900] p-6 transition hover:bg-[#003B73]"
            >
              <div className="flex items-start justify-between gap-5">
                <div>
                  <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/55 group-hover:text-white/55">
                    PUBLIC RECORD
                  </div>

                  <div className="mt-2 text-xl font-black tracking-[-0.03em] text-[#003B73] group-hover:text-white">
                    TRANSPARENCY
                  </div>

                  <p className="mt-2 text-[10px] leading-5 text-[#003B73]/55 group-hover:text-white/55">
                    View treasury information and public project
                    disclosures.
                  </p>
                </div>

                <ArrowUpRight
                  size={20}
                  className="shrink-0 text-[#003B73] transition group-hover:text-white"
                />
              </div>
            </Link>
          </aside>
        </div>

        {/* ==========================================================
            MARKET REFERENCE
        ========================================================== */}
        <section className="mt-5 border border-[#003B73]/10 bg-white">
          <div className="flex flex-col gap-5 px-6 py-6 md:flex-row md:items-center md:justify-between md:px-8">
            <div>
              <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
                $DNGT
              </div>

              <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#003B73]">
                MARKET REFERENCE
              </h2>

              <p className="mt-2 max-w-xl text-[10px] leading-5 text-[#071A2F]/45">
                The proposed offer price is not a guaranteed future
                market price. Any secondary-market price would be
                determined by market activity after trading begins.
              </p>
            </div>

            <div className="flex items-center gap-5">
              <div>
                <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
                  PROPOSED PRICE
                </div>

                <div className="mt-1 text-2xl font-black tracking-[-0.04em] text-[#003B73]">
                  ₦5.25
                </div>
              </div>

              <div className="h-10 w-px bg-[#003B73]/10" />

              <div>
                <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
                  MARKET PRICE
                </div>

                <div className="mt-1 flex items-center gap-1 text-2xl font-black tracking-[-0.04em] text-[#003B73]/25">
                  —
                  <ArrowDownRight size={16} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* FOOTER */}
      <footer className="mt-8 border-t border-[#003B73]/10 bg-white">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-4 px-5 py-7 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/30">
            © 2026 DNGT. INDEPENDENT DIGITAL ASSET CONCEPT.
          </div>

          <div className="flex gap-6 text-[7px] font-black tracking-[0.14em] text-[#003B73]/40">
            <Link
              href="/transparency"
              className="transition hover:text-[#003B73]"
            >
              TRANSPARENCY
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
   COMPONENTS
================================================================ */

function DashboardRow({
  label,
  value,
  muted = false,
  highlight = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-5 px-6 py-5 md:px-8">
      <span className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </span>

      <span
        className={`text-right text-sm font-black ${
          highlight
            ? "text-[#0057A8]"
            : muted
              ? "text-[#071A2F]/25"
              : "text-[#003B73]"
        }`}
      >
        {value}
      </span>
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

      <span className="max-w-[60%] truncate text-right text-[10px] font-black text-[#003B73]">
        {value}
      </span>
    </div>
  );
}

function ProcessStep({
  number,
  title,
  description,
  active = false,
}: {
  number: string;
  title: string;
  description: string;
  active?: boolean;
}) {
  return (
    <div
      className={`border-b border-[#003B73]/10 p-6 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0 ${
        active ? "bg-[#F4F4F0]" : "bg-white"
      }`}
    >
      <div
        className={`text-[9px] font-black tracking-[0.15em] ${
          active
            ? "text-[#0057A8]"
            : "text-[#003B73]/25"
        }`}
      >
        {number}
      </div>

      <div className="mt-5 text-[9px] font-black tracking-[0.15em] text-[#003B73]">
        {title}
      </div>

      <p className="mt-3 text-[10px] leading-5 text-[#071A2F]/45">
        {description}
      </p>
    </div>
  );
}