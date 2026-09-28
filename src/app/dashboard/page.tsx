 "use client";

import SiteHeader from "@/components/site/site-header";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleCheck,
  Copy,
  ExternalLink,
  LockKeyhole,
  ShieldCheck,
  X,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { useReadContract } from "wagmi";
import { formatUnits } from "viem";

/* ================================================================
   TYPES
================================================================ */

type Profile = {
  id: string;
  username: string | null;
  email: string | null;
  referral_code: string | null;
};

type TokenBalance = {
  user_id: string;
  total_tokens: number | string;
  locked_tokens: number | string;
  unlocked_tokens: number | string;
};

type Application = {
  id: string;
  application_number: string;
  amount_ngn: number | string;
  token_price_ngn: number | string;
  token_amount: number | string;
  status: string;
  created_at: string;
};

type Purchase = {
  id: string;
  purchase_reference: string;
  amount_ngn: number | string;
  token_price_ngn: number | string;
  token_amount: number | string;
  payment_method: string;
  payment_status: string;
  token_status: string;
  transaction_reference: string | null;
  created_at: string;
  wallet_address: string | null;
  quote_id: string | null;
  payment_id: string | null;
  dngt_settlement_status: string;
  dngt_settlement_tx_hash: string | null;
  dngt_settlement_attempts: number;
  dngt_settled_at: string | null;
};

type UserWallet = {
  id: string;
  address: string;
  network: string;
  is_primary: boolean;
  created_at: string;
};

/* ================================================================
   CONSTANTS
================================================================ */

const TOKEN_PRICE = 5.25;
const TRADING_DATE = "OCTOBER 13";

const DNGT_TOKEN_ADDRESS =
  "0x888109e603F87a6AC75a0115d54316b3eAe9125d" as `0x${string}`;

const DNGT_TOKEN_ABI = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [
      {
        name: "account",
        type: "address",
      },
    ],
    outputs: [
      {
        name: "",
        type: "uint256",
      },
    ],
  },
] as const;

const BASE_MAINNET_CHAIN_ID = 8453;

/* ================================================================
   HELPERS
================================================================ */

function toNumber(value: number | string | null | undefined) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatNaira(value: number | string) {
  return `₦${toNumber(value).toLocaleString("en-NG", {
    maximumFractionDigits: 2,
  })}`;
}

function formatNumber(value: number | string) {
  return toNumber(value).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function shortenAddress(address: string | null | undefined) {
  if (!address) return "—";
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });
}

function settlementLabel(status: string) {
  if (status === "CONFIRMED") return "SETTLED";
  if (status === "SUBMITTING") return "PROCESSING";
  if (status === "FAILED") return "FAILED";
  return "PENDING";
}

function settlementTone(status: string) {
  if (status === "CONFIRMED") return "confirmed";
  if (status === "FAILED") return "failed";
  return "pending";
}

function explorerUrl(txHash: string) {
  const chain = process.env.NEXT_PUBLIC_DNGT_CHAIN;
  return chain === "base-mainnet"
    ? `https://basescan.org/tx/${txHash}`
    : `https://sepolia.basescan.org/tx/${txHash}`;
}

/* ================================================================
   PAGE
================================================================ */

