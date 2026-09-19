"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  ExternalLink,
  LockKeyhole,
  Menu,
  ShieldCheck,
  Wallet,
  X,
  Zap,
} from "lucide-react";

/* ============================================================
   CONFIG
============================================================ */

const TOKEN_PRICE_NGN = 5.25;
const MAX_APPLICATION_NGN = 10_000_000;

const BASE_CHAIN_ID = "0x2105";
const BASE_CHAIN_NAME = "Base";

const USDC_DECIMALS = 6;

const USDC_RECEIVING_ADDRESS =
  process.env.NEXT_PUBLIC_USDC_RECEIVING_ADDRESS || "";

const USDC_NGN_RATE = Number(
  process.env.NEXT_PUBLIC_USDC_NGN_RATE || 0
);

const BASE_USDC_ADDRESS =
  process.env.NEXT_PUBLIC_BASE_USDC_ADDRESS || "";

/* ============================================================
   TYPES
============================================================ */

type Step = 1 | 2 | 3 | 4 | 5;

type PaymentMethod = "crypto" | "bank" | "card";

type ApplicationForm = {
  fullName: string;
  email: string;
  password: string;
  requestedAmount: string;
};

type WalletState = {
  address: string;
  chainId: string;
};

type PaymentState = {
  txHash: string;
  status:
    | "idle"
    | "preparing"
    | "pending"
    | "detected"
    | "confirmed"
    | "failed";
};

