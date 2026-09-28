import SiteHeader from "@/components/site/site-header";
import Link from "next/link";
import Image from "next/image";

import { ArrowUpRight, Check, ChevronRight, ExternalLink, LayoutDashboard, Package, Radio, ShieldCheck, ShoppingBag, Sparkles, X } from "lucide-react";
import { createPublicClient, formatUnits, http, parseAbi, type Address } from "viem";
import { base } from "viem/chains";

import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/* =========================================================
   PROJECT CONSTANTS
========================================================= */

const TOTAL_SUPPLY = 4_100_000_000;
const PRIMARY_SALE = 2_050_000_000;
const LIQUIDITY = 615_000_000;
const TREASURY = 615_000_000;
const COMMUNITY = 410_000_000;
const TEAM = 410_000_000;

const BASESCAN_BASE_URL = "https://basescan.org";

const TOKEN_ADDRESS =
  (process.env.NEXT_PUBLIC_DNGT_TOKEN_CONTRACT ||
    "0x888109e603F87a6AC75a0115d54316b3eAe9125d") as Address;

const SALE_ADDRESS =
  (process.env.NEXT_PUBLIC_DNGT_SALE_ADDRESS ||
    "0xf858f2404323a88bCe392CF0dF06208F47AD4eD4") as Address;

const TEAM_ADDRESS = process.env.NEXT_PUBLIC_DNGT_TEAM_WALLET as
  | Address
  | undefined;

const allocation = [
  {
    percentage: "50%",
    tokens: "2.05B",
    title: "PRIMARY SALE",
    description: "Tokens made available through the primary sale.",
  },
  {
    percentage: "15%",
    tokens: "615M",
    title: "LIQUIDITY",
    description: "Reserved for secondary-market liquidity.",
  },
  {
    percentage: "15%",
    tokens: "615M",
    title: "TREASURY",
    description:
      "Reserved for development, operations, partnerships and future ecosystem activity.",
  },
  {
    percentage: "10%",
    tokens: "410M",
    title: "COMMUNITY",
    description:
      "Reserved for community rewards, campaigns and ecosystem participation.",
  },
  {
    percentage: "10%",
    tokens: "410M",
    title: "TEAM",
    description:
      "Reserved for the team and contributors, subject to the published vesting structure.",
  },
];

const TOKEN_ABI = parseAbi([
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
]);

const SALE_ABI = parseAbi([
  "function pricePerDNGT() view returns (uint256)",
  "function totalReleased() view returns (uint256)",
  "function totalUSDCReceived() view returns (uint256)",
  "function remainingSaleTokens() view returns (uint256)",
  "function liquidityManager() view returns (address)",
  "function treasurySafe() view returns (address)",
]);

const UNLOCK_TIMESTAMP = Date.parse("2026-10-13T00:00:00Z");

function getRpcUrl() {
  return process.env.BASE_MAINNET_RPC_URL || "https://mainnet.base.org";
}

function baseScanAddress(address: string) {
  if (!address) return "#";
  return `${BASESCAN_BASE_URL}/address/${address}`;
}

function baseScanToken(address: string) {
  if (!address) return "#";
  return `${BASESCAN_BASE_URL}/token/${address}`;
}

function shortenAddress(address: string) {
  if (!address) return "Not available";
  if (address.length <= 14) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function formatTokenNumber(value: bigint) {
  const amount = Number(formatUnits(value, 18));
  return amount.toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });
}

function formatTokenCompact(value: bigint) {
  const amount = Number(formatUnits(value, 18));

  if (amount >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(2).replace(/\.00$/, "")}B`;
  }

  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(2).replace(/\.00$/, "")}M`;
  }

  if (amount >= 1_000) {
    return `${(amount / 1_000).toFixed(2).replace(/\.00$/, "")}K`;
  }

  return amount.toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });
}

function formatUsdc(value: bigint) {
  return Number(formatUnits(value, 6)).toLocaleString(undefined, {
    maximumFractionDigits: 6,
  });
}

function formatUsdcUsd(value: bigint) {
  return `$${formatUsdc(value)}`;
}

