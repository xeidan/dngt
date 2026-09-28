import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "DNGT Token — The Meme IPO",
  description:
    "DNGT is the token powering The Meme IPO. Explore the fixed 4.1 billion DNGT supply, Base Mainnet contract, tokenomics, presale and October 13, 2026 unlock.",
  alternates: {
    canonical: "/token",
  },
  openGraph: {
    title: "DNGT Token — The Meme IPO",
    description:
      "The official DNGT token page. Fixed 4.1 billion supply on Base Mainnet.",
    url: "https://dngt.io/token",
    type: "website",
    images: [
      {
        url: "/dngt-og.png",
        width: 1200,
        height: 630,
        alt: "DNGT — The Meme IPO",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DNGT Token — The Meme IPO",
    description:
      "The official DNGT token page. Fixed 4.1 billion supply on Base Mainnet.",
    images: ["/dngt-og.png"],
  },
};

const CONTRACT =
  "0x888109e603F87a6AC75a0115d54316b3eAe9125d";

const allocations = [
  {
    label: "PRIMARY SALE",
    amount: "2.05B",
    percentage: "50%",
  },
  {
    label: "LIQUIDITY",
    amount: "615M",
    percentage: "15%",
  },
  {
    label: "TREASURY",
    amount: "615M",
    percentage: "15%",
  },
  {
    label: "COMMUNITY / AIRDROP",
    amount: "410M",
    percentage: "10%",
  },
  {
    label: "TEAM",
    amount: "410M",
    percentage: "10%",
  },
];

export default function DngtTokenPage() {
  return (
    <main className="min-h-screen bg-white text-[#003B73]">
      {/* HERO */}
      <section className="border-b border-[#003B73]/10">
        <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-10 md:py-24">
          <div className="grid items-center gap-12 md:grid-cols-[1fr_320px]">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#003B73]/40">
                DNGT TOKEN
              </p>

              <h1 className="mt-5 text-6xl font-black uppercase leading-[0.82] tracking-[-0.07em] md:text-8xl">
                THE
                <br />
                MEME
                <br />
                <span className="text-[#F5E900]">IPO.</span>
              </h1>

              <p className="mt-8 max-w-2xl text-sm font-medium leading-7 text-[#003B73]/65 md:text-base">
                DNGT is an independent digital asset project inspired by the
                cultural moment surrounding the Dangote Refinery IPO.
              </p>

              <p className="mt-4 max-w-2xl text-[10px] font-bold uppercase leading-5 tracking-[0.08em] text-[#003B73]/40">
                NOT ISSUED BY, ENDORSED BY, AFFILIATED WITH, OR REPRESENTATIVE
                OF DANGOTE INDUSTRIES LIMITED OR DANGOTE REFINERY.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/application"
                  className="bg-[#003B73] px-6 py-4 text-[9px] font-black uppercase tracking-[0.16em] text-white transition hover:bg-[#002d59]"
                >
                  GET $DNGT
                </Link>

                <Link
                  href="/tokenomics"
                  className="border border-[#003B73]/20 px-6 py-4 text-[9px] font-black uppercase tracking-[0.16em] transition hover:border-[#003B73] hover:bg-[#003B73] hover:text-white"
                >
                  TOKENOMICS
                </Link>
              </div>
            </div>

            <div className="flex justify-center">
              <Image
                src="/dngt-token-logo.png"
                alt="DNGT token"
                width={320}
                height={320}
                priority
                className="h-auto w-full max-w-[280px] object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* TOKEN FACTS */}
      <section className="border-b border-[#003B73]/10">
        <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-10">
          <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#003B73]/40">
            TOKEN FACTS
          </p>

          <h2 className="mt-3 text-4xl font-black uppercase tracking-[-0.05em] md:text-5xl">
            $DNGT
          </h2>

          <div className="mt-10 grid gap-px overflow-hidden border border-[#003B73]/10 bg-[#003B73]/10 md:grid-cols-2">
            <div className="bg-white p-7">
              <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#003B73]/35">
                NETWORK
              </p>
              <p className="mt-3 text-lg font-black uppercase">
                BASE MAINNET
              </p>
            </div>

            <div className="bg-white p-7">
              <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#003B73]/35">
                TOTAL SUPPLY
              </p>
              <p className="mt-3 text-lg font-black">
                4.1 BILLION DNGT
              </p>
            </div>

            <div className="bg-white p-7">
              <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#003B73]/35">
                DECIMALS
              </p>
              <p className="mt-3 text-lg font-black">18</p>
            </div>

            <div className="bg-white p-7">
              <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#003B73]/35">
                NEW TOKENS
              </p>
              <p className="mt-3 text-lg font-black uppercase">
                CANNOT BE MINTED
              </p>
            </div>
          </div>

          <div className="mt-8 border-2 border-[#003B73] bg-[#F5E900] p-6">
            <p className="text-[9px] font-black uppercase tracking-[0.16em]">
              FIXED SUPPLY
            </p>

            <p className="mt-3 text-2xl font-black uppercase tracking-[-0.04em] md:text-3xl">
              4.1B IS THE MAXIMUM.
              <br />
              NO ADDITIONAL DNGT CAN BE MINTED.
            </p>
          </div>
        </div>
      </section>

      {/* CONTRACT */}
      <section className="border-b border-[#003B73]/10">
        <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-10">
          <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#003B73]/40">
            OFFICIAL CONTRACT
          </p>

          <h2 className="mt-3 text-4xl font-black uppercase tracking-[-0.05em] md:text-5xl">
            VERIFY DNGT
          </h2>

          <div className="mt-8 border border-[#003B73]/10 bg-[#003B73]/[0.03] p-6">
            <p className="text-[8px] font-black uppercase tracking-[0.15em] text-[#003B73]/35">
              DNGT CONTRACT ADDRESS
            </p>

            <p className="mt-3 break-all font-mono text-sm font-bold">
              {CONTRACT}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`https://basescan.org/address/${CONTRACT}`}
                target="_blank"
                rel="noreferrer"
                className="bg-[#003B73] px-5 py-3 text-[8px] font-black uppercase tracking-[0.14em] text-white transition hover:bg-[#0057A8]"
              >
                VIEW CONTRACT
              </a>

              <a
                href={`https://basescan.org/address/${CONTRACT}#code`}
                target="_blank"
                rel="noreferrer"
                className="border border-[#003B73] px-5 py-3 text-[8px] font-black uppercase tracking-[0.14em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
              >
                VERIFY CONTRACT
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* TOKENOMICS */}
      <section className="border-b border-[#003B73]/10">
        <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-10">
          <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#003B73]/40">
            TOKENOMICS
          </p>

          <h2 className="mt-3 text-4xl font-black uppercase tracking-[-0.05em] md:text-5xl">
            4.1B DNGT
          </h2>

          <div className="mt-10 divide-y divide-[#003B73]/10 border-y border-[#003B73]/10">
            {allocations.map((allocation) => (
              <div
                key={allocation.label}
                className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.12em]">
                    {allocation.label}
                  </p>

                  <p className="mt-1 text-[9px] font-bold text-[#003B73]/35">
                    {allocation.percentage}
                  </p>
                </div>

                <p className="text-2xl font-black tracking-[-0.04em]">
                  {allocation.amount}
                </p>
              </div>
            ))}
          </div>

          {/* SIMPLE LOCK / VESTING */}
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="border border-[#003B73]/10 bg-[#003B73]/[0.03] p-6">
              <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#003B73]/35">
                LIQUIDITY
              </p>

              <p className="mt-3 text-xl font-black uppercase">
                615M DNGT
              </p>

              <p className="mt-2 text-sm leading-6 text-[#003B73]/50">
                The liquidity allocation is locked for the project.
              </p>
            </div>

            <div className="border border-[#003B73]/10 bg-[#003B73]/[0.03] p-6">
              <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#003B73]/35">
                TEAM
              </p>

              <p className="mt-3 text-xl font-black uppercase">
                410M DNGT
              </p>

              <p className="mt-2 text-sm leading-6 text-[#003B73]/50">
                Team tokens are vested over a 3-year strategy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* UNLOCK */}
      <section>
        <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-10 md:py-24">
          <div className="border border-[#003B73]/10 bg-[#003B73] p-8 text-white md:p-12">
            <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#F5E900]">
              TIMELINE
            </p>

            <h2 className="mt-4 text-4xl font-black uppercase tracking-[-0.05em] md:text-6xl">
              OCTOBER 13,
              <br />
              2026.
            </h2>

            <p className="mt-6 max-w-xl text-sm leading-6 text-white/55">
              DNGT transfers unlock on October 13, 2026. Until then, token
              balances may exist on-chain while ordinary ERC-20 transfers
              remain restricted by the token contract.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/application"
                className="bg-[#F5E900] px-6 py-4 text-[9px] font-black uppercase tracking-[0.16em] text-[#003B73] transition hover:bg-white"
              >
                GET $DNGT
              </Link>

              <a
                href={`https://basescan.org/token/${CONTRACT}`}
                target="_blank"
                rel="noreferrer"
                className="border border-white/30 px-6 py-4 text-[9px] font-black uppercase tracking-[0.16em] text-white transition hover:bg-white hover:text-[#003B73]"
              >
                VIEW ON BASESCAN
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}