 "use client";

import SiteHeader from "@/components/site/site-header";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  LockKeyhole,
  ShieldCheck,
  Wallet,
  Clock3,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

/* ================================================================
   TYPES
================================================================ */

type Profile = {
  id: string;
  full_name: string | null;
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
    maximumFractionDigits: 6,
  });
}

function shortenAddress(address: string) {
  if (!address) return "";
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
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
          .select("id, full_name, email, referral_code")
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
            "id, purchase_reference, amount_ngn, token_price_ngn, token_amount, payment_method, payment_status, token_status, transaction_reference, created_at",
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

  const displayName = profile?.full_name?.trim() || "DNGT USER";

  const totalTokens = toNumber(balance?.total_tokens);
  const lockedTokens = toNumber(balance?.locked_tokens);
  const unlockedTokens = toNumber(balance?.unlocked_tokens);

  const latestPurchase = purchases[0] ?? null;
  const latestApplication = applications[0] ?? null;
  const primaryWallet = wallets[0] ?? null;

  const purchaseAmount = toNumber(latestPurchase?.amount_ngn);
  const purchaseTokens = toNumber(latestPurchase?.token_amount);

  const purchasePrice = toNumber(
    latestPurchase?.token_price_ngn ||
      latestApplication?.token_price_ngn ||
      TOKEN_PRICE,
  );

  const tokenStatus =
    unlockedTokens > 0
      ? "UNLOCKED"
      : lockedTokens > 0
        ? "LOCKED"
        : "NO TOKENS YET";

  const walletAddress = primaryWallet?.address || "";

  const activity = [
  ...purchases.map((purchase) => ({
    key: `purchase-${purchase.id}`,
    icon: <Check size={14} />,
    title: "$DNGT PURCHASE",
    detail: `${purchase.payment_status === "CONFIRMED" ? "Payment confirmed" : `Payment ${purchase.payment_status.toLowerCase()}`} · ${new Date(
      purchase.created_at,
    ).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })}`,
    value: `+${formatNumber(purchase.token_amount)} $DNGT`,
  })),

  ...(primaryWallet
    ? [
        {
          key: `wallet-${primaryWallet.id}`,
          icon: <Wallet size={14} />,
          title: "WALLET CONNECTED",
          detail: `${primaryWallet.network} network · ${new Date(
            primaryWallet.created_at,
          ).toLocaleDateString("en-NG", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}`,
          value: shortenAddress(primaryWallet.address),
        },
      ]
    : []),

  ...(balance && lockedTokens > 0
    ? [
        {
          key: "locked",
          icon: <LockKeyhole size={14} />,
          title: "TOKENS LOCKED",
          detail: "Transferability opens October 13",
          value: "LOCKED",
        },
      ]
    : []),
];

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
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <div className="text-[8px] font-black tracking-[0.2em] text-white/40">
                      YOUR $DNGT
                    </div>

                    <div className="mt-3 flex items-end gap-3">
                      <h2 className="text-[clamp(3.2rem,7vw,5.5rem)] font-black leading-none tracking-[-0.08em]">
                        {loading ? "..." : formatNumber(totalTokens)}
                      </h2>

                      <span className="mb-1 text-[9px] font-black tracking-[0.16em] text-[#F5E900]">
                        $DNGT
                      </span>
                    </div>
                  </div>

                  <div className="inline-flex shrink-0 items-center gap-2 border border-[#F5E900]/30 bg-[#F5E900]/10 px-3 py-2 text-[7px] font-black tracking-[0.14em] text-[#F5E900]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F5E900]" />
                    {loading ? "LOADING" : tokenStatus}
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
              </div>
            </div>

            {/* STATUS */}
            <div className="border-t border-white/10 bg-white/[0.025] p-6 md:p-8 lg:border-l lg:border-t-0">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="text-[8px] font-black tracking-[0.2em] text-white/40">
                      TOKEN STATUS
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center bg-[#F5E900] text-[#003B73]">
                      <LockKeyhole size={16} />
                    </div>
                  </div>

                  <h3 className="mt-5 text-[clamp(2.2rem,4vw,3.5rem)] font-black leading-[0.85] tracking-[-0.06em]">
                    {loading ? "..." : tokenStatus}
                    <span className="text-[#F5E900]">.</span>
                  </h3>

                  <p className="mt-5 max-w-md text-[10px] leading-5 text-white/50">
                    {totalTokens > 0
                      ? "Your $DNGT balance is recorded in your account. Tokens remain non-transferable until October 13."
                      : "You don't have any $DNGT in your account yet. Start your purchase to receive tokens."}
                  </p>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-[7px] font-black tracking-[0.16em] text-white/35">
                    TRADING OPENS
                  </span>

                  <span className="text-sm font-black text-[#F5E900]">
                    {TRADING_DATE}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================
            ACTIVITY
        ======================================================== */}

<section className="overflow-hidden border border-[#003B73]/10 bg-white">
  <div className="flex items-center justify-between gap-6 border-b border-[#003B73]/10 px-6 py-5 md:px-8">
    <div>
      <div className="text-[8px] font-black uppercase tracking-[0.2em] text-[#003B73]/40">
        Account activity
      </div>

      <h2 className="mt-1.5 text-xl font-black uppercase tracking-[-0.04em] text-[#003B73]">
        Recent activity
      </h2>
    </div>

    <Link
      href="/dashboard/activity"
      className="shrink-0 text-[8px] font-black uppercase tracking-[0.16em] text-[#003B73] transition-opacity hover:opacity-60"
    >
      View all
    </Link>
  </div>

  <div className="max-h-[520px] overflow-y-auto divide-y divide-[#003B73]/10">
    {loading ? (
      <div className="flex min-h-[180px] items-center justify-center px-6 py-10 md:px-8">
        <div className="text-[9px] font-black uppercase tracking-[0.16em] text-[#003B73]/30">
          Loading activity...
        </div>
      </div>
    ) : activity.length ? (
      activity.map((item) => (
        <ActivityRow
          key={item.key}
          icon={item.icon}
          title={item.title}
          detail={item.detail}
          value={item.value}
        />
      ))
    ) : (
      <div className="flex min-h-[180px] flex-col items-center justify-center px-6 py-12 text-center md:px-8">
        <div className="flex h-10 w-10 items-center justify-center border border-[#003B73]/10 bg-[#F4F4F0] text-[#003B73]/40">
          <Clock3 size={15} />
        </div>

        <div className="mt-4 text-[9px] font-black uppercase tracking-[0.16em] text-[#003B73]">
          No activity yet
        </div>

        <p className="mt-2 max-w-xs text-[10px] leading-5 text-[#071A2F]/40">
          Your purchases, wallet connections and token activity will appear
          here.
        </p>
      </div>
    )}
  </div>
</section>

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
    <div className="flex items-center justify-between gap-4 px-6 py-4 md:px-8 md:py-5">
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
