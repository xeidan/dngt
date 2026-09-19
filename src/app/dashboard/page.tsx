"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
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
   BACKEND DATA
================================================================ */

type Profile = {
  id: string;
  full_name: string;
  email: string | null;
  referral_code: string;
};

type TokenBalance = {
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

type WalletRecord = {
  id: string;
  address: string;
  network: string;
  is_primary: boolean;
};

const supabase = createClient();

/* ================================================================
   HELPERS
================================================================ */

const formatNaira = (value: number | string) =>
  `₦${Number(value).toLocaleString("en-NG")}`;

const formatNumber = (value: number | string) =>
  Number(value).toLocaleString("en-NG");

const shortenAddress = (address: string) =>
  `${address.slice(0, 6)}...${address.slice(-4)}`;


/* ================================================================
   PAGE
================================================================ */

export default function DashboardPage() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tokenBalance, setTokenBalance] = useState<TokenBalance | null>(null);
  const [application, setApplication] = useState<Application | null>(null);
  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [wallet, setWallet] = useState<WalletRecord | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      setLoading(true);
      setError(null);

      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError || !authData.user) {
        if (mounted) {
          setError("YOUR SESSION COULD NOT BE LOADED.");
          setLoading(false);
        }
        return;
      }

      const id = authData.user.id;
      const [profileResult, balanceResult, applicationResult, purchaseResult, walletResult] =
        await Promise.all([
          supabase.from("profiles").select("id, full_name, email, referral_code").eq("id", id).maybeSingle(),
          supabase.from("token_balances").select("total_tokens, locked_tokens, unlocked_tokens").eq("user_id", id).maybeSingle(),
          supabase.from("applications").select("id, application_number, amount_ngn, token_price_ngn, token_amount, status, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
          supabase.from("purchases").select("id, purchase_reference, amount_ngn, token_price_ngn, token_amount, payment_method, payment_status, token_status, transaction_reference, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
          supabase.from("wallets").select("id, address, network, is_primary").eq("user_id", id).order("is_primary", { ascending: false }).order("created_at", { ascending: false }).limit(1).maybeSingle(),
        ]);

      const firstError = [
        profileResult.error,
        balanceResult.error,
        applicationResult.error,
        purchaseResult.error,
        walletResult.error,
      ].find(Boolean);

      if (!mounted) return;

      if (firstError) {
        setError("WE COULD NOT LOAD ALL ACCOUNT DATA. PLEASE REFRESH.");
      }

      setProfile(profileResult.data as Profile | null);
      setTokenBalance(balanceResult.data as TokenBalance | null);
      setApplication(applicationResult.data as Application | null);
      setPurchase(purchaseResult.data as Purchase | null);
      setWallet(walletResult.data as WalletRecord | null);
      setLoading(false);
    }

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, []);

  const displayName = useMemo(() => {
    const name = profile?.full_name?.trim();
    return name || "DNGT USER";
  }, [profile]);

  const initials = useMemo(() => {
    const parts = displayName.split(/\s+/).filter(Boolean);
    return (parts.slice(0, 2).map((part) => part[0]).join("") || "D").toUpperCase();
  }, [displayName]);

  const totalTokens = Number(tokenBalance?.total_tokens ?? purchase?.token_amount ?? 0);
  const lockedTokens = Number(tokenBalance?.locked_tokens ?? (purchase?.token_status === "LOCKED" ? purchase?.token_amount ?? 0 : 0));
  const purchaseAmount = Number(purchase?.amount_ngn ?? application?.amount_ngn ?? 0);
  const tokenStatus = tokenBalance
    ? lockedTokens > 0 && Number(tokenBalance.unlocked_tokens) === 0
      ? "LOCKED"
      : Number(tokenBalance.unlocked_tokens) > 0
        ? "TOKENS ISSUED"
        : "NO TOKENS YET"
    : purchase?.token_status === "LOCKED"
      ? "LOCKED"
      : purchase?.token_status === "UNLOCKED"
        ? "TOKENS ISSUED"
        : "NO TOKENS YET";

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  async function copyWallet() {
    if (!wallet?.address) return;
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
                  {initials}
                </span>

                <span className="text-left">

                  <span className="block text-[8px] font-black tracking-[0.12em] text-[#003B73]">
                    {displayName.toUpperCase()}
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
                    onClick={handleLogout}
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

        {error && (
          <div className="mb-5 border border-red-200 bg-red-50 px-5 py-4 text-[8px] font-black tracking-[0.14em] text-red-700">
            {error}
          </div>
        )}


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

              {displayName.toUpperCase()}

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
              href="/dashboard/airdrop"
              className="flex h-12 items-center justify-center gap-3 border border-[#003B73] px-6 text-[9px] font-black tracking-[0.16em] text-[#003B73] transition hover:bg-white"
            >
              AIRDROP
              <ArrowUpRight size={14} />
            </Link>

            <Link
              href="/application"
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
        {loading && <div className="mt-2 text-[7px] font-black tracking-[0.14em] text-white/30">LOADING ACCOUNT DATA…</div>}

        <div className="mt-3 flex items-end gap-3">

          <h2 className="text-[clamp(3rem,6vw,5rem)] font-black leading-none tracking-[-0.07em]">
            {formatNumber(totalTokens)}
          </h2>

          <span className="mb-1 text-[9px] font-black tracking-[0.16em] text-[#F5E900]">
            $DNGT
          </span>

        </div>

      </div>

      {/* STATUS */}
      <div className="inline-flex w-fit items-center gap-2 border border-[#F5E900]/30 bg-[#F5E900]/10 px-3 py-2 text-[7px] font-black tracking-[0.14em] text-[#F5E900]">

        <span className="h-1.5 w-1.5 rounded-full bg-[#F5E900]" />

        {tokenStatus}

      </div>

    </div>


    {/* STATS */}
    <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">

      <DarkStat
        label="PURCHASE"
        value={formatNaira(purchaseAmount)}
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
            {tokenStatus}<span className="text-[#F5E900]">.</span>
          </h3>

        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F5E900] text-[#003B73]">
          <LockKeyhole size={19} />
        </div>

      </div>


      <p className="mt-5 max-w-lg text-xs leading-6 text-white/55">
        {totalTokens > 0
          ? `Your $DNGT balance is ${formatNumber(totalTokens)} tokens. ${lockedTokens > 0 ? "Tokens remain non-transferable until October 13." : "Your tokens are currently transferable."}`
          : "You do not have any $DNGT recorded in your account yet."}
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

                {application && !purchase && (
                  <ActivityRow
                    icon={<FileText size={14} />}
                    title="APPLICATION"
                    detail={`${application.status} • ${application.application_number}`}
                    value={formatNaira(application.amount_ngn)}
                  />
                )}

                {purchase && (
                  <ActivityRow
                    icon={<Check size={14} />}
                    title="$DNGT PURCHASE"
                    detail={`${purchase.payment_status} • ${purchase.purchase_reference}`}
                    value={`+${formatNumber(purchase.token_amount)} $DNGT`}
                  />
                )}

                <ActivityRow
                  icon={<Wallet size={14} />}
                  title="WALLET CONNECTED"
                  detail={wallet ? `${wallet.network} network` : "No wallet connected"}
                  value={wallet ? shortenAddress(wallet.address) : "NOT CONNECTED"}
                />

                <ActivityRow
                  icon={<LockKeyhole size={14} />}
                  title="TOKENS LOCKED"
                  detail={lockedTokens > 0 ? "Transferability opens October 13" : "No locked tokens"}
                  value={lockedTokens > 0 ? "LOCKED" : "—"}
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
                    {wallet ? shortenAddress(wallet.address) : "NO WALLET CONNECTED"}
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
                    value={wallet?.network ?? "—"}
                  />

                  <DarkMiniCard
                    label="ASSET"
                    value="$DNGT"
                  />

                </div>


                <div className="mt-5 flex items-center gap-2 text-[8px] text-white/35">

                  <span className="h-1.5 w-1.5 rounded-full bg-[#F5E900]" />

                  {wallet ? "Wallet connected" : "No wallet connected"}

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