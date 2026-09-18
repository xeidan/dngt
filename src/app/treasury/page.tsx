"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  LockKeyhole,
  ShieldCheck,
  Wallet,
} from "lucide-react";

const allocations = [
  {
    label: "LIQUIDITY",
    percentage: "30%",
    amount: "₦3.15B",
    description:
      "Proposed allocation toward $DNGT liquidity and market infrastructure.",
    icon: <LockKeyhole size={18} />,
  },
  {
    label: "TREASURY",
    percentage: "40%",
    amount: "₦4.20B",
    description:
      "Proposed treasury reserve for the long-term operation and development of DNGT.",
    icon: <Wallet size={18} />,
  },
  {
    label: "OPERATIONS",
    percentage: "15%",
    amount: "₦1.575B",
    description:
      "Proposed allocation for technology, infrastructure, compliance and operating costs.",
    icon: <ShieldCheck size={18} />,
  },
  {
    label: "COMMUNITY",
    percentage: "15%",
    amount: "₦1.575B",
    description:
      "Proposed allocation for community growth, rewards and ecosystem activity.",
    icon: <ArrowRight size={18} />,
  },
];

const treasuryRules = [
  "Treasury movements should be publicly documented.",
  "Material transfers should have an identifiable destination.",
  "Liquidity arrangements should be disclosed.",
  "Team allocations should be subject to defined vesting or lockup terms.",
  "Financial records should be independently reconcilable.",
];

