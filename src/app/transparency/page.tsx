"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  LockKeyhole,
  ShieldCheck,
  Wallet,
} from "lucide-react";

const treasuryItems = [
  {
    label: "LIQUIDITY",
    value: "30%",
    description:
      "Proposed allocation toward DNGT market liquidity.",
  },
  {
    label: "TREASURY",
    value: "40%",
    description:
      "Proposed allocation retained for the project treasury.",
  },
  {
    label: "OPERATIONS",
    value: "15%",
    description:
      "Proposed allocation for project operations and infrastructure.",
  },
  {
    label: "COMMUNITY",
    value: "15%",
    description:
      "Proposed allocation for community and ecosystem activity.",
  },
];

const supplyItems = [
  {
    label: "TOTAL SUPPLY",
    value: "4.1B $DNGT",
  },
  {
    label: "IPO ALLOCATION",
    value: "2B $DNGT",
  },
  {
    label: "PROPOSED PRICE",
    value: "₦5.25 / $DNGT",
  },
  {
    label: "MAX / WALLET",
    value: "₦10M",
  },
];

export default function TransparencyPage() {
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
              className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/50 transition hover:text-[#003B73]"
            >
              THE IPO
            </Link>

            <Link
              href="/treasury"
              className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/50 transition hover:text-[#003B73]"
            >
              TREASURY
            </Link>

            <span className="text-[8px] font-black tracking-[0.14em] text-[#003B73]">
              TRANSPARENCY
            </span>

            <Link
              href="/dashboard"
              className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/50 transition hover:text-[#003B73]"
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
              PUBLIC RECORD
            </div>

            <h1 className="max-w-4xl text-[clamp(3.8rem,8vw,8rem)] font-black leading-[0.82] tracking-[-0.065em] text-[#003B73]">
              NO
              <br />
              TRUST ME
              <br />
              BRO.
            </h1>

            <p className="mt-8 max-w-xl text-sm leading-7 text-[#071A2F]/55">
              DNGT is designed around transparent allocation, clear
              token economics and publicly verifiable project information.
            </p>
          </div>

          <div className="flex min-h-[380px] flex-col justify-between bg-[#003B73] p-7 text-white md:p-10">
            <div>
              <div className="text-[8px] font-black tracking-[0.18em] text-white/40">
                THE PRINCIPLE
              </div>

              <div className="mt-6 max-w-md text-3xl font-black leading-[0.95] tracking-[-0.04em] md:text-4xl">
                LESS
                <br />
                TRUST.
                <br />
                MORE
                <br />
                RECEIPTS.
              </div>
            </div>

            <div className="border-t border-white/10 pt-6">
              <p className="max-w-md text-[10px] leading-5 text-white/50">
                This page is intended to make the proposed DNGT
                structure understandable before any live financial
                activity begins.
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
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#003B73] text-white">
                <FileCheck2 size={17} />
              </div>

              <div>
                <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/50">
                  CURRENT STATUS
                </div>

                <div className="mt-1 text-sm font-black text-[#003B73]">
                  PROPOSED STRUCTURE
                </div>

                <p className="mt-1 text-[10px] leading-5 text-[#003B73]/55">
                  The figures on this page describe the current DNGT
                  concept and are subject to change before any live
                  offering.
                </p>
              </div>
            </div>

            <div className="border border-[#003B73]/15 bg-white/40 px-4 py-3">
              <div className="text-[7px] font-black tracking-[0.15em] text-[#003B73]/45">
                LAST UPDATED
              </div>

              <div className="mt-1 text-[9px] font-black tracking-[0.1em] text-[#003B73]">
                SEPTEMBER 2026
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          TOKEN ECONOMICS
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 pb-5 md:px-8">
        <div className="border border-[#003B73]/10 bg-white">
          <div className="border-b border-[#003B73]/10 px-6 py-6 md:px-8">
            <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
              TOKEN ECONOMICS
            </div>

            <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <h2 className="text-3xl font-black tracking-[-0.04em] text-[#003B73] md:text-4xl">
                THE NUMBERS
              </h2>

              <p className="max-w-md text-[10px] leading-5 text-[#071A2F]/45">
                Current proposed parameters for the DNGT concept.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4">
            {supplyItems.map((item, index) => (
              <div
                key={item.label}
                className={`p-6 md:p-7 ${
                  index !== supplyItems.length - 1
                    ? "border-b border-[#003B73]/10 lg:border-b-0 lg:border-r"
                    : ""
                }`}
              >
                <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
                  {item.label}
                </div>

                <div className="mt-4 text-2xl font-black tracking-[-0.04em] text-[#003B73]">
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          TREASURY
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 md:px-8">
        <div className="grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
          <div className="bg-[#003B73] p-7 text-white md:p-9">
            <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.18em] text-white/45">
              <span className="h-[2px] w-7 bg-[#F5E900]" />
              PROPOSED TREASURY
            </div>

            <div className="mt-8 text-[clamp(3rem,7vw,6rem)] font-black leading-none tracking-[-0.06em]">
              100%
            </div>

            <p className="mt-5 max-w-sm text-[10px] leading-5 text-white/50">
              Every proposed use of proceeds should have a defined
              purpose and be reflected in the project's public
              records.
            </p>

            <div className="mt-10 border-t border-white/10 pt-6">
              <div className="flex items-center gap-3">
                <ShieldCheck
                  size={18}
                  className="text-[#F5E900]"
                />

                <span className="text-[8px] font-black tracking-[0.14em]">
                  TRANSPARENT BY DESIGN
                </span>
              </div>
            </div>
          </div>

          <div className="border border-[#003B73]/10 bg-white">
            <div className="border-b border-[#003B73]/10 px-6 py-6 md:px-8">
              <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
                PROPOSED USE OF PROCEEDS
              </div>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.03em] text-[#003B73]">
                WHERE THE MONEY GOES
              </h2>
            </div>

            <div className="divide-y divide-[#003B73]/10">
              {treasuryItems.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between md:p-7"
                >
                  <div>
                    <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]">
                      {item.label}
                    </div>

                    <p className="mt-2 max-w-lg text-[10px] leading-5 text-[#071A2F]/45">
                      {item.description}
                    </p>
                  </div>

                  <div className="shrink-0 text-2xl font-black tracking-[-0.04em] text-[#003B73]">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          LIQUIDITY
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 md:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          <InfoCard
            icon={<LockKeyhole size={18} />}
            eyebrow="LIQUIDITY"
            title="LOCKED WHERE POSSIBLE"
            description="Liquidity arrangements should be publicly disclosed, with relevant lock details and transaction evidence made available."
          />

          <InfoCard
            icon={<Wallet size={18} />}
            eyebrow="TREASURY"
            title="VISIBLE MOVEMENTS"
            description="Treasury movements should be traceable through public records and supported by clear explanations."
          />

          <InfoCard
            icon={<ShieldCheck size={18} />}
            eyebrow="SECURITY"
            title="VERIFIABLE"
            description="The live system will be designed so important financial events can be independently verified."
          />
        </div>
      </section>

      {/* ============================================================
          PUBLIC RECORD
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 md:px-8">
        <div className="border border-[#003B73]/10 bg-white">
          <div className="grid md:grid-cols-[1fr_1.4fr]">
            <div className="bg-[#F5E900] p-7 md:p-9">
              <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/50">
                PUBLIC RECORD
              </div>

              <h2 className="mt-4 text-3xl font-black leading-[0.95] tracking-[-0.04em] text-[#003B73] md:text-4xl">
                SHOW
                <br />
                THE
                <br />
                RECEIPT.
              </h2>
            </div>

            <div className="p-7 md:p-9">
              <div className="space-y-5">
                <RecordItem
                  title="TOKEN SUPPLY"
                  description="The total proposed DNGT supply and allocation structure."
                />

                <RecordItem
                  title="APPLICATIONS"
                  description="Application totals, allocation methodology and relevant status information."
                />

                <RecordItem
                  title="TREASURY"
                  description="Treasury balances, movements and disclosed uses of funds."
                />

                <RecordItem
                  title="LIQUIDITY"
                  description="Liquidity information and relevant on-chain evidence."
                />

                <RecordItem
                  title="CONTRACT"
                  description="The production smart contract address and verification information once deployed."
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          INDEPENDENCE
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 md:px-8">
        <div className="border border-[#003B73]/10 bg-[#071A2F] p-7 text-white md:p-10">
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-center">
            <div>
              <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.18em] text-white/40">
                <span className="h-[2px] w-7 bg-[#F5E900]" />
                IMPORTANT
              </div>

              <h2 className="mt-5 text-3xl font-black leading-none tracking-[-0.04em] md:text-5xl">
                DNGT
                <br />
                ≠ DANGOTE
              </h2>
            </div>

            <div>
              <p className="max-w-2xl text-sm leading-7 text-white/55">
                $DNGT is an independent digital-asset concept inspired
                by the cultural attention around the Dangote Refinery
                IPO. It is not a Dangote share, is not issued by
                Dangote and does not represent ownership of Dangote
                Industries or the Dangote Refinery.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <span className="border border-white/10 px-4 py-3 text-[8px] font-black tracking-[0.12em] text-white/60">
                  INDEPENDENT
                </span>

                <span className="border border-white/10 px-4 py-3 text-[8px] font-black tracking-[0.12em] text-white/60">
                  DIGITAL ASSET
                </span>

                <span className="border border-white/10 px-4 py-3 text-[8px] font-black tracking-[0.12em] text-white/60">
                  NOT EQUITY
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          CTA
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 pb-12 md:px-8">
        <div className="flex flex-col gap-7 border border-[#003B73]/10 bg-white p-7 md:flex-row md:items-center md:justify-between md:p-9">
          <div>
            <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
              DNGT
            </div>

            <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-[#003B73] md:text-3xl">
              WANT TO SEE THE FULL STRUCTURE?
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/treasury"
              className="flex items-center gap-2 border border-[#003B73]/15 px-5 py-3 text-[8px] font-black tracking-[0.14em] text-[#003B73] transition hover:bg-[#F4F4F0]"
            >
              VIEW TREASURY
              <ArrowRight size={13} />
            </Link>

            <Link
              href="/ipo"
              className="flex items-center gap-2 bg-[#003B73] px-5 py-3 text-[8px] font-black tracking-[0.14em] text-white transition hover:bg-[#0057A8]"
            >
              THE IPO
              <ArrowRight size={13} />
            </Link>
          </div>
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
              href="/treasury"
              className="text-[8px] font-black tracking-[0.13em] text-[#003B73]/40 transition hover:text-[#003B73]"
            >
              TREASURY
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

/* ================================================================
   COMPONENTS
================================================================ */

function InfoCard({
  icon,
  eyebrow,
  title,
  description,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="border border-[#003B73]/10 bg-white p-6 md:p-7">
      <div className="flex h-10 w-10 items-center justify-center bg-[#003B73] text-[#F5E900]">
        {icon}
      </div>

      <div className="mt-7 text-[8px] font-black tracking-[0.16em] text-[#003B73]/40">
        {eyebrow}
      </div>

      <h3 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#003B73]">
        {title}
      </h3>

      <p className="mt-3 text-[10px] leading-5 text-[#071A2F]/45">
        {description}
      </p>
    </div>
  );
}

function RecordItem({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4 border-b border-[#003B73]/10 pb-5 last:border-0 last:pb-0">
      <CheckCircle2
        size={16}
        className="mt-0.5 shrink-0 text-[#0057A8]"
      />

      <div>
        <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]">
          {title}
        </div>

        <p className="mt-2 text-[10px] leading-5 text-[#071A2F]/45">
          {description}
        </p>
      </div>
    </div>
  );
}