type EthereumProvider = {
  request: (args: {
    method: string;
    params?: unknown[];
  }) => Promise<unknown>;

  on?: (
    event: string,
    handler: (...args: unknown[]) => void
  ) => void;

  removeListener?: (
    event: string,
    handler: (...args: unknown[]) => void
  ) => void;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

/* ============================================================
   HELPERS
============================================================ */

function formatNaira(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-NG").format(value);
}

function shortenAddress(address: string) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function parseHexChainId(value: unknown) {
  if (typeof value !== "string") return "";
  return value.toLowerCase();
}

function isValidEthereumAddress(address: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/* ============================================================
   UI COMPONENTS
============================================================ */

function StepIndicator({
  number,
  label,
  active,
  complete,
}: {
  number: number;
  label: string;
  active: boolean;
  complete: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center border-2 text-[10px] font-black transition ${
          complete
            ? "border-[#003B73] bg-[#003B73] text-white"
            : active
              ? "border-[#003B73] bg-[#F5E900] text-[#003B73]"
              : "border-[#003B73]/10 bg-white text-[#003B73]/25"
        }`}
      >
        {complete ? <Check size={14} strokeWidth={3} /> : number}
      </div>

      <span
        className={`hidden text-[8px] font-black tracking-[0.15em] sm:block ${
          active || complete
            ? "text-[#003B73]"
            : "text-[#003B73]/25"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

function InputField({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
        {label}
      </span>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="h-14 w-full border-2 border-[#003B73]/10 bg-[#F4F4F0] px-4 text-sm font-bold text-[#003B73] outline-none transition placeholder:text-[#003B73]/20 focus:border-[#003B73] focus:bg-white"
      />
    </label>
  );
}

function SummaryRow({
  label,
  value,
  highlight = false,
  dark = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  dark?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-5 border-b py-4 last:border-0 ${
        dark
          ? "border-white/10"
          : "border-[#003B73]/10"
      }`}
    >
      <span
        className={`text-[8px] font-black tracking-[0.15em] ${
          dark ? "text-white/40" : "text-[#003B73]/40"
        }`}
      >
        {label}
      </span>

      <span
        className={`text-right text-sm font-black ${
          highlight
            ? "text-[#F5E900]"
            : dark
              ? "text-white"
              : "text-[#003B73]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function ApplicationPage() {
  const [step, setStep] = useState<Step>(1);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [form, setForm] = useState<ApplicationForm>({
    fullName: "",
    email: "",
    password: "",
    requestedAmount: "",
  });

  const [wallet, setWallet] = useState<WalletState>({
    address: "",
    chainId: "",
  });

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("crypto");

  const [payment, setPayment] = useState<PaymentState>({
    txHash: "",
    status: "idle",
  });

  const [applicationId, setApplicationId] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const requestedNgn = Number(form.requestedAmount || 0);

  const requestedTokens = useMemo(() => {
    if (!requestedNgn || requestedNgn <= 0) return 0;

    return Math.floor(requestedNgn / TOKEN_PRICE_NGN);
  }, [requestedNgn]);

  const estimatedUsdc = useMemo(() => {
    if (
      !requestedNgn ||
      requestedNgn <= 0 ||
      !USDC_NGN_RATE ||
      USDC_NGN_RATE <= 0
    ) {
      return 0;
    }

    return requestedNgn / USDC_NGN_RATE;
  }, [requestedNgn]);

  const limitExceeded =
    requestedNgn > MAX_APPLICATION_NGN;

  /* ============================================================
     WALLET
  ============================================================ */

  async function connectWallet() {
    setError("");
    setLoading(true);

    /*
      DEMO CONNECTION.
      Replace with real wallet provider flow before launch.
    */

    setTimeout(() => {
      setWallet({
        address:
          "0x1111111111111111111111111111111111111111",
        chainId: BASE_CHAIN_ID,
      });

      setLoading(false);
    }, 700);
  }

  /* ============================================================
     COPY
  ============================================================ */

  async function copyAddress() {
    if (!USDC_RECEIVING_ADDRESS) return;

    await navigator.clipboard.writeText(
      USDC_RECEIVING_ADDRESS
    );

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 1800);
  }

  /* ============================================================
     VALIDATION
  ============================================================ */

  function validateAccount() {
    setError("");

    if (!form.fullName.trim()) {
      setError("Enter your full name.");
      return false;
    }

    if (!form.email.trim()) {
      setError("Enter your email address.");
      return false;
    }

    if (!form.password || form.password.length < 8) {
      setError(
        "Your password must contain at least 8 characters."
      );
      return false;
    }

    return true;
  }

  function validateApplication() {
    setError("");

    if (!requestedNgn || requestedNgn <= 0) {
      setError("Enter how much you want to buy.");
      return false;
    }

    if (requestedNgn < TOKEN_PRICE_NGN) {
      setError(
        `The minimum amount is ${formatNaira(
          TOKEN_PRICE_NGN
        )}.`
      );
      return false;
    }

    if (limitExceeded) {
      setError(
        "The maximum purchase is ₦10,000,000 per wallet."
      );
      return false;
    }

    return true;
  }

  function validateWallet() {
    setError("");

    if (!wallet.address) {
      setError("Connect your wallet to continue.");
      return false;
    }

    if (wallet.chainId !== BASE_CHAIN_ID) {
      setError("Please switch your wallet to Base.");
      return false;
    }

    return true;
  }

  /* ============================================================
     APPLICATION
  ============================================================ */

  async function createApplication() {
    setError("");
    setLoading(true);

    /*
      DEMO MODE.
      Connect this to your backend before launch.
    */

    setTimeout(() => {
      setApplicationId(
        `DNGT-${Date.now().toString().slice(-8)}`
      );

      setLoading(false);
    }, 600);
  }

  /* ============================================================
     PAYMENT
  ============================================================ */

  async function payWithUsdc() {
    setError("");
    setLoading(true);

    /*
      DEMO MODE ONLY.
      No real crypto is sent here.
    */

    setPayment({
      txHash: "",
      status: "pending",
    });

    setTimeout(() => {
      setPayment({
        txHash: "",
        status: "confirmed",
      });

      setLoading(false);
      setStep(5);
    }, 1200);
  }

  /* ============================================================
     NAVIGATION
  ============================================================ */

  async function handleNext() {
    setError("");

    if (step === 1) {
      if (!validateAccount()) return;

      setStep(2);
      return;
    }

    if (step === 2) {
      if (!validateApplication()) return;

      setStep(3);
      return;
    }

    if (step === 3) {
      if (!validateWallet()) return;

      try {
        await createApplication();
        setStep(4);
      } catch {
        return;
      }

      return;
    }

    if (step === 4) {
      if (paymentMethod === "crypto") {
        await payWithUsdc();
      }

      return;
    }
  }

  function handleBack() {
    setError("");

    if (step === 1) {
      window.location.href = "/";
      return;
    }

    setStep(
      (current) =>
        Math.max(1, current - 1) as Step
    );
  }

  /* ============================================================
     WALLET EVENTS
  ============================================================ */

  useEffect(() => {
    if (!window.ethereum?.on) return;

    const handleAccountsChanged = (
      accounts: unknown
    ) => {
      const list = accounts as string[];

      if (!list?.[0]) {
        setWallet({
          address: "",
          chainId: "",
        });

        return;
      }

      setWallet((current) => ({
        ...current,
        address: list[0],
      }));
    };

    const handleChainChanged = (
      chainId: unknown
    ) => {
      setWallet((current) => ({
        ...current,
        chainId: parseHexChainId(chainId),
      }));
    };

    window.ethereum.on(
      "accountsChanged",
      handleAccountsChanged
    );

    window.ethereum.on(
      "chainChanged",
      handleChainChanged
    );

    return () => {
      window.ethereum?.removeListener?.(
        "accountsChanged",
        handleAccountsChanged
      );

      window.ethereum?.removeListener?.(
        "chainChanged",
        handleChainChanged
      );
    };
  }, []);

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-[#071A2F]">

      {/* ======================================================
          NAV
      ====================================================== */}

      <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1500px] items-center justify-between px-5 md:px-8">

          <a href="/" className="flex items-center">
            <Image
              src="/dngt-header-logo.png"
              alt="DNGT"
              width={150}
              height={150}
              priority
              className="w-[86px] object-contain md:w-[100px]"
            />
          </a>

          <div className="hidden items-center gap-3 md:flex">


            <a
              href="/login"
              className="border border-[#003B73]/15 px-5 py-3 text-[8px] font-black tracking-[0.16em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
            >
              LOGIN
            </a>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <a
              href="/login"
              className="border border-[#003B73]/15 px-4 py-3 text-[8px] font-black tracking-[0.14em] text-[#003B73]"
            >
              LOGIN
            </a>

            <button
              type="button"
              onClick={() =>
                setMobileMenu((value) => !value)
              }
              className="flex h-10 w-10 items-center justify-center border border-[#003B73]/15 text-[#003B73]"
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
            <a
              href="/"
              className="flex items-center justify-between text-[8px] font-black tracking-[0.15em] text-[#003B73]"
            >
              BACK TO SITE
              <ArrowLeft size={13} />
            </a>
          </div>
        )}
      </header>

      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="overflow-hidden bg-[#0057A8] text-white">
        <div className="mx-auto max-w-[1500px] px-5 py-10 md:px-8 md:py-14">

          <div className="grid gap-10 lg:grid-cols-[1fr_420px] lg:items-end">

            <div>

              <div className="mb-6 flex items-center gap-3 text-[8px] font-black tracking-[0.22em] text-[#F5E900]">
                <span className="h-[2px] w-8 bg-[#F5E900]" />
                $DNGT / GET IN
              </div>

              <h1 className="max-w-4xl text-6xl font-black leading-[0.78] tracking-[-0.09em] md:text-8xl">
                BUY.
                <br />
                GET.
                <br />
                <span className="text-[#F5E900]">
                  WAIT.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-sm font-medium leading-6 text-white/70 md:text-base">
                Buy $DNGT at the proposed ₦5.25
                primary price. Your tokens are issued
                immediately and remain locked until
                October 13, when transferability and
                trading open.
              </p>

            </div>

            <div className="relative">

              <div className="absolute -right-6 -top-7 h-20 w-20 rotate-12 bg-[#F5E900]" />

              <div className="relative border-2 border-white/20 bg-[#003B73] p-6">

                <div className="text-[8px] font-black tracking-[0.2em] text-white/45">
                  PROPOSED PRIMARY PRICE
                </div>

                <div className="mt-2 text-6xl font-black tracking-[-0.08em] text-[#F5E900]">
                  ₦5.25
                </div>

                <div className="mt-2 text-[8px] font-black tracking-[0.16em] text-white/45">
                  1 $DNGT
                </div>

                <div className="mt-7 grid grid-cols-2 gap-2">

                  <div className="border border-white/10 p-4">
                    <div className="text-[7px] font-black tracking-[0.16em] text-white/35">
                      SUPPLY
                    </div>

                    <div className="mt-2 text-xl font-black">
                      4.1B
                    </div>
                  </div>

                  <div className="border border-white/10 p-4">
                    <div className="text-[7px] font-black tracking-[0.16em] text-white/35">
                      TRADING
                    </div>

                    <div className="mt-2 text-xl font-black">
                      OCT 13
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 bg-[#F5E900] px-5 py-3 text-[#003B73]">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-5 text-[8px] font-black tracking-[0.18em]">
            <span>INTERNET-NATIVE</span>
            <span>4.1B TOTAL SUPPLY</span>
            <span className="hidden sm:block">
              TOKENS LOCKED UNTIL OCTOBER 13
            </span>
          </div>
        </div>
      </section>

      {/* ======================================================
          STEPS
      ====================================================== */}

      <section className="border-b border-[#003B73]/10 bg-white">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-2 overflow-x-auto px-5 py-5 md:px-8">
          
          <StepIndicator
            number={1}
            label="ACCOUNT"
            active={Number(step) === 1}
            complete={Number(step) > 1}
          />

          <ChevronRight
            size={13}
            className="shrink-0 text-[#003B73]/15"
          />

          <StepIndicator
            number={2}
            label="AMOUNT"
            active={Number(step) === 2}
            complete={Number(step) > 2}
          />

          <ChevronRight
            size={13}
            className="shrink-0 text-[#003B73]/15"
          />

          <StepIndicator
            number={3}
            label="WALLET"
            active={Number(step) === 3}
            complete={Number(step) > 3}
          />

          <ChevronRight
            size={13}
            className="shrink-0 text-[#003B73]/15"
          />

          <StepIndicator
            number={4}
            label="PAY"
            active={Number(step) === 4}
            complete={Number(step) > 4}
          />

          <ChevronRight
            size={13}
            className="shrink-0 text-[#003B73]/15"
          />

          <StepIndicator
            number={5}
            label="DONE"
            active={Number(step) === 5}
            complete={Number(step) > 5}
          />

        </div>
      </section>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <section className="mx-auto max-w-[1100px] px-5 py-8 md:px-8 md:py-14">

        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">

          {/* ==================================================
              FORM
          ================================================== */}

          <div className="overflow-hidden border border-[#003B73]/10 bg-white">

            <div className="border-b border-[#003B73]/10 bg-[#F4F4F0] px-6 py-5 md:px-8">

              <div className="flex items-center justify-between gap-5">

                <div>

                  <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
                    STEP 0{step}
                  </div>

                  <h2 className="mt-2 text-2xl font-black tracking-[-0.06em] text-[#003B73] md:text-3xl">

                    {step === 1 &&
                      "CREATE YOUR ACCOUNT"}

                    {step === 2 &&
                      "HOW MUCH $DNGT?"}

                    {step === 3 &&
                      "CONNECT YOUR WALLET"}

                    {step === 4 &&
                      "MAKE THE PAYMENT"}

                    {step === 5 &&
                      "YOU'RE IN"}

                  </h2>

                </div>

                {step < 5 && (
                  <div className="hidden items-center gap-2 sm:flex">
                    <LockKeyhole
                      size={13}
                      className="text-[#003B73]/30"
                    />

                    <span className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
                      SECURE FLOW
                    </span>
                  </div>
                )}

              </div>

            </div>

            <div className="p-6 md:p-8">

              {/* ==================================================
                  STEP 1
              ================================================== */}

              {step === 1 && (
                <div>

                  <div className="mb-8 max-w-xl">

                    <div className="inline-block -rotate-2 bg-[#F5E900] px-3 py-2 text-[8px] font-black tracking-[0.16em] text-[#003B73]">
                      FIRST THINGS FIRST.
                    </div>

                    <p className="mt-5 text-sm leading-6 text-[#003B73]/50">
                      Create your account. Then choose
                      how much $DNGT you want to buy.
                    </p>

                  </div>

                  <div className="grid gap-5 md:grid-cols-2">

                    <div className="md:col-span-2">
                      <InputField
                        label="FULL NAME"
                        value={form.fullName}
                        onChange={(value) =>
                          setForm((current) => ({
                            ...current,
                            fullName: value,
                          }))
                        }
                        placeholder="Your full name"
                        autoComplete="name"
                      />
                    </div>

                    <InputField
                      label="EMAIL"
                      type="email"
                      value={form.email}
                      onChange={(value) =>
                        setForm((current) => ({
                          ...current,
                          email: value,
                        }))
                      }
                      placeholder="you@example.com"
                      autoComplete="email"
                    />

                    <InputField
                      label="PASSWORD"
                      type="password"
                      value={form.password}
                      onChange={(value) =>
                        setForm((current) => ({
                          ...current,
                          password: value,
                        }))
                      }
                      placeholder="Minimum 8 characters"
                      autoComplete="new-password"
                    />

                  </div>

                  <div className="mt-8 border-l-4 border-[#F5E900] bg-[#F4F4F0] p-5">

                    <div className="flex gap-3">

                      <ShieldCheck
                        size={17}
                        className="mt-0.5 shrink-0 text-[#0057A8]"
                      />

                      <div>

                        <div className="text-[9px] font-black tracking-[0.15em] text-[#003B73]">
                          ONE ACCOUNT. ONE WALLET.
                        </div>

                        <p className="mt-2 text-xs leading-5 text-[#003B73]/45">
                          Your wallet will be connected
                          to this account before payment.
                        </p>

                      </div>

                    </div>

                  </div>

                </div>
              )}

              {/* ==================================================
                  STEP 2
              ================================================== */}

              {step === 2 && (
                <div>

                  <div className="mb-7">

                    <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                      YOUR BUY
                    </div>

                    <div className="mt-3 flex items-center border-b-4 border-[#003B73]">

                      <span className="pb-3 text-3xl font-black text-[#0057A8]">
                        ₦
                      </span>

                      <input
                        type="number"
                        min={TOKEN_PRICE_NGN}
                        max={MAX_APPLICATION_NGN}
                        step="1000"
                        value={form.requestedAmount}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            requestedAmount:
                              event.target.value,
                          }))
                        }
                        placeholder="0"
                        className="h-20 w-full bg-transparent px-3 text-5xl font-black tracking-[-0.08em] text-[#003B73] outline-none placeholder:text-[#003B73]/10 md:text-6xl"
                      />

                    </div>

                    <div className="mt-3 flex flex-col gap-1 text-[8px] font-black tracking-[0.13em] sm:flex-row sm:justify-between">

                      <span className="text-[#003B73]/35">
                        ₦5.25 / $DNGT
                      </span>

                      <span
                        className={
                          limitExceeded
                            ? "text-red-600"
                            : "text-[#003B73]/35"
                        }
                      >
                        MAX ₦10M / WALLET
                      </span>

                    </div>

                  </div>

                  {requestedNgn > 0 && (
                    <div className="grid gap-2 sm:grid-cols-2">

                      <div className="border-2 border-[#003B73] bg-[#003B73] p-5 text-white">

                        <div className="text-[8px] font-black tracking-[0.17em] text-white/40">
                          YOU GET
                        </div>

                        <div className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#F5E900]">
                          {formatNumber(
                            requestedTokens
                          )}
                        </div>

                        <div className="mt-2 text-[7px] font-black tracking-[0.14em] text-white/35">
                          $DNGT TOKENS
                        </div>

                      </div>

                      <div className="border border-[#003B73]/15 p-5">

                        <div className="text-[8px] font-black tracking-[0.17em] text-[#003B73]/40">
                          YOUR BUY
                        </div>

                        <div className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#0057A8]">
                          {formatNaira(
                            requestedNgn
                          )}
                        </div>

                      </div>

                    </div>
                  )}

                  <div className="mt-8 grid gap-3 md:grid-cols-3">

                    <div className="border border-[#003B73]/10 p-4">
                      <div className="text-[7px] font-black text-[#003B73]/35">
                        01
                      </div>

                      <div className="mt-2 text-[10px] font-black text-[#003B73]">
                        PAY
                      </div>
                    </div>

                    <div className="border border-[#003B73]/10 p-4">
                      <div className="text-[7px] font-black text-[#003B73]/35">
                        02
                      </div>

                      <div className="mt-2 text-[10px] font-black text-[#003B73]">
                        GET $DNGT
                      </div>
                    </div>

                    <div className="border border-[#F5E900] bg-[#F5E900] p-4">

                      <div className="text-[7px] font-black text-[#003B73]/50">
                        03
                      </div>

                      <div className="mt-2 text-[10px] font-black text-[#003B73]">
                        WAIT UNTIL OCT 13
                      </div>

                    </div>

                  </div>

                  <p className="mt-6 text-xs leading-5 text-[#003B73]/45">
                    Tokens are issued to your wallet
                    after payment and remain
                    non-transferable until October 13.
                  </p>

                </div>
              )}

              {/* ==================================================
                  STEP 3
              ================================================== */}

              {step === 3 && (
                <div className="mx-auto max-w-xl text-center">

                  <div className="mx-auto flex h-20 w-20 rotate-3 items-center justify-center border-2 border-[#003B73] bg-[#F5E900] text-[#003B73]">
                    <Wallet size={31} />
                  </div>

                  <h3 className="mt-7 text-3xl font-black tracking-[-0.07em] text-[#003B73]">
                    WHERE SHOULD WE SEND IT?
                  </h3>

                  <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#003B73]/50">
                    Connect the Base wallet that
                    will receive your $DNGT.
                  </p>

                  {!wallet.address ? (

                    <button
                      type="button"
                      onClick={connectWallet}
                      disabled={loading}
                      className="mt-8 inline-flex items-center gap-3 bg-[#003B73] px-7 py-4 text-[9px] font-black tracking-[0.15em] text-white transition hover:-translate-y-0.5 hover:bg-[#0057A8] disabled:opacity-50"
                    >
                      <Wallet size={14} />

                      {loading
                        ? "CONNECTING..."
                        : "CONNECT WALLET"}

                      <ArrowRight size={14} />
                    </button>

                  ) : (

                    <div className="mx-auto mt-8 max-w-md border-2 border-[#003B73] bg-[#F4F4F0] p-5 text-left">

                      <div className="flex items-start justify-between gap-5">

                        <div>

                          <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.16em] text-[#0057A8]">
                            <CheckCircle2 size={12} />
                            CONNECTED
                          </div>

                          <div className="mt-3 text-lg font-black text-[#003B73]">
                            {shortenAddress(
                              wallet.address
                            )}
                          </div>

                          <div className="mt-2 text-[8px] font-black tracking-[0.14em] text-[#003B73]/35">
                            NETWORK:{" "}
                            {wallet.chainId ===
                            BASE_CHAIN_ID
                              ? BASE_CHAIN_NAME.toUpperCase()
                              : "WRONG NETWORK"}
                          </div>

                        </div>

                        <Check
                          size={20}
                          className="text-[#0057A8]"
                        />

                      </div>

                    </div>

                  )}

                  <div className="mt-8 grid gap-2 text-left sm:grid-cols-2">

                    <div className="border border-[#003B73]/10 p-4">
                      <div className="text-[7px] font-black text-[#003B73]/35">
                        NETWORK
                      </div>

                      <div className="mt-2 text-sm font-black text-[#003B73]">
                        BASE
                      </div>
                    </div>

                    <div className="border border-[#003B73]/10 p-4">
                      <div className="text-[7px] font-black text-[#003B73]/35">
                        PAYMENT
                      </div>

                      <div className="mt-2 text-sm font-black text-[#003B73]">
                        USDC
                      </div>
                    </div>

                  </div>

                </div>
              )}

              {/* ==================================================
                  STEP 4
              ================================================== */}

              {step === 4 && (
                <div>

                  <div className="mb-7">

                    <div className="inline-block rotate-1 bg-[#F5E900] px-3 py-2 text-[8px] font-black tracking-[0.16em] text-[#003B73]">
                      LAST STEP.
                    </div>

                    <h3 className="mt-5 text-3xl font-black tracking-[-0.07em] text-[#003B73]">
                      PAY. THEN WE&apos;RE DONE.
                    </h3>

                    <p className="mt-3 max-w-lg text-sm leading-6 text-[#003B73]/50">
                      Crypto is currently the
                      available payment method.
                    </p>

                  </div>

                  <div className="border-2 border-[#003B73] bg-[#003B73] p-6 text-white">

                    <div className="flex items-start justify-between gap-5">

                      <div>

                        <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.18em] text-[#F5E900]">
                          <Zap size={12} />
                          PAYMENT
                        </div>

                        <h3 className="mt-3 text-3xl font-black tracking-[-0.06em]">
                          USDC ON BASE
                        </h3>

                      </div>

                      <div className="border border-white/15 px-3 py-2 text-[7px] font-black tracking-[0.14em] text-white/55">
                        BASE
                      </div>

                    </div>

                    <div className="mt-7 grid gap-2 sm:grid-cols-2">

                      <div className="border border-white/10 p-4">
                        <div className="text-[7px] font-black text-white/35">
                          YOU PAY
                        </div>

                        <div className="mt-2 text-2xl font-black">
                          {formatNaira(
                            requestedNgn
                          )}
                        </div>
                      </div>

                      <div className="border border-white/10 p-4">

                        <div className="text-[7px] font-black text-white/35">
                          YOU GET
                        </div>

                        <div className="mt-2 text-2xl font-black text-[#F5E900]">
                          {formatNumber(
                            requestedTokens
                          )}
                        </div>

                      </div>

                    </div>

                    <div className="mt-2 border border-white/10 p-4">

                      <div className="text-[7px] font-black text-white/35">
                        ESTIMATED USDC
                      </div>

                      <div className="mt-2 text-3xl font-black">
                        {estimatedUsdc > 0
                          ? `${estimatedUsdc.toFixed(
                              2
                            )} USDC`
                          : "CALCULATED AT PAYMENT"}
                      </div>

                    </div>

                  </div>

                  {USDC_RECEIVING_ADDRESS ? (

                    <div className="mt-3 border border-[#003B73]/10 bg-white p-5">

                      <div className="text-[8px] font-black text-[#003B73]/40">
                        PAYMENT DESTINATION
                      </div>

                      <div className="mt-3 flex items-center gap-3">

                        <div className="min-w-0 flex-1 truncate bg-[#F4F4F0] px-4 py-3 font-mono text-[10px] text-[#003B73]/65">
                          {USDC_RECEIVING_ADDRESS}
                        </div>

                        <button
                          type="button"
                          onClick={copyAddress}
                          className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#003B73]/15 text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                          aria-label="Copy payment address"
                        >
                          {copied ? (
                            <Check size={15} />
                          ) : (
                            <Copy size={15} />
                          )}
                        </button>

                      </div>

                      <div className="mt-3 flex items-center gap-2 text-[7px] font-black text-[#003B73]/35">
                        <ShieldCheck size={11} />
                        SEND USDC ON BASE ONLY
                      </div>

                    </div>

                  ) : (

                    <div className="mt-3 border border-[#F5E900] bg-[#F5E900] p-5 text-[#003B73]">

                      <div className="text-[9px] font-black tracking-[0.16em]">
                        PAYMENT DESTINATION NOT CONFIGURED
                      </div>

                      <p className="mt-2 text-xs leading-5 text-[#003B73]/65">
                        The demo payment flow can
                        still be tested. The live
                        destination will appear here
                        once configured.
                      </p>

                    </div>

                  )}

                  <button
                    type="button"
                    onClick={payWithUsdc}
                    disabled={loading}
                    className="mt-4 flex w-full items-center justify-center gap-3 bg-[#F5E900] px-6 py-5 text-[9px] font-black tracking-[0.16em] text-[#003B73] transition hover:-translate-y-0.5 hover:bg-[#fff500] disabled:opacity-40"
                  >
                    {loading
                      ? "PROCESSING..."
                      : "PAY WITH USDC"}

                    <ArrowRight size={15} />
                  </button>

                  {payment.status !== "idle" && (
                    <div className="mt-4 border border-[#003B73]/10 bg-[#F4F4F0] p-5">

                      <div className="flex items-center gap-3">

                        {payment.status ===
                        "confirmed" ? (
                          <CheckCircle2
                            size={17}
                            className="text-[#0057A8]"
                          />
                        ) : (
                          <div className="h-4 w-4 animate-pulse rounded-full bg-[#F5E900]" />
                        )}

                        <div>

                          <div className="text-[8px] font-black tracking-[0.16em] text-[#003B73]">

                            {payment.status ===
                              "pending" &&
                              "AWAITING WALLET APPROVAL"}

                            {payment.status ===
                              "confirmed" &&
                              "PAYMENT CONFIRMED"}

                            {payment.status ===
                              "failed" &&
                              "PAYMENT FAILED"}

                            {payment.status ===
                              "preparing" &&
                              "PREPARING PAYMENT"}

                            {payment.status ===
                              "detected" &&
                              "TRANSACTION DETECTED"}

                          </div>

                          {payment.txHash && (
                            <a
                              href={`https://basescan.org/tx/${payment.txHash}`}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2 flex items-center gap-2 text-[8px] font-black tracking-[0.1em] text-[#0057A8]"
                            >
                              VIEW TRANSACTION
                              <ExternalLink size={10} />
                            </a>
                          )}

                        </div>

                      </div>

                    </div>
                  )}

                </div>
              )}

              {/* ==================================================
                  STEP 5
              ================================================== */}

              {step === 5 && (
                <div>

                  <div className="mx-auto max-w-xl text-center">

                    <div className="mx-auto flex h-24 w-24 rotate-3 items-center justify-center border-2 border-[#003B73] bg-[#F5E900] text-[#003B73]">
                      <Check
                        size={38}
                        strokeWidth={3}
                      />
                    </div>

                    <div className="mt-7 text-[9px] font-black tracking-[0.2em] text-[#0057A8]">
                      PAYMENT CONFIRMED
                    </div>

                    <h3 className="mt-3 text-5xl font-black leading-[0.8] tracking-[-0.08em] text-[#003B73] md:text-6xl">
                      YOU&apos;RE
                      <br />
                      <span className="text-[#0057A8]">
                        IN.
                      </span>
                    </h3>

                    <p className="mx-auto mt-6 max-w-md text-sm leading-6 text-[#003B73]/50">
                      Your payment has been recorded.
                      Your $DNGT amount is reserved for
                      your connected wallet and the
                      tokens are locked until October 13.
                    </p>

                  </div>

                  <div className="mx-auto mt-10 max-w-xl border-2 border-[#003B73]">

                    <div className="bg-[#003B73] px-5 py-4 text-white">

                      <div className="text-[8px] font-black tracking-[0.18em] text-[#F5E900]">
                        YOUR RECEIPT
                      </div>

                      <div className="mt-2 font-mono text-sm font-black">
                        {applicationId ||
                          "DNGT-PENDING"}
                      </div>

                    </div>

                    <div className="px-5">

                      <SummaryRow
                        label="YOU PAID"
                        value={formatNaira(
                          requestedNgn
                        )}
                      />

                      <SummaryRow
                        label="$DNGT"
                        value={formatNumber(
                          requestedTokens
                        )}
                        highlight
                      />

                      <SummaryRow
                        label="PAYMENT"
                        value="USDC / BASE"
                      />

                      <SummaryRow
                        label="WALLET"
                        value={shortenAddress(
                          wallet.address
                        )}
                      />

                      <SummaryRow
                        label="STATUS"
                        value="CONFIRMED"
                        highlight
                      />

                    </div>

                  </div>

                  <div className="mx-auto mt-5 max-w-xl bg-[#F5E900] p-6 text-[#003B73]">

                    <div className="text-[8px] font-black tracking-[0.18em]">
                      WHAT HAPPENS NEXT
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-3">

                      <div>
                        <div className="text-[8px] font-black">
                          01
                        </div>

                        <div className="mt-2 text-sm font-black">
                          TOKENS ISSUED
                        </div>
                      </div>

                      <div>
                        <div className="text-[8px] font-black">
                          02
                        </div>

                        <div className="mt-2 text-sm font-black">
                          TOKENS LOCKED
                        </div>
                      </div>

                      <div>
                        <div className="text-[8px] font-black">
                          03
                        </div>

                        <div className="mt-2 text-sm font-black">
                          TRADE OCT 13
                        </div>
                      </div>

                    </div>

                  </div>

                  <a
                    href="/"
                    className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-3 border-2 border-[#003B73] px-6 py-4 text-[9px] font-black tracking-[0.16em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                  >
                    BACK TO DNGT
                    <ArrowRight size={14} />
                  </a>

                </div>
              )}

              {/* ERROR */}

              {error && (
                <div className="mt-8 border-l-4 border-red-500 bg-red-50 px-4 py-4 text-xs font-medium leading-5 text-red-700">
                  {error}
                </div>
              )}

              {/* NAVIGATION */}

              {step < 5 && (
                <div className="mt-10 flex flex-col-reverse gap-3 border-t border-[#003B73]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">

                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-[8px] font-black tracking-[0.15em] text-[#003B73]/45 transition hover:text-[#003B73]"
                  >
                    <ArrowLeft size={13} />

                    {step === 1
                      ? "BACK TO SITE"
                      : "BACK"}
                  </button>

                  {step < 4 && (
                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={loading}
                      className="inline-flex items-center justify-center gap-3 bg-[#003B73] px-7 py-4 text-[9px] font-black tracking-[0.15em] text-white transition hover:-translate-y-0.5 hover:bg-[#0057A8] disabled:opacity-50"
                    >
                      {step === 1 &&
                        "LET'S GO"}

                      {step === 2 &&
                        "CONNECT WALLET"}

                      {step === 3 &&
                        "CONTINUE TO PAY"}

                      <ArrowRight size={14} />
                    </button>
                  )}

                </div>
              )}

            </div>
          </div>

          {/* ==================================================
              SIDEBAR
          ================================================== */}

          <aside className="space-y-3 lg:sticky lg:top-[92px] lg:self-start">

            {/* QUICK FACTS */}

            <div className="relative overflow-hidden bg-[#F5E900] p-6 text-[#003B73]">

              <div className="absolute -right-8 -top-8 h-24 w-24 rotate-12 border-4 border-[#003B73]/10" />

              <div className="relative">

                <div className="text-[8px] font-black tracking-[0.2em]">
                  $DNGT / QUICK FACTS
                </div>

                <div className="mt-5">

                  <SummaryRow
                    label="PRICE"
                    value="₦5.25"
                  />

                  <SummaryRow
                    label="TOTAL SUPPLY"
                    value="4.1B"
                  />

                  <SummaryRow
                    label="MAX / WALLET"
                    value="₦10M"
                  />

                  <SummaryRow
                    label="NETWORK"
                    value="BASE"
                  />

                  <SummaryRow
                    label="PAYMENT"
                    value="USDC"
                  />

                </div>

              </div>

            </div>

            {/* SIMPLE VERSION */}

            <div className="border border-[#003B73]/10 bg-[#003B73] p-6 text-white">

              <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.18em] text-[#F5E900]">
                <Zap size={12} />
                THE SIMPLE VERSION
              </div>

              <div className="mt-5 space-y-4">

                <div className="flex gap-3">

                  <span className="text-[8px] font-black text-[#F5E900]">
                    01
                  </span>

                  <div>
                    <div className="text-sm font-black">
                      BUY
                    </div>

                    <p className="mt-1 text-[11px] leading-5 text-white/45">
                      Pay at the proposed primary
                      price.
                    </p>
                  </div>

                </div>

                <div className="flex gap-3">

                  <span className="text-[8px] font-black text-[#F5E900]">
                    02
                  </span>

                  <div>
                    <div className="text-sm font-black">
                      GET
                    </div>

                    <p className="mt-1 text-[11px] leading-5 text-white/45">
                      Your tokens are issued
                      immediately.
                    </p>
                  </div>

                </div>

                <div className="flex gap-3">

                  <span className="text-[8px] font-black text-[#F5E900]">
                    03
                  </span>

                  <div>
                    <div className="text-sm font-black">
                      WAIT
                    </div>

                    <p className="mt-1 text-[11px] leading-5 text-white/45">
                      Tokens unlock for trading
                      October 13.
                    </p>
                  </div>

                </div>

              </div>

            </div>

            {/* DISCLAIMER */}

            <div className="border border-[#003B73]/10 bg-white p-6">

              <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.16em] text-[#0057A8]">
                <ShieldCheck size={13} />
                IMPORTANT
              </div>

              <p className="mt-4 text-xs leading-5 text-[#003B73]/50">
                $DNGT is an independent meme token
                concept inspired by the Dangote
                Refinery IPO. It is not a Dangote
                Refinery share and is not issued by
                Dangote.
              </p>

            </div>

            {/* TOKENOMICS */}

            <a
              href="/tokenomics"
              className="group flex items-center justify-between border border-[#003B73]/15 bg-white px-5 py-4 text-[8px] font-black tracking-[0.14em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
            >
              TOKENOMICS

              <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-1"
              />
            </a>

          </aside>

        </div>
      </section>

      {/* ======================================================
          FOOT NOTE
      ====================================================== */}

      <section className="border-t border-[#003B73]/10 bg-white">

        <div className="mx-auto flex max-w-[1100px] flex-col gap-3 px-5 py-8 md:flex-row md:items-center md:justify-between md:px-8">

          <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/35">
            INDEPENDENT PROJECT · INTERNET-NATIVE
          </div>

          <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/35">
            NOT AFFILIATED WITH DANGOTE
          </div>

        </div>

      </section>

    </main>
  );
}