function formatPrice(value: bigint) {
  return `$${Number(formatUnits(value, 6)).toFixed(5)} USDC`;
}

function formatTimestamp() {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date());
}

async function getLiveData() {
  const publicClient = createPublicClient({
    chain: base,
    transport: http(getRpcUrl()),
  });

  const admin = createAdminClient();

  const [
    totalSupply,
    pricePerDngt,
    totalReleased,
    totalUsdcReceived,
    remainingSaleTokens,
    liquidityManager,
    treasurySafe,
  ] = await Promise.all([
    publicClient.readContract({
      address: TOKEN_ADDRESS,
      abi: TOKEN_ABI,
      functionName: "totalSupply",
    }),
    publicClient.readContract({
      address: SALE_ADDRESS,
      abi: SALE_ABI,
      functionName: "pricePerDNGT",
    }),
    publicClient.readContract({
      address: SALE_ADDRESS,
      abi: SALE_ABI,
      functionName: "totalReleased",
    }),
    publicClient.readContract({
      address: SALE_ADDRESS,
      abi: SALE_ABI,
      functionName: "totalUSDCReceived",
    }),
    publicClient.readContract({
      address: SALE_ADDRESS,
      abi: SALE_ABI,
      functionName: "remainingSaleTokens",
    }),
    publicClient.readContract({
      address: SALE_ADDRESS,
      abi: SALE_ABI,
      functionName: "liquidityManager",
    }),
    publicClient.readContract({
      address: SALE_ADDRESS,
      abi: SALE_ABI,
      functionName: "treasurySafe",
    }),
  ]);

  const [liquidityDngt, treasuryDngt, communityDngt, teamDngt] =
    await Promise.all([
      publicClient.readContract({
        address: TOKEN_ADDRESS,
        abi: TOKEN_ABI,
        functionName: "balanceOf",
        args: [liquidityManager],
      }),
      publicClient.readContract({
        address: TOKEN_ADDRESS,
        abi: TOKEN_ABI,
        functionName: "balanceOf",
        args: [treasurySafe],
      }),
      publicClient.readContract({
        address: TOKEN_ADDRESS,
        abi: TOKEN_ABI,
        functionName: "balanceOf",
        args: [TOKEN_ADDRESS],
      }),
      TEAM_ADDRESS
        ? publicClient.readContract({
            address: TOKEN_ADDRESS,
            abi: TOKEN_ABI,
            functionName: "balanceOf",
            args: [TEAM_ADDRESS],
          })
        : Promise.resolve(BigInt(0)),
    ]);

  const { data: confirmedBuyerRows } = await admin
    .from("purchases")
    .select("wallet_address")
    .eq("payment_status", "CONFIRMED");

  const buyerCount = new Set(
    (confirmedBuyerRows ?? [])
      .map((row) => row.wallet_address?.toLowerCase())
      .filter(Boolean),
  ).size;

  const totalRaised = totalUsdcReceived;
  const liquidityProceeds = totalRaised / BigInt(2);
  const treasuryProceeds = totalRaised - liquidityProceeds;

  const now = Date.now();
  const transferable =
    now >= UNLOCK_TIMESTAMP ? totalSupply : BigInt(0);
  const locked =
    now >= UNLOCK_TIMESTAMP ? BigInt(0) : totalSupply;

  return {
    currentPrice: formatPrice(pricePerDngt),
    priceChange24h: "—",
    volume24h: "—",
    marketCap: "—",
    holders: "—",

    primaryTokensSold: formatTokenCompact(totalReleased),
    primaryTokensRemaining: formatTokenCompact(remainingSaleTokens),
    buyers: buyerCount.toLocaleString(),
    fundsRaised: formatUsdcUsd(totalRaised),

    circulatingSupply: formatTokenCompact(transferable),
    lockedSupply: formatTokenCompact(locked),

    treasuryDngt: formatTokenCompact(treasuryDngt),
    liquidityDngt: formatTokenCompact(liquidityDngt),

    communityDngt: formatTokenCompact(communityDngt),
    teamDngt: TEAM_ADDRESS ? formatTokenCompact(teamDngt) : "—",

    liquidityProceeds: formatUsdcUsd(liquidityProceeds),
    treasuryProceeds: formatUsdcUsd(treasuryProceeds),

    totalSupply: formatTokenCompact(totalSupply),
    primaryPrice: formatPrice(pricePerDngt),
    primarySaleRemaining: formatTokenCompact(remainingSaleTokens),
    lastUpdated: `${formatTimestamp()} UTC`,
    treasurySafe,
    liquidityManager,
  };
}