export default function TreasuryPage() {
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

          <nav className="hidden items-center gap-7 md:flex">
            <Link
              href="/ipo"
              className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/45 transition hover:text-[#003B73]"
            >
              THE IPO
            </Link>

            <span className="text-[8px] font-black tracking-[0.14em] text-[#003B73]">
              TREASURY
            </span>

            <Link
              href="/transparency"
              className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/45 transition hover:text-[#003B73]"
            >
              TRANSPARENCY
            </Link>

            <Link
              href="/dashboard"
              className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/45 transition hover:text-[#003B73]"
            >
              DASHBOARD
            </Link>
          </nav>

          <Link
            href="/application"
            className="flex items-center gap-2 bg-[#003B73] px-5 py-3 text-[8px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
          >
            APPLY FOR ACCESS
            <ArrowRight size={13} />
          </Link>
        </div>
      </header>

      {/* ============================================================
          HERO
      ============================================================ */}
      <section className="border-b border-[#003B73]/10 bg-white">
        <div className="mx-auto grid max-w-[1500px] md:grid-cols-[1.15fr_0.85fr]">
          <div className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
            <div className="mb-7 flex items-center gap-3 text-[9px] font-black tracking-[0.2em] text-[#003B73]">
              <span className="h-[2px] w-8 bg-[#F5E900]" />
              TREASURY
            </div>

            <h1 className="max-w-4xl text-[clamp(3.8rem,8vw,8rem)] font-black leading-[0.82] tracking-[-0.065em] text-[#003B73]">
              FOLLOW
              <br />
              THE
              <br />
              MONEY.
            </h1>

            <p className="mt-8 max-w-xl text-sm leading-7 text-[#071A2F]/55">
              A clear view of how DNGT proposes to allocate funds,
              manage liquidity and operate the treasury.
            </p>
          </div>

          <div className="flex min-h-[380px] flex-col justify-between bg-[#003B73] p-7 text-white md:p-10">
            <div>
              <div className="text-[8px] font-black tracking-[0.18em] text-white/40">
                MAXIMUM PROPOSED IPO PROCEEDS
              </div>

              <div className="mt-6 text-[clamp(3.5rem,7vw,6.5rem)] font-black leading-none tracking-[-0.06em]">
                ₦10.5B
              </div>

              <p className="mt-4 text-[9px] leading-5 text-white/40">
                Based on 2B $DNGT at the proposed ₦5.25 offer price,
                before any applicable costs, adjustments or final
                offering terms.
              </p>
            </div>

            <div className="border-t border-white/10 pt-6">
              <div className="text-[8px] font-black tracking-[0.16em] text-[#F5E900]">
                100% ACCOUNTED FOR
              </div>

              <p className="mt-2 max-w-md text-[10px] leading-5 text-white/45">
                The current concept assigns a proposed destination to
                the full amount.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          STATUS
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-8 md:px-8">
        <div className="border border-[#F5E900] bg-[#F5E900] p-5 md:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#003B73] text-white">
              <ShieldCheck size={17} />
            </div>

            <div>
              <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/50">
                CURRENT STATUS
              </div>

              <div className="mt-1 text-sm font-black text-[#003B73]">
                PROPOSED TREASURY STRUCTURE
              </div>

              <p className="mt-1 max-w-3xl text-[10px] leading-5 text-[#003B73]/55">
                The amounts and percentages shown below are the current
                DNGT concept. They are not statements of funds currently
                held and may change before any live offering.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          ALLOCATION
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 pb-5 md:px-8">
        <div className="border border-[#003B73]/10 bg-white">
          <div className="border-b border-[#003B73]/10 px-6 py-6 md:px-8">
            <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
              PROPOSED ALLOCATION
            </div>

            <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <h2 className="text-3xl font-black tracking-[-0.04em] text-[#003B73] md:text-4xl">
                WHERE IT GOES
              </h2>

              <div className="text-[9px] font-black tracking-[0.12em] text-[#003B73]/35">
                TOTAL: 100%
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2">
            {allocations.map((item, index) => (
              <div
                key={item.label}
                className={`p-6 md:p-8 ${
                  index < 2
                    ? "border-b border-[#003B73]/10"
                    : ""
                } ${
                  index % 2 === 0
                    ? "md:border-r md:border-[#003B73]/10"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-5">
                  <div className="flex h-10 w-10 items-center justify-center bg-[#003B73] text-[#F5E900]">
                    {item.icon}
                  </div>

                  <div className="text-right">
                    <div className="text-3xl font-black tracking-[-0.05em] text-[#003B73]">
                      {item.percentage}
                    </div>

                    <div className="mt-1 text-[8px] font-black tracking-[0.14em] text-[#003B73]/35">
                      {item.amount}
                    </div>
                  </div>
                </div>

                <div className="mt-7">
                  <div className="text-[9px] font-black tracking-[0.16em] text-[#003B73]">
                    {item.label}
                  </div>

                  <p className="mt-3 max-w-xl text-[10px] leading-5 text-[#071A2F]/45">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 h-2 overflow-hidden bg-[#003B73]/8">
                  <div
                    className="h-full bg-[#003B73]"
                    style={{
                      width: item.percentage,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          LIQUIDITY
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 md:px-8">
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="bg-[#071A2F] p-7 text-white md:p-9">
            <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.18em] text-white/40">
              <span className="h-[2px] w-7 bg-[#F5E900]" />
              LIQUIDITY
            </div>

            <h2 className="mt-6 max-w-xl text-4xl font-black leading-[0.9] tracking-[-0.05em] md:text-6xl">
              LIQUIDITY
              <br />
              SHOULD BE
              <br />
              VISIBLE.
            </h2>

            <p className="mt-7 max-w-xl text-[11px] leading-6 text-white/50">
              If funds are allocated toward liquidity, the relevant
              wallet, transaction history, liquidity venue and any
              applicable lock arrangement should be publicly disclosed
              when the live infrastructure exists.
            </p>
          </div>

          <div className="border border-[#003B73]/10 bg-white p-7 md:p-9">
            <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
              PROPOSED LIQUIDITY
            </div>

            <div className="mt-5 text-6xl font-black leading-none tracking-[-0.06em] text-[#003B73]">
              ₦3.15B
            </div>

            <div className="mt-2 text-[8px] font-black tracking-[0.14em] text-[#003B73]/35">
              30% OF ₦10.5B
            </div>

            <div className="mt-8 border-t border-[#003B73]/10 pt-6">
              <div className="flex items-start gap-3">
                <LockKeyhole
                  size={17}
                  className="mt-0.5 shrink-0 text-[#0057A8]"
                />

                <div>
                  <div className="text-[9px] font-black tracking-[0.14em] text-[#003B73]">
                    LOCK / CONTROL
                  </div>

                  <p className="mt-2 text-[10px] leading-5 text-[#071A2F]/45">
                    Any final liquidity lock or control mechanism will
                    be specified before a live launch.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          TREASURY RULES
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 md:px-8">
        <div className="border border-[#003B73]/10 bg-white">
          <div className="grid md:grid-cols-[0.8fr_1.2fr]">
            <div className="bg-[#F5E900] p-7 md:p-9">
              <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/50">
                TREASURY PRINCIPLES
              </div>

              <h2 className="mt-5 text-4xl font-black leading-[0.9] tracking-[-0.05em] text-[#003B73] md:text-5xl">
                EVERY
                <br />
                NAIRA
                <br />
                NEEDS A
                <br />
                REASON.
              </h2>
            </div>

            <div className="p-7 md:p-9">
              <div className="space-y-6">
                {treasuryRules.map((rule, index) => (
                  <div
                    key={rule}
                    className="flex gap-4 border-b border-[#003B73]/10 pb-6 last:border-0 last:pb-0"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#003B73] text-[8px] font-black text-white">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <p className="pt-1 text-[10px] font-medium leading-5 text-[#071A2F]/60">
                      {rule}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          PUBLIC WALLET SECTION
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 md:px-8">
        <div className="border border-[#003B73]/10 bg-white">
          <div className="border-b border-[#003B73]/10 px-6 py-6 md:px-8">
            <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
              ON-CHAIN RECORDS
            </div>

            <h2 className="mt-2 text-2xl font-black tracking-[-0.03em] text-[#003B73]">
              PUBLIC WALLET
            </h2>
          </div>

          <div className="p-6 md:p-8">
            <div className="border border-dashed border-[#003B73]/15 bg-[#F4F4F0] p-6 md:p-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/40">
                    TREASURY ADDRESS
                  </div>

                  <div className="mt-3 font-mono text-xs text-[#003B73]/35">
                    NOT DEPLOYED
                  </div>

                  <p className="mt-3 max-w-xl text-[10px] leading-5 text-[#071A2F]/40">
                    A production treasury address will be published
                    here once the live infrastructure is established.
                  </p>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#003B73]/10 bg-white text-[#003B73]/25">
                  <ExternalLink size={16} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          CTA
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 pb-12 md:px-8">
        <div className="flex flex-col gap-6 bg-[#003B73] p-7 text-white md:flex-row md:items-center md:justify-between md:p-9">
          <div>
            <div className="text-[8px] font-black tracking-[0.18em] text-white/40">
              WANT THE FULL RECORD?
            </div>

            <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] md:text-3xl">
              SEE THE TRANSPARENCY PAGE.
            </h2>
          </div>

          <Link
            href="/transparency"
            className="flex items-center gap-2 bg-[#F5E900] px-5 py-3 text-[8px] font-black tracking-[0.14em] text-[#003B73] transition hover:bg-white"
          >
            VIEW TRANSPARENCY
            <ArrowRight size={13} />
          </Link>
        </div>
      </section>

      {/* ============================================================
          FOOTER
      ============================================================ */}
      <footer className="border-t border-[#003B73]/10 bg-white">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-5 px-5 py-8 md:flex-row md:items-center md:justify-between md:px-8">
          <div>
            <div className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/35">
              © 2026 DNGT
            </div>

            <div className="mt-2 text-[8px] text-[#003B73]/30">
              INDEPENDENT DIGITAL ASSET CONCEPT.
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <Link
              href="/ipo"
              className="text-[8px] font-black tracking-[0.13em] text-[#003B73]/40 transition hover:text-[#003B73]"
            >
              THE IPO
            </Link>

            <Link
              href="/transparency"
              className="text-[8px] font-black tracking-[0.13em] text-[#003B73]/40 transition hover:text-[#003B73]"
            >
              TRANSPARENCY
            </Link>

            <Link
              href="/dashboard"
              className="text-[8px] font-black tracking-[0.13em] text-[#003B73]/40 transition hover:text-[#003B73]"
            >
              DASHBOARD
            </Link>

            <Link
              href="/application"
              className="text-[8px] font-black tracking-[0.13em] text-[#003B73]/40 transition hover:text-[#003B73]"
            >
              APPLY
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}