export default function DashboardPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [balance, setBalance] = useState<TokenBalance | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [wallets, setWallets] = useState<UserWallet[]>([]);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Purchase | null>(null);

  /* ==============================================================
     LOAD USER DATA
  ============================================================== */

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError(null);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const [
        profileResult,
        balanceResult,
        applicationsResult,
        purchasesResult,
        walletsResult,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, username, email, referral_code")
          .eq("id", user.id)
          .maybeSingle(),

        supabase
          .from("token_balances")
          .select("user_id, total_tokens, locked_tokens, unlocked_tokens")
          .eq("user_id", user.id)
          .maybeSingle(),

        supabase
          .from("applications")
          .select(
            "id, application_number, amount_ngn, token_price_ngn, token_amount, status, created_at",
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(10),

        supabase
          .from("purchases")
          .select(
            "id, purchase_reference, amount_ngn, token_price_ngn, token_amount, payment_method, payment_status, token_status, transaction_reference, created_at, wallet_address, quote_id, payment_id, dngt_settlement_status, dngt_settlement_tx_hash, dngt_settlement_attempts, dngt_settled_at",
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(10),

        supabase
          .from("wallets")
          .select("id, address, network, is_primary, created_at")
          .eq("user_id", user.id)
          .order("is_primary", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      if (!active) return;

      const firstError =
        profileResult.error ||
        balanceResult.error ||
        applicationsResult.error ||
        purchasesResult.error ||
        walletsResult.error;

      if (firstError) {
        console.error("Dashboard data error:", firstError);
        setError(
          "We couldn't load some account data. Please refresh and try again.",
        );
      }

      setProfile(profileResult.data ?? null);
      setBalance(balanceResult.data ?? null);
      setApplications(applicationsResult.data ?? []);
      setPurchases(purchasesResult.data ?? []);
      setWallets(walletsResult.data ?? []);
      setLoading(false);
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  /* ==============================================================
     DERIVED DATA
  ============================================================== */

  const displayName = profile?.username?.trim() || "DNGT USER";

  const lockedTokens = toNumber(balance?.locked_tokens);
  const unlockedTokens = toNumber(balance?.unlocked_tokens);

  const latestPurchase = purchases[0] ?? null;
  const latestApplication = applications[0] ?? null;
  const primaryWallet = wallets[0] ?? null;

  /*
   * Read the actual DNGT ERC-20 balance directly from Base Mainnet.
   * The blockchain is authoritative for the wallet balance.
   * Supabase remains useful for account-level lock/unlock accounting,
   * but it is not used to display the wallet's actual DNGT balance.
   */
  const {
    data: onChainDngtBalance,
    isLoading: onChainBalanceLoading,
    isError: onChainBalanceError,
  } = useReadContract({
    address: DNGT_TOKEN_ADDRESS,
    abi: DNGT_TOKEN_ABI,
    functionName: "balanceOf",
    args: primaryWallet?.address
      ? [primaryWallet.address as `0x${string}`]
      : undefined,
    chainId: BASE_MAINNET_CHAIN_ID,
    query: {
      enabled: Boolean(primaryWallet?.address),
      refetchInterval: 15_000,
    },
  });

  const onChainTotalTokens =
    onChainDngtBalance !== undefined
      ? Number(formatUnits(onChainDngtBalance, 18))
      : null;

  const totalTokens = onChainTotalTokens ?? 0;

  const balanceReadFailed =
    onChainBalanceError && onChainTotalTokens === null;

  const purchaseAmount = toNumber(latestPurchase?.amount_ngn);
  const purchaseTokens = toNumber(latestPurchase?.token_amount);

  const purchasePrice = toNumber(
    latestPurchase?.token_price_ngn ||
      latestApplication?.token_price_ngn ||
      TOKEN_PRICE,
  );

  const tokenStatus =
    onChainTotalTokens !== null
      ? onChainTotalTokens > 0
        ? unlockedTokens > 0
          ? "UNLOCKED"
          : "LOCKED"
        : "NO TOKENS YET"
      : "BALANCE UNAVAILABLE";

  const walletAddress = primaryWallet?.address || "";

  async function copyWallet() {
    if (!walletAddress) return;

    try {
      await navigator.clipboard.writeText(walletAddress);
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
      <SiteHeader active="dashboard" />

      <div className="mx-auto max-w-[1500px] px-5 pb-6 pt-[120px] md:px-8 md:pb-9 md:pt-[120px]">
        {error && (
          <div className="mb-5 border border-red-200 bg-red-50 px-5 py-4 text-[9px] font-black tracking-[0.12em] text-red-700">
            {error}
          </div>
        )}

        {/* ========================================================
            HEADER
        ======================================================== */}

        <section className="mb-6 flex flex-col gap-5 border-b border-[#003B73]/10 pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-3 text-[8px] font-black tracking-[0.2em] text-[#003B73]">
              <span className="h-[3px] w-7 bg-[#F5E900]" />
              DNGT ACCOUNT
            </div>

            <h1 className="text-[clamp(2.7rem,6vw,5.4rem)] font-black leading-[0.9] tracking-[-0.07em] text-[#003B73]">
              HELLO,
              <br />
              {loading ? "..." : displayName.toUpperCase()}
              <span className="text-[#F5E900]">.</span>
            </h1>

            <p className="mt-4 max-w-lg text-xs leading-5 text-[#071A2F]/45">
              Your $DNGT, wallet and account activity — all in one place.
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/dashboard/airdrop"
              className="flex h-11 items-center justify-center gap-2 border border-[#003B73]/20 bg-white px-5 text-[8px] font-black tracking-[0.15em] text-[#003B73] transition hover:border-[#003B73] hover:bg-[#003B73] hover:text-white"
            >
              AIRDROP
              <ArrowUpRight size={13} />
            </Link>

            <Link
              href="/application"
              className="group flex h-11 items-center justify-center gap-2 bg-[#003B73] px-5 text-[8px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
            >
              GET MORE $DNGT
              <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </section>

        {/* ========================================================
            TOKEN OVERVIEW
        ======================================================== */}

        <section className="mb-5 overflow-hidden bg-[#003B73] text-white">
          <div className="grid lg:grid-cols-[1.25fr_0.75fr]">
            {/* BALANCE */}
            <div className="relative p-6 md:p-8">
              <div
                className="pointer-events-none absolute -right-5 -top-12 text-[170px] font-black leading-none text-white/[0.025]"
                aria-hidden="true"
              >
                $
              </div>

              <div className="relative">
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div>
                    <div className="text-[8px] font-black tracking-[0.2em] text-white/40">
                      YOUR $DNGT
                    </div>

                    <div className="mt-3 flex min-w-0 items-end gap-2">
                      <h2 className="text-[clamp(2.6rem,12vw,5.5rem)] font-black leading-none tracking-[-0.08em]">
                        {loading || onChainBalanceLoading ? "..." : balanceReadFailed ? "—" : formatNumber(totalTokens)}
                      </h2>

                      <span className="mb-1 shrink-0 text-[8px] font-black tracking-[0.12em] text-[#F5E900]">
                        $DNGT
                      </span>
                    </div>
                  </div>

                  <div className="inline-flex shrink-0 items-center gap-1.5 border border-[#F5E900]/30 bg-[#F5E900]/10 px-2 py-1.5 text-[6px] font-black tracking-[0.1em] sm:gap-2 sm:px-3 sm:py-2 sm:text-[7px] sm:tracking-[0.14em] text-[#F5E900]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F5E900]" />
                    {loading || onChainBalanceLoading ? "LOADING" : tokenStatus}
                  </div>
                </div>

                <div className="mt-9 grid grid-cols-3 border-t border-white/10">
                  <DarkStat
                    label="LATEST PURCHASE"
                    value={
                      purchaseAmount
                        ? formatNaira(purchaseAmount)
                        : "NO PURCHASE"
                    }
                  />

                  <DarkStat
                    label="PRIMARY PRICE"
                    value={formatNaira(purchasePrice || TOKEN_PRICE)}
                  />

                  <DarkStat
                    label="TRADING OPENS"
                    value={TRADING_DATE}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <span className="text-[7px] font-black uppercase tracking-[0.14em] text-white/25">
                    BALANCE SOURCE
                  </span>
                  <span className="text-[7px] font-black uppercase tracking-[0.14em] text-[#F5E900]/70">
                    BASE MAINNET · ON-CHAIN
                  </span>
                </div>
              </div>
            </div>

            {/* STATUS */}
            <div className="min-w-0 border-t border-white/10 bg-white/[0.025] p-5 md:p-8 lg:border-l lg:border-t-0">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-[8px] font-black tracking-[0.2em] text-white/40">
                      TOKEN STATUS
                    </div>

                    <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#F5E900] text-[#003B73]">
                      <LockKeyhole size={16} />
                    </div>
                  </div>

                  <h3 className="mt-5 text-[clamp(2rem,8vw,3.5rem)] font-black leading-[0.85] tracking-[-0.06em]">
                    {loading ? "..." : tokenStatus}
                    <span className="text-[#F5E900]">.</span>
                  </h3>

                  <p className="mt-5 max-w-md text-[10px] leading-5 text-white/50">
                    {onChainBalanceLoading || loading
                      ? "Reading your $DNGT balance directly from Base..."
                      : balanceReadFailed
                        ? "Your on-chain $DNGT balance could not be read right now. Please refresh and try again."
                        : totalTokens > 0
                          ? "Your $DNGT balance is read directly from the Base blockchain. Tokens remain non-transferable until October 13."
                          : "You don't have any $DNGT in this wallet yet. Start your purchase to receive tokens."}
                  </p>
                </div>

                <div className="mt-7 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <span className="text-[7px] font-black tracking-[0.16em] text-white/35">
                    TRADING OPENS
                  </span>

                  <span className="shrink-0 text-right text-[clamp(0.85rem,4vw,1rem)] font-black text-[#F5E900]">
                    {TRADING_DATE}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================
            TRANSACTIONS
        ======================================================== */}

        <section className="overflow-hidden border border-[#003B73]/10 bg-white">
          <div className="flex items-end justify-between gap-6 border-b border-[#003B73]/10 px-6 py-5 md:px-8">
            <div>
              <div className="text-[8px] font-black uppercase tracking-[0.2em] text-[#003B73]/40">
                Purchase history
              </div>
              <h2 className="mt-1.5 text-xl font-black uppercase tracking-[-0.04em] text-[#003B73]">
                Transactions
              </h2>
            </div>
            <div className="hidden text-right sm:block">
              <div className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/30">
                {purchases.length} RECENT
              </div>
              <div className="mt-1 text-[9px] font-bold text-[#071A2F]/40">
                Select a transaction for details
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[210px] items-center justify-center px-6 py-12">
              <div className="text-[9px] font-black uppercase tracking-[0.16em] text-[#003B73]/30">
                Loading transactions...
              </div>
            </div>
          ) : purchases.length ? (
            <div className="divide-y divide-[#003B73]/10">
              {purchases.map((purchase) => (
                <TransactionRow
                  key={purchase.id}
                  purchase={purchase}
                  onClick={() => setSelectedTransaction(purchase)}
                />
              ))}
            </div>
          ) : (
            <div className="flex min-h-[210px] flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center border border-[#003B73]/10 bg-[#F4F4F0] text-[#003B73]/40">
                <Check size={16} />
              </div>
              <div className="mt-4 text-[9px] font-black uppercase tracking-[0.16em] text-[#003B73]">
                No transactions yet
              </div>
              <p className="mt-2 max-w-sm text-[10px] leading-5 text-[#071A2F]/40">
                Your completed and pending $DNGT purchases will appear here.
              </p>
              <Link
                href="/application"
                className="mt-5 flex h-10 items-center gap-2 bg-[#003B73] px-5 text-[8px] font-black tracking-[0.14em] text-white transition hover:bg-[#0057A8]"
              >
                BUY $DNGT
                <ArrowRight size={12} />
              </Link>
            </div>
          )}
        </section>

        {/* ========================================================
            WALLET
        ======================================================== */}

        {primaryWallet && (
          <section className="mt-5 border border-[#003B73]/10 bg-white px-6 py-5 md:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-[8px] font-black uppercase tracking-[0.2em] text-[#003B73]/35">
                  Connected wallet
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center bg-[#F4F4F0] text-[#003B73]">
                    <WalletIcon />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] font-bold text-[#003B73]">
                      {shortenAddress(primaryWallet.address)}
                    </div>
                    <div className="mt-1 text-[8px] font-black uppercase tracking-[0.12em] text-[#071A2F]/30">
                      {primaryWallet.network} · PRIMARY · DNGT BALANCE ON-CHAIN
                    </div>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={copyWallet}
                className="flex h-10 items-center justify-center gap-2 border border-[#003B73]/15 px-4 text-[8px] font-black tracking-[0.14em] text-[#003B73] transition hover:border-[#003B73] hover:bg-[#003B73] hover:text-white"
              >
                <Copy size={12} />
                {copied ? "COPIED" : "COPY ADDRESS"}
              </button>
            </div>
          </section>
        )}

        {/* ========================================================
            DISCLAIMER
        ======================================================== */}

        <section className="mt-5 border border-[#003B73]/10 bg-white px-6 py-5 md:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <ShieldCheck
                size={15}
                className="mt-0.5 shrink-0 text-[#003B73]/30"
              />

              <p className="max-w-3xl text-[8px] leading-5 text-[#071A2F]/35">
                $DNGT is an independent meme token inspired by the Dangote
                Refinery IPO and Nigerian internet culture. It is not issued
                by, sponsored by, endorsed by or affiliated with Dangote
                Industries.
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

      {selectedTransaction && (
        <TransactionModal
          purchase={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}

      {/* ==========================================================
          FOOTER
      ========================================================== */}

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
    <div className="border-r border-white/10 py-4 px-3 first:pl-0 last:border-r-0 last:pr-0 sm:px-4">
      <div className="text-[7px] font-black tracking-[0.14em] text-white/30">
        {label}
      </div>

      <div className="mt-2 truncate text-[11px] font-black text-white sm:text-sm">
        {value}
      </div>
    </div>
  );
}


function WalletIcon() {
  return <ShieldCheck size={15} />;
}

function TransactionRow({
  purchase,
  onClick,
}: {
  purchase: Purchase;
  onClick: () => void;
}) {
  const tone = settlementTone(purchase.dngt_settlement_status);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-4 px-6 py-5 text-left transition hover:bg-[#F4F4F0] md:px-8"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#F4F4F0] text-[#003B73] group-hover:bg-white">
        {tone === "confirmed" ? (
          <Check size={15} />
        ) : tone === "failed" ? (
          <X size={15} />
        ) : (
          <LockKeyhole size={15} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-[9px] font-black tracking-[0.12em] text-[#003B73]">
            {purchase.purchase_reference}
          </span>
          <span
            className={`border px-2 py-1 text-[6px] font-black uppercase tracking-[0.12em] ${
              tone === "confirmed"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : tone === "failed"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-amber-200 bg-amber-50 text-amber-700"
            }`}
          >
            {settlementLabel(purchase.dngt_settlement_status)}
          </span>
        </div>
        <div className="mt-1 text-[8px] text-[#071A2F]/35">
          {formatDate(purchase.created_at)} ·{" "}
          {purchase.payment_method || "USDC"} payment
        </div>
      </div>

      <div className="shrink-0 text-right">
        <div className="text-[10px] font-black text-[#003B73]">
          +{formatNumber(purchase.token_amount)} DNGT
        </div>
        <div className="mt-1 text-[8px] text-[#071A2F]/35">
          {formatNaira(purchase.amount_ngn)}
        </div>
      </div>

      <ChevronRight
        size={15}
        className="shrink-0 text-[#003B73]/25 transition-transform group-hover:translate-x-0.5"
      />
    </button>
  );
}

function TransactionModal({
  purchase,
  onClose,
}: {
  purchase: Purchase;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const settlementConfirmed = purchase.dngt_settlement_status === "CONFIRMED";
  const paymentConfirmed = purchase.payment_status === "CONFIRMED";
  const tokenLocked = purchase.token_status === "LOCKED";

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  async function copyValue(label: string, value: string | null) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1400);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#001B35]/60 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-[650px] overflow-y-auto bg-white shadow-2xl sm:max-h-[88vh]">
        <div className="sticky top-0 z-10 border-b border-[#003B73]/10 bg-white px-6 py-5 md:px-8">
          <div className="flex items-start justify-between gap-5">
            <div>
              <div className="text-[7px] font-black uppercase tracking-[0.2em] text-[#003B73]/35">
                Transaction details
              </div>
              <h2
                id="transaction-modal-title"
                className="mt-2 break-all text-lg font-black tracking-[-0.04em] text-[#003B73]"
              >
                {purchase.purchase_reference}
              </h2>
              <div className="mt-1 text-[8px] text-[#071A2F]/35">
                {formatDateTime(purchase.created_at)}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close transaction"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#003B73]/10 text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="px-6 py-6 md:px-8 md:py-8">
          <div className="grid grid-cols-2 gap-px border border-[#003B73]/10 bg-[#003B73]/10 sm:grid-cols-3">
            <ModalStat
              label="DNGT RECEIVED"
              value={`+${formatNumber(purchase.token_amount)}`}
              suffix="DNGT"
            />
            <ModalStat
              label="PURCHASE VALUE"
              value={formatNaira(purchase.amount_ngn)}
            />
            <ModalStat
              label="TOKEN PRICE"
              value={formatNaira(purchase.token_price_ngn || TOKEN_PRICE)}
            />
          </div>

          <div className="mt-7">
            <ModalHeading>Transaction status</ModalHeading>
            <div className="mt-4 border border-[#003B73]/10">
              <StatusStep
                completed={paymentConfirmed}
                title="Payment confirmed"
                detail={
                  paymentConfirmed
                    ? "Your USDC payment was verified."
                    : `Payment ${purchase.payment_status.toLowerCase()}.`
                }
              />
              <StatusStep
                completed={settlementConfirmed}
                pending={
                  !settlementConfirmed &&
                  purchase.dngt_settlement_status !== "FAILED"
                }
                failed={purchase.dngt_settlement_status === "FAILED"}
                title={
                  settlementConfirmed
                    ? "DNGT settled"
                    : purchase.dngt_settlement_status === "FAILED"
                      ? "DNGT settlement failed"
                      : "DNGT settlement"
                }
                detail={
                  settlementConfirmed
                    ? `Settlement confirmed after ${purchase.dngt_settlement_attempts} attempt${purchase.dngt_settlement_attempts === 1 ? "" : "s"}.`
                    : purchase.dngt_settlement_status === "FAILED"
                      ? "The settlement requires attention."
                      : "Your token settlement is being processed."
                }
              />
              <StatusStep
                completed={tokenLocked || settlementConfirmed}
                title={tokenLocked || settlementConfirmed ? "Tokens locked" : "Token status"}
                detail={
                  tokenLocked || settlementConfirmed
                    ? "DNGT remains non-transferable until October 13."
                    : purchase.token_status
                }
                last
              />
            </div>
          </div>

          <div className="mt-7">
            <ModalHeading>Purchase</ModalHeading>
            <div className="mt-4 border border-[#003B73]/10">
              <DetailRow label="Reference" value={purchase.purchase_reference} mono />
              <DetailRow label="Payment method" value={purchase.payment_method || "USDC"} />
              <DetailRow label="Amount" value={formatNaira(purchase.amount_ngn)} />
              <DetailRow label="Tokens" value={`${formatNumber(purchase.token_amount)} DNGT`} />
              <DetailRow label="Price per DNGT" value={formatNaira(purchase.token_price_ngn || TOKEN_PRICE)} />
            </div>
          </div>

          <div className="mt-7">
            <ModalHeading>Wallet</ModalHeading>
            <div className="mt-4 border border-[#003B73]/10">
              <DetailRow
                label="Wallet address"
                value={shortenAddress(purchase.wallet_address)}
                mono
                copyValue={purchase.wallet_address}
                copyLabel="wallet"
                copied={copied === "wallet"}
                onCopy={copyValue}
              />
              <DetailRow
                label="Network"
                value={process.env.NEXT_PUBLIC_DNGT_CHAIN === "base-mainnet" ? "Base" : "Base Sepolia"}
              />
            </div>
          </div>

          <div className="mt-7">
            <ModalHeading>Settlement</ModalHeading>
            <div className="mt-4 border border-[#003B73]/10">
              <DetailRow label="Status" value={settlementLabel(purchase.dngt_settlement_status)} />
              <DetailRow label="Attempts" value={String(purchase.dngt_settlement_attempts ?? 0)} />
              <DetailRow label="Settled" value={formatDateTime(purchase.dngt_settled_at)} />
              <DetailRow
                label="Settlement transaction"
                value={shortenAddress(purchase.dngt_settlement_tx_hash)}
                mono
                copyValue={purchase.dngt_settlement_tx_hash}
                copyLabel="settlement"
                copied={copied === "settlement"}
                onCopy={copyValue}
                action={
                  purchase.dngt_settlement_tx_hash ? (
                    <a
                      href={explorerUrl(purchase.dngt_settlement_tx_hash)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex h-7 items-center gap-1 border border-[#003B73]/10 px-2 text-[7px] font-black tracking-[0.1em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                    >
                      VIEW <ExternalLink size={10} />
                    </a>
                  ) : undefined
                }
              />
            </div>
          </div>

          <div className="mt-7 border border-[#003B73]/10 bg-[#F4F4F0] p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#003B73] text-[#F5E900]">
                <LockKeyhole size={14} />
              </div>
              <div>
                <div className="text-[8px] font-black uppercase tracking-[0.14em] text-[#003B73]">
                  Token lock
                </div>
                <p className="mt-1.5 text-[9px] leading-5 text-[#071A2F]/45">
                  Your DNGT from this transaction is locked until{" "}
                  <span className="font-black text-[#003B73]">October 13, 2026</span>.
                  Transfers will become available when the lock period ends.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-6 flex h-11 w-full items-center justify-center bg-[#003B73] text-[8px] font-black tracking-[0.16em] text-white transition hover:bg-[#0057A8]"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalHeading({ children }: { children: string }) {
  return (
    <div className="text-[8px] font-black uppercase tracking-[0.18em] text-[#003B73]/40">
      {children}
    </div>
  );
}

function ModalStat({
  label,
  value,
  suffix,
}: {
  label: string;
  value: string;
  suffix?: string;
}) {
  return (
    <div className="bg-white px-4 py-4">
      <div className="text-[6px] font-black tracking-[0.14em] text-[#003B73]/35">
        {label}
      </div>
      <div className="mt-2 text-[12px] font-black tracking-[-0.02em] text-[#003B73]">
        {value}
        {suffix && (
          <span className="ml-1 text-[7px] tracking-[0.12em] text-[#003B73]/40">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
  copyValue,
  copyLabel,
  copied = false,
  onCopy,
  action,
}: {
  label: string;
  value: string;
  mono?: boolean;
  copyValue?: string | null;
  copyLabel?: string;
  copied?: boolean;
  onCopy?: (label: string, value: string | null) => void;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-[54px] items-center justify-between gap-5 border-b border-[#003B73]/10 px-4 last:border-b-0 md:px-5">
      <div className="shrink-0 text-[7px] font-black uppercase tracking-[0.13em] text-[#003B73]/35">
        {label}
      </div>
      <div className="flex min-w-0 items-center justify-end gap-2">
        <div className={`truncate text-right text-[9px] font-bold text-[#003B73] ${mono ? "font-mono" : ""}`}>
          {value}
        </div>
        {copyValue && onCopy && copyLabel && (
          <button
            type="button"
            onClick={() => onCopy(copyLabel, copyValue)}
            className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#003B73]/10 text-[#003B73]/50 transition hover:border-[#003B73] hover:bg-[#003B73] hover:text-white"
            aria-label={`Copy ${label}`}
          >
            {copied ? <CircleCheck size={11} /> : <Copy size={11} />}
          </button>
        )}
        {action}
      </div>
    </div>
  );
}

function StatusStep({
  completed = false,
  pending = false,
  failed = false,
  title,
  detail,
  last = false,
}: {
  completed?: boolean;
  pending?: boolean;
  failed?: boolean;
  title: string;
  detail: string;
  last?: boolean;
}) {
  return (
    <div className={`flex gap-4 px-5 py-4 ${last ? "" : "border-b border-[#003B73]/10"}`}>
      <div className="relative flex w-5 shrink-0 justify-center">
        <div
          className={`z-[1] flex h-5 w-5 items-center justify-center border ${
            failed
              ? "border-red-200 bg-red-50 text-red-600"
              : completed
                ? "border-[#003B73] bg-[#003B73] text-[#F5E900]"
                : pending
                  ? "border-amber-200 bg-amber-50 text-amber-600"
                  : "border-[#003B73]/15 bg-white text-[#003B73]/20"
          }`}
        >
          {failed ? (
            <X size={10} />
          ) : completed ? (
            <Check size={10} />
          ) : (
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
          )}
        </div>
      </div>
      <div className="min-w-0">
        <div className="text-[8px] font-black uppercase tracking-[0.12em] text-[#003B73]">
          {title}
        </div>
        <div className="mt-1 text-[9px] leading-4 text-[#071A2F]/40">
          {detail}
        </div>
      </div>
    </div>
  );
}