/* =========================================================
   COMPONENTS
========================================================= */

function LiveBadge() {
  return (
    <div className="inline-flex items-center gap-2 border border-[#003B73]/15 bg-white px-3 py-2 text-[8px] font-black tracking-[0.16em] text-[#003B73]">
      <span className="h-2 w-2 animate-pulse rounded-full bg-[#22C55E]" />
      LIVE
    </div>
  );
}

function DataCard({
  label,
  value,
  sub,
  accent = false,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`border p-5 md:p-6 ${
        accent
          ? "border-[#003B73] bg-[#F5E900]"
          : "border-[#003B73]/10 bg-white"
      }`}
    >
      <div className="text-[8px] font-black tracking-[0.17em] text-[#003B73]/45">
        {label}
      </div>

      <div className="mt-4 text-3xl font-black tracking-[-0.055em] text-[#003B73] md:text-4xl">
        {value}
      </div>

      {sub && (
        <div className="mt-2 text-[8px] font-black tracking-[0.12em] text-[#003B73]/40">
          {sub}
        </div>
      )}
    </div>
  );
}

function OnChainCard({
  label,
  address,
  type = "address",
}: {
  label: string;
  address: string;
  type?: "address" | "token";
}) {
  const href =
    type === "token"
      ? baseScanToken(address)
      : baseScanAddress(address);

  return (
    <div className="border border-white/10 bg-white/5 p-6 transition-colors hover:border-[#F5E900]/40">
      <div className="flex items-start justify-between gap-5">
        <div className="min-w-0">
          <div className="text-[8px] font-black tracking-[0.18em] text-white/40">
            {label}
          </div>

          <div className="mt-4 truncate font-mono text-xs text-white/70">
            {address ? shortenAddress(address) : "Not available"}
          </div>
        </div>

        <ExternalLink size={15} className="shrink-0 text-white/30" />
      </div>

      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={`mt-5 inline-flex items-center gap-2 text-[8px] font-black tracking-[0.14em] ${
          address
            ? "text-[#F5E900]"
            : "pointer-events-none text-white/25"
        }`}
      >
        {type === "token" ? "VIEW SMART CONTRACT" : `VIEW ${label}`}
        <ArrowUpRight size={13} />
      </a>
    </div>
  );
}

/* =========================================================
   PAGE
========================================================= */

export default async function TransparencyPage() {
  const liveData = await getLiveData();

  return (
    <main className="min-h-screen bg-[#F7F7F3] text-[#003B73]">

      {/* ===================================================
          HEADER
      =================================================== */}

      <SiteHeader active="tokenomics" />

      {/* ===================================================
          HERO
      =================================================== */}

      <section className="relative overflow-hidden bg-[#003B73] px-5 pb-20 pt-[120px] text-white sm:px-8 md:pb-28 md:pt-[120px] lg:px-10">

        <div
          className="absolute right-[-80px] top-[-80px] h-72 w-72 rotate-12 bg-[#F5E900]"
          aria-hidden="true"
        />

        <div
          className="absolute bottom-[-130px] left-[10%] h-72 w-72 rotate-[-12deg] bg-[#0057A8]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl">

          <LiveBadge />

          <h1 className="mt-8 max-w-5xl text-6xl font-black leading-[0.84] tracking-[-0.07em] sm:text-7xl md:text-8xl lg:text-[8.5rem]">
            DON'T TRUST.
            <br />
            VERIFY.
          </h1>

          <p className="mt-8 max-w-2xl text-base font-medium leading-relaxed text-white/65 md:text-lg">
            See the numbers behind $DNGT — from the primary sale and token
            supply to liquidity, treasury and on-chain activity.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">

            <a
              href="#live"
              className="inline-flex items-center gap-2 bg-[#F5E900] px-5 py-4 text-[9px] font-black tracking-[0.15em] text-[#003B73]"
            >
              VIEW LIVE DATA
              <ChevronRight size={14} />
            </a>

            <a
              href="#on-chain"
              className="inline-flex items-center gap-2 border border-white/20 px-5 py-4 text-[9px] font-black tracking-[0.15em] text-white"
            >
              VIEW ON-CHAIN
              <ChevronRight size={14} />
            </a>

          </div>

          <div className="mt-16 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">

            <div>
              <div className="text-4xl font-black tracking-[-0.06em]">
                {liveData.totalSupply}
              </div>

              <div className="mt-2 text-[8px] font-black tracking-[0.18em] text-white/40">
                TOTAL SUPPLY
              </div>
            </div>

            <div>
              <div className="text-4xl font-black tracking-[-0.06em]">
                {liveData.primaryPrice}
              </div>

              <div className="mt-2 text-[8px] font-black tracking-[0.18em] text-white/40">
                PRIMARY PRICE
              </div>
            </div>

            <div>
              <div className="text-4xl font-black tracking-[-0.06em]">
                {liveData.primarySaleRemaining}
              </div>

              <div className="mt-2 text-[8px] font-black tracking-[0.18em] text-white/40">
                PRIMARY SALE
              </div>
            </div>

            <div>
              <div className="text-4xl font-black tracking-[-0.06em]">
                OCT 13
              </div>

              <div className="mt-2 text-[8px] font-black tracking-[0.18em] text-white/40">
                TRADING OPENS
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===================================================
          LIVE DASHBOARD
      =================================================== */}

      <section
        id="live"
        className="scroll-mt-20 bg-[#F5E900] px-5 py-16 sm:px-8 md:py-24 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col gap-6 border-b border-[#003B73]/15 pb-8 md:flex-row md:items-end md:justify-between">

            <div>

              <div className="flex items-center gap-3">
                <Radio size={17} />

                <span className="text-[9px] font-black tracking-[0.2em]">
                  LIVE TRANSPARENCY
                </span>
              </div>

              <h2 className="mt-5 text-5xl font-black leading-[0.88] tracking-[-0.06em] sm:text-6xl md:text-7xl">
                THE NUMBERS.
                <br />
                RIGHT NOW.
              </h2>

            </div>

            <div className="text-right">

              <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/45">
                LAST UPDATED
              </div>

              <div className="mt-2 text-xs font-black">
                {liveData.lastUpdated}
              </div>

            </div>

          </div>

          {/* MARKET */}

          <div className="mt-10">

            <div className="mb-4 text-[9px] font-black tracking-[0.2em]">
              MARKET
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">

              <DataCard
                label="$DNGT PRICE"
                value={liveData.currentPrice}
                sub="CURRENT MARKET PRICE"
                accent
              />

              <DataCard
                label="24H CHANGE"
                value={liveData.priceChange24h}
                sub="TRADING OPENS OCT 13"
              />

              <DataCard
                label="24H VOLUME"
                value={liveData.volume24h}
                sub="NO LIVE MARKET YET"
              />

              <DataCard
                label="MARKET CAP"
                value={liveData.marketCap}
                sub="NO LIVE MARKET YET"
              />

              <DataCard
                label="HOLDERS"
                value={liveData.holders}
                sub="ON-CHAIN INDEXER DATA"
              />

            </div>
          </div>

          {/* PRIMARY SALE */}

          <div className="mt-12">

            <div className="mb-4 text-[9px] font-black tracking-[0.2em]">
              PRIMARY SALE
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

              <DataCard
                label="TOKENS SOLD"
                value={liveData.primaryTokensSold}
                sub="OF 2.05B"
              />

              <DataCard
                label="TOKENS REMAINING"
                value={liveData.primaryTokensRemaining}
                sub="PRIMARY SALE"
              />

              <DataCard
                label="BUYERS"
                value={liveData.buyers}
                sub="UNIQUE BUYERS"
              />

              <DataCard
                label="FUNDS RAISED"
                value={liveData.fundsRaised}
                sub="CONFIRMED USDC"
              />

            </div>
          </div>

          {/* SALE PROCEEDS */}

          <div className="mt-12">
            <div className="mb-4 text-[9px] font-black tracking-[0.2em]">
              SALE PROCEEDS
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <DataCard
                label="LIQUIDITY"
                value={liveData.liquidityProceeds}
                sub="50% OF CONFIRMED USDC · CONTRACT ENFORCED"
              />

              <DataCard
                label="TREASURY"
                value={liveData.treasuryProceeds}
                sub="50% OF CONFIRMED USDC · CONTRACT ENFORCED"
              />
            </div>
          </div>

          {/* SUPPLY */}

          <div className="mt-12">

            <div className="mb-4 text-[9px] font-black tracking-[0.2em]">
              TOKEN SUPPLY
            </div>

            <div className="grid gap-3 sm:grid-cols-3">

              <DataCard
                label="TOTAL SUPPLY"
                value={liveData.totalSupply}
                sub="FIXED MAX SUPPLY"
              />

              <DataCard
                label="TRANSFERABLE"
                value={liveData.circulatingSupply}
                sub="ORDINARY TRANSFERS"
              />

              <DataCard
                label="LOCKED"
                value={liveData.lockedSupply}
                sub="NON-TRANSFERABLE"
              />

            </div>
          </div>

          <div className="mt-8 flex items-center gap-3 border-t border-[#003B73]/15 pt-5 text-[8px] font-black tracking-[0.14em] text-[#003B73]/45">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#22C55E]" />
            LIVE DATA FEED
          </div>

        </div>
      </section>

      {/* ===================================================
          ON CHAIN
      =================================================== */}

      <section
        id="on-chain"
        className="scroll-mt-20 bg-[#0057A8] px-5 py-20 text-white sm:px-8 md:py-28 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">

          <div className="max-w-3xl">

            <div className="text-[9px] font-black tracking-[0.2em] text-[#F5E900]">
              ON-CHAIN TRANSPARENCY
            </div>

            <h2 className="mt-5 text-5xl font-black leading-[0.88] tracking-[-0.06em] sm:text-6xl md:text-7xl">
              THE WEBSITE
              <br />
              SAYS IT.
              <br />
              THE BLOCKCHAIN
              <br />
              SHOWS IT.
            </h2>

            <p className="mt-7 max-w-2xl text-base leading-relaxed text-white/65">
              Public contracts and project wallets can be independently
              verified on the Base blockchain.
            </p>

          </div>

          <div className="mt-12 grid gap-3 md:grid-cols-2">

            <OnChainCard
              label="TOKEN CONTRACT"
              address={TOKEN_ADDRESS}
              type="token"
            />

            <OnChainCard
              label="TREASURY WALLET"
              address={liveData.treasurySafe}
            />

            <OnChainCard
              label="LIQUIDITY MANAGER"
              address={liveData.liquidityManager}
            />

            <OnChainCard
              label="TEAM WALLET"
              address={TEAM_ADDRESS ?? ""}
            />

          </div>

        </div>
      </section>

      {/* ===================================================
          TOKENOMICS
      =================================================== */}

      <section
        id="tokenomics"
        className="scroll-mt-20 px-5 py-20 sm:px-8 md:py-28 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">

          <div className="max-w-3xl">

            <div className="text-[9px] font-black tracking-[0.2em] text-[#0057A8]">
              TOKENOMICS
            </div>

            <h2 className="mt-5 text-5xl font-black leading-[0.88] tracking-[-0.06em] sm:text-6xl md:text-7xl">
              {liveData.totalSupply}.
              <br />
              THAT'S IT.
            </h2>

            <p className="mt-7 max-w-2xl text-base leading-relaxed text-[#003B73]/55">
              The $DNGT supply is fixed at 4.1 billion tokens. The 15% liquidity
              allocation is separate from the sale-proceeds split: the live sale
              contract routes 50% of confirmed USDC to the Liquidity Manager and
              50% to the Treasury Safe.
            </p>

          </div>

          <div className="mt-12 grid gap-3 lg:grid-cols-[0.7fr_1.3fr]">

            {/* TOTAL */}

            <div className="relative overflow-hidden bg-[#003B73] p-8 text-white md:p-10">

              <div
                className="absolute -right-16 -top-16 h-44 w-44 rotate-12 bg-[#F5E900]"
                aria-hidden="true"
              />

              <div className="relative">

                <div className="text-[9px] font-black tracking-[0.2em] text-[#F5E900]">
                  TOTAL SUPPLY
                </div>

                <div className="mt-8 text-7xl font-black tracking-[-0.08em] md:text-8xl">
                  {liveData.totalSupply}
                </div>

                <div className="mt-2 text-[9px] font-black tracking-[0.16em] text-white/40">
                  $DNGT
                </div>

                <div className="mt-12 flex items-center gap-3 border-t border-white/10 pt-6">

                  <Check size={16} className="text-[#F5E900]" />

                  <span className="text-xs font-bold">
                    Fixed maximum supply
                  </span>

                </div>

              </div>
            </div>

            {/* ALLOCATION */}

            <div className="space-y-3">

              {allocation.map((item) => (
                <div
                  key={item.title}
                  className="grid gap-4 border border-[#003B73]/10 bg-white p-5 transition-transform hover:-translate-y-1 md:grid-cols-[80px_100px_1fr] md:items-center md:p-6"
                >

                  <div className="text-3xl font-black tracking-[-0.05em] text-[#0057A8]">
                    {item.percentage}
                  </div>

                  <div>

                    <div className="text-xl font-black tracking-[-0.04em]">
                      {item.tokens}
                    </div>

                    <div className="mt-1 text-[7px] font-black tracking-[0.15em] text-[#003B73]/40">
                      TOKENS
                    </div>

                  </div>

                  <div>

                    <div className="text-[9px] font-black tracking-[0.16em]">
                      {item.title}
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-[#003B73]/55">
                      {item.description}
                    </p>

                  </div>

                </div>
              ))}

            </div>

          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <DataCard
              label="SALE BALANCE"
              value={liveData.primarySaleRemaining}
              sub="CURRENT DNGT IN SALE CONTRACT"
            />
            <DataCard
              label="LIQUIDITY BALANCE"
              value={liveData.liquidityDngt}
              sub="CURRENT DNGT IN LIQUIDITY MANAGER"
            />
            <DataCard
              label="TREASURY BALANCE"
              value={liveData.treasuryDngt}
              sub="CURRENT DNGT IN TREASURY SAFE"
            />
            <DataCard
              label="COMMUNITY BALANCE"
              value={liveData.communityDngt}
              sub="CURRENT DNGT HELD BY TOKEN CONTRACT"
            />
            <DataCard
              label="TEAM BALANCE"
              value={liveData.teamDngt}
              sub="CURRENT DNGT IN TEAM WALLET"
            />
          </div>
        </div>
      </section>

      {/* ===================================================
          VERIFICATION
      =================================================== */}

      <section className="px-5 py-20 sm:px-8 md:py-28 lg:px-10">
        <div className="mx-auto max-w-5xl">

          <div className="rotate-[-1deg] border-2 border-[#003B73] bg-white p-8 shadow-[8px_8px_0_#F5E900] md:p-12">

            <div className="text-[9px] font-black tracking-[0.2em] text-[#0057A8]">
              VERIFY EVERYTHING
            </div>

            <h2 className="mt-5 text-4xl font-black leading-[0.9] tracking-[-0.05em] md:text-6xl">
              THE WEBSITE
              <br />
              SHOWS IT.
              <br />
              THE BLOCKCHAIN
              <br />
              PROVES IT.
            </h2>

            <p className="mt-8 max-w-3xl text-sm leading-relaxed text-[#003B73]/60 md:text-base">
              Important project information should be backed by the
              corresponding project records, smart contracts, public wallets
              or other verifiable sources wherever applicable.
            </p>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">

              {[
                ["SALE", "PAYMENT + BACKEND RECORDS"],
                ["SUPPLY", "SMART CONTRACT"],
                ["TREASURY", "PUBLIC WALLET"],
              ].map(([title, source]) => (
                <div
                  key={title}
                  className="border border-[#003B73]/10 bg-[#F4F4F0] p-5"
                >
                  <div className="text-[9px] font-black tracking-[0.16em]">
                    {title}
                  </div>

                  <div className="mt-3 text-[8px] font-black tracking-[0.1em] text-[#003B73]/45">
                    {source}
                  </div>
                </div>
              ))}

            </div>

          </div>
        </div>
      </section>

      {/* ===================================================
          DISCLOSURE
      =================================================== */}

      <section className="bg-[#F5E900] px-5 py-20 sm:px-8 md:py-24 lg:px-10">
        <div className="mx-auto max-w-4xl">

          <div className="flex items-center gap-3">

            <ShieldCheck size={20} />

            <span className="text-[9px] font-black tracking-[0.2em]">
              IMPORTANT DISCLOSURE
            </span>

          </div>

          <h2 className="mt-6 text-4xl font-black leading-[0.9] tracking-[-0.05em] md:text-6xl">
            $DNGT IS
            <br />
            NOT DANGOTE.
          </h2>

          <div className="mt-8 space-y-4 text-sm leading-relaxed text-[#003B73]/65">

            <p>
              $DNGT is an independent meme token inspired by the Dangote
              Refinery IPO and Nigerian internet culture.
            </p>

            <p>
              It is not issued by, sponsored by, endorsed by or affiliated
              with Dangote Industries.
            </p>

            <p>
              $DNGT is not a Dangote Refinery share and does not represent
              ownership of Dangote Industries or the Dangote Refinery.
            </p>

            <p>
              The token allocation, primary price, treasury structure and other
              project parameters shown on this website describe the current
              project structure.
            </p>

            <p>
              Nothing on this website guarantees profit, future value,
              liquidity or trading performance.
            </p>

          </div>
        </div>
      </section>

      {/* ===================================================
          FOOTER
      =================================================== */}

      <footer className="bg-[#003B73] px-5 py-12 text-white sm:px-8 lg:px-10">

        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">

            <div>

              <Image
                src="/dngt-footer-logo.png"
                alt="DNGT"
                width={180}
                height={60}
                className="h-10 w-auto"
              />

              <p className="mt-5 max-w-sm text-[9px] font-black leading-relaxed tracking-[0.12em] text-white/40">
                THE INTERNET GETS AN IPO.
                <br />
                WE TURNED IT INTO A MEME.
              </p>

            </div>

            <div className="flex flex-wrap gap-x-7 gap-y-4">

              <Link
                href="/"
                className="text-[8px] font-black tracking-[0.16em] text-white/55 hover:text-[#F5E900]"
              >
                HOME
              </Link>

              <Link
                href="/application"
                className="text-[8px] font-black tracking-[0.16em] text-white/55 hover:text-[#F5E900]"
              >
                GET $DNGT
              </Link>

              <Link
                href="/tokenomics"
                className="text-[8px] font-black tracking-[0.16em] text-[#F5E900]"
              >
                TOKENOMICS
              </Link>

              <Link
                href="/merch"
                className="text-[8px] font-black tracking-[0.16em] text-white/55 hover:text-[#F5E900]"
              >
                MERCH
              </Link>

              <a
                href="https://x.com/"
                target="_blank"
                rel="noreferrer"
                className="text-[8px] font-black tracking-[0.16em] text-white/55 hover:text-[#F5E900]"
              >
                X
              </a>

              <a
                href="https://t.me/"
                target="_blank"
                rel="noreferrer"
                className="text-[8px] font-black tracking-[0.16em] text-white/55 hover:text-[#F5E900]"
              >
                TELEGRAM
              </a>

            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-[7px] font-black tracking-[0.16em] text-white/25 sm:flex-row sm:items-center sm:justify-between">

            <span>
              © 2026 DNGT. ALL RIGHTS RESERVED.
            </span>

            <span className="flex items-center gap-2">

              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22C55E]" />

              LIVE TRANSPARENCY

            </span>

          </div>

        </div>
      </footer>

    </main>
  );
}