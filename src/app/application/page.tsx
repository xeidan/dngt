"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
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

const BASE_CHAIN_ID = "0x2105"; // 8453
const BASE_CHAIN_NAME = "Base";

const USDC_DECIMALS = 6;

/*
  IMPORTANT:
  Do not put a real receiving address directly into this file.

  Configure it in .env.local:

  NEXT_PUBLIC_USDC_RECEIVING_ADDRESS=0x...
  NEXT_PUBLIC_USDC_NGN_RATE=...

  The backend should independently validate the payment.
*/

const USDC_RECEIVING_ADDRESS =
  process.env.NEXT_PUBLIC_USDC_RECEIVING_ADDRESS || "";

const USDC_NGN_RATE = Number(
  process.env.NEXT_PUBLIC_USDC_NGN_RATE || 0
);

/*
  Native USDC contract on Base.

  This is intentionally kept in configuration rather than asking
  applicants to send USDC to an arbitrary address.
*/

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

/*
  Encode an ERC-20 transfer(address,uint256) call.

  transfer selector:
  a9059cbb

  This allows us to send USDC directly from the connected wallet
  without adding wagmi/viem just for this initial flow.
*/

function encodeUsdcTransfer(
  recipient: string,
  amount: number
) {
  const cleanRecipient = recipient.replace(/^0x/, "").padStart(64, "0");

  const units = BigInt(
    Math.round(amount * 10 ** USDC_DECIMALS)
  );

  const encodedAmount = units
    .toString(16)
    .padStart(64, "0");

  return `0xa9059cbb${cleanRecipient}${encodedAmount}`;
}

/* ============================================================
   SMALL COMPONENTS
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
    <div className="flex items-center gap-3">
      <div
        className={`flex h-8 w-8 items-center justify-center border text-[10px] font-black transition ${
          complete
            ? "border-[#003B73] bg-[#003B73] text-white"
            : active
              ? "border-[#003B73] bg-[#F5E900] text-[#003B73]"
              : "border-[#003B73]/15 bg-white text-[#003B73]/35"
        }`}
      >
        {complete ? <Check size={14} strokeWidth={3} /> : number}
      </div>

      <span
        className={`hidden text-[8px] font-black tracking-[0.16em] sm:block ${
          active || complete
            ? "text-[#003B73]"
            : "text-[#003B73]/35"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

function SectionLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex items-center gap-3 text-[9px] font-black tracking-[0.22em] text-[#0057A8]">
      <span className="h-[2px] w-7 bg-[#F5E900]" />
      {children}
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
      <span className="mb-2 block text-[8px] font-black tracking-[0.18em] text-[#003B73]/55">
        {label}
      </span>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="h-14 w-full border border-[#003B73]/15 bg-white px-4 text-sm font-medium text-[#003B73] outline-none transition placeholder:text-[#003B73]/20 focus:border-[#003B73] focus:ring-2 focus:ring-[#F5E900]/60"
      />
    </label>
  );
}

function PaymentOption({
  title,
  subtitle,
  method,
  active,
  disabled,
  onClick,
}: {
  title: string;
  subtitle: string;
  method: PaymentMethod;
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`relative w-full border p-5 text-left transition ${
        disabled
          ? "cursor-not-allowed border-[#003B73]/10 bg-[#F4F4F0] opacity-60"
          : active
            ? "border-[#003B73] bg-[#003B73] text-white"
            : "border-[#003B73]/15 bg-white text-[#003B73] hover:border-[#003B73]"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[10px] font-black tracking-[0.16em]">
            {title}
          </div>

          <div
            className={`mt-2 text-xs font-medium ${
              active ? "text-white/55" : "text-[#003B73]/45"
            }`}
          >
            {subtitle}
          </div>
        </div>

        {disabled ? (
          <span className="shrink-0 bg-[#F5E900] px-2 py-1 text-[7px] font-black tracking-[0.12em] text-[#003B73]">
            COMING SOON
          </span>
        ) : (
          <div
            className={`flex h-6 w-6 items-center justify-center border ${
              active
                ? "border-[#F5E900] bg-[#F5E900] text-[#003B73]"
                : "border-[#003B73]/15"
            }`}
          >
            {active && <Check size={13} strokeWidth={3} />}
          </div>
        )}
      </div>

      {method === "crypto" && (
        <div
          className={`mt-5 flex items-center gap-2 text-[8px] font-black tracking-[0.14em] ${
            active ? "text-[#F5E900]" : "text-[#003B73]/35"
          }`}
        >
          <Zap size={11} />
          USDC ON BASE
        </div>
      )}
    </button>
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
    <div className="flex items-center justify-between gap-5 border-b border-[#003B73]/10 py-4 last:border-0">
      <span
        className={`text-[8px] font-black tracking-[0.16em] ${
          dark ? "text-white/55" : "text-[#003B73]/45"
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

  // DEMO WALLET CONNECTION
  // Replace with real wallet connection when payments go live.
  setTimeout(() => {
    setWallet({
      address: "0x1111111111111111111111111111111111111111",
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
      setError("Enter an application amount.");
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
        "The maximum application is ₦10,000,000 per wallet."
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
      setError(
        "Please switch your wallet to Base."
      );
      return false;
    }

    return true;
  }

  /* ============================================================
     APPLICATION CREATION
  ============================================================ */

async function createApplication() {
  setError("");
  setLoading(true);

  // DEMO MODE
  // No backend request for now.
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

  // DEMO MODE ONLY
  // No real crypto is sent.
  // No blockchain transaction is created.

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

    setStep((current) =>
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
      {/* ========================================================
          STICKY NAVBAR
      ======================================================== */}

      <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-8">
          <a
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
          </a>

          <div className="hidden items-center gap-8 md:flex">
            <div className="text-right">
              <div className="text-[7px] font-black tracking-[0.18em] text-[#003B73]/35">
                APPLICATION
              </div>

              <div className="mt-1 text-[9px] font-black tracking-[0.12em] text-[#003B73]">
                $DNGT MEME IPO
              </div>
            </div>

            <a
              href="/login"
              className="border border-[#003B73]/15 bg-white px-5 py-3 text-[9px] font-black tracking-[0.14em] text-[#003B73] transition hover:border-[#003B73] hover:bg-[#003B73] hover:text-white"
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

        {mobileMenu && (
          <div className="border-t border-[#003B73]/10 bg-white px-5 py-5 md:hidden">
            <div className="flex items-center justify-between">
              <span className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/45">
                $DNGT MEME IPO
              </span>

              <a
                href="/"
                className="flex items-center gap-2 text-[8px] font-black tracking-[0.14em] text-[#003B73]"
              >
                BACK TO SITE
                <ArrowRight size={12} />
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ========================================================
          APPLICATION HEADER
      ======================================================== */}

      <section className="border-b border-[#003B73]/10 bg-white">
        <div className="mx-auto max-w-[1100px] px-5 py-12 md:px-8 md:py-16">
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div>
              <SectionLabel>
                $DNGT / APPLICATION
              </SectionLabel>

              <h1 className="max-w-3xl text-5xl font-black leading-[0.82] tracking-[-0.08em] text-[#003B73] md:text-7xl">
                APPLY FOR
                <br />
                <span className="text-[#0057A8]">
                  ACCESS.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-sm font-medium leading-6 text-[#003B73]/50 md:text-base md:leading-7">
                Create your account, choose your
                application amount, connect your wallet
                and fund your application with USDC on
                Base.
              </p>
            </div>

            <div className="border-l-2 border-[#F5E900] pl-5">
              <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                PROPOSED PRICE
              </div>

              <div className="mt-2 text-4xl font-black tracking-[-0.06em] text-[#003B73]">
                ₦5.25
              </div>

              <div className="mt-2 text-[8px] font-black tracking-[0.16em] text-[#003B73]/35">
                PER $DNGT
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          STEP BAR
      ======================================================== */}

      <section className="border-b border-[#003B73]/10 bg-[#F4F4F0]">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 overflow-x-auto px-5 py-5 md:px-8">
          <StepIndicator
            number={1}
            label="ACCOUNT"
            active={step === 1}
            complete={step > 1}
          />

          <ChevronRight
            size={13}
            className="shrink-0 text-[#003B73]/20"
          />

          <StepIndicator
            number={2}
            label="APPLICATION"
            active={step === 2}
            complete={step > 2}
          />

          <ChevronRight
            size={13}
            className="shrink-0 text-[#003B73]/20"
          />

          <StepIndicator
            number={3}
            label="WALLET"
            active={step === 3}
            complete={step > 3}
          />

          <ChevronRight
            size={13}
            className="shrink-0 text-[#003B73]/20"
          />

          <StepIndicator
            number={4}
            label="PAYMENT"
            active={step === 4}
            complete={step > 4}
          />

          <ChevronRight
            size={13}
            className="shrink-0 text-[#003B73]/20"
          />

          <StepIndicator
            number={5}
            label="CONFIRMED"
            active={step === 5}
            complete={false}
          />
        </div>
      </section>

      {/* ========================================================
          MAIN
      ======================================================== */}

      <section className="mx-auto max-w-[1100px] px-5 py-10 md:px-8 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          {/* ====================================================
              FORM CARD
          ==================================================== */}

          <div className="border border-[#003B73]/10 bg-white">
            <div className="border-b border-[#003B73]/10 px-6 py-5 md:px-8">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/35">
                    STEP 0{step}
                  </div>

                  <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] text-[#003B73]">
                    {step === 1 && "CREATE YOUR ACCOUNT"}
                    {step === 2 && "YOUR APPLICATION"}
                    {step === 3 && "CONNECT YOUR WALLET"}
                    {step === 4 && "FUND YOUR APPLICATION"}
                    {step === 5 && "APPLICATION CONFIRMED"}
                  </h2>
                </div>

                {step < 5 && (
                  <div className="hidden items-center gap-2 sm:flex">
                    <LockKeyhole
                      size={13}
                      className="text-[#003B73]/35"
                    />

                    <span className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
                      SECURE APPLICATION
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
                  <p className="mb-8 max-w-lg text-sm leading-6 text-[#003B73]/50">
                    Your account gives you a place to
                    manage your application, payment and
                    eventual allocation.
                  </p>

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
                      label="EMAIL ADDRESS"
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

                  <div className="mt-8 border border-[#003B73]/10 bg-[#F4F4F0] p-5">
                    <div className="flex gap-3">
                      <ShieldCheck
                        size={17}
                        className="mt-0.5 shrink-0 text-[#0057A8]"
                      />

                      <div>
                        <div className="text-[9px] font-black tracking-[0.15em] text-[#003B73]">
                          ONE ACCOUNT. ONE APPLICATION FLOW.
                        </div>

                        <p className="mt-2 text-xs leading-5 text-[#003B73]/45">
                          Your wallet will be connected to
                          your application in the next steps.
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
                  <div className="mb-8">
                    <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                      APPLICATION VALUE
                    </div>

                    <div className="mt-3 flex items-center border-b-2 border-[#003B73]">
                      <span className="pb-3 text-2xl font-black text-[#003B73]">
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
                        className="h-16 w-full bg-transparent px-2 text-5xl font-black tracking-[-0.07em] text-[#003B73] outline-none placeholder:text-[#003B73]/15"
                      />
                    </div>

                    <div className="mt-3 flex flex-col justify-between gap-2 text-[8px] font-black tracking-[0.14em] sm:flex-row">
                      <span className="text-[#003B73]/35">
                        PROPOSED PRICE: ₦5.25 / $DNGT
                      </span>

                      <span
                        className={
                          limitExceeded
                            ? "text-red-600"
                            : "text-[#003B73]/35"
                        }
                      >
                        MAXIMUM: ₦10,000,000 PER WALLET
                      </span>
                    </div>
                  </div>

                  {requestedNgn > 0 && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <div className="border border-[#003B73]/15 p-5">
                        <div className="text-[8px] font-black tracking-[0.17em] text-[#003B73]/40">
                          REQUESTED $DNGT
                        </div>

                        <div className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#003B73]">
                          {formatNumber(requestedTokens)}
                        </div>
                      </div>

                      <div className="border border-[#003B73]/15 p-5">
                        <div className="text-[8px] font-black tracking-[0.17em] text-[#003B73]/40">
                          APPLICATION VALUE
                        </div>

                        <div className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#0057A8]">
                          {formatNaira(requestedNgn)}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-8 border border-[#003B73]/10 bg-[#F4F4F0] p-5">
                    <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
                      ALLOCATION
                    </div>

                    <p className="mt-3 text-sm leading-6 text-[#003B73]/55">
                      The Meme IPO has 2 billion
                      $DNGT tokens allocated to the offering.
                      If total requests exceed that amount,
                      allocations are calculated proportionally
                      according to the published allocation
                      rules.
                    </p>
                  </div>
                </div>
              )}

              {/* ==================================================
                  STEP 3
              ================================================== */}

              {step === 3 && (
                <div>
                  <div className="mx-auto max-w-xl text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center border-2 border-[#003B73] bg-[#F5E900] text-[#003B73]">
                      <Wallet size={31} />
                    </div>

                    <h3 className="mt-7 text-3xl font-black tracking-[-0.06em] text-[#003B73]">
                      CONNECT YOUR WALLET
                    </h3>

                    <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#003B73]/50">
                      Your connected Base wallet will be
                      associated with this application and
                      used for the payment and eventual
                      $DNGT distribution process.
                    </p>

                    {!wallet.address ? (
                      <button
                        type="button"
                        onClick={connectWallet}
                        disabled={loading}
                        className="mt-8 inline-flex items-center gap-3 bg-[#003B73] px-7 py-4 text-[9px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Wallet size={14} />

                        {loading
                          ? "CONNECTING..."
                          : "CONNECT WALLET"}

                        <ArrowRight size={14} />
                      </button>
                    ) : (
                      <div className="mx-auto mt-8 max-w-md border border-[#003B73] bg-[#F4F4F0] p-5 text-left">
                        <div className="flex items-start justify-between gap-5">
                          <div>
                            <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.16em] text-[#0057A8]">
                              <CheckCircle2 size={12} />
                              WALLET CONNECTED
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
                        <div className="text-[7px] font-black tracking-[0.16em] text-[#003B73]/35">
                          NETWORK
                        </div>

                        <div className="mt-2 text-sm font-black text-[#003B73]">
                          BASE
                        </div>
                      </div>

                      <div className="border border-[#003B73]/10 p-4">
                        <div className="text-[7px] font-black tracking-[0.16em] text-[#003B73]/35">
                          PAYMENT ASSET
                        </div>

                        <div className="mt-2 text-sm font-black text-[#003B73]">
                          USDC
                        </div>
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
                  <div className="mb-8">
                    <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                      PAYMENT METHOD
                    </div>

                    <h3 className="mt-3 text-2xl font-black tracking-[-0.05em] text-[#003B73]">
                      CHOOSE HOW TO FUND YOUR APPLICATION
                    </h3>
                  </div>

                  <div className="grid gap-3">
                    <PaymentOption
                      title="CRYPTO"
                      subtitle="Available now"
                      method="crypto"
                      active={
                        paymentMethod === "crypto"
                      }
                      onClick={() =>
                        setPaymentMethod("crypto")
                      }
                    />

                    <PaymentOption
                      title="BANK TRANSFER"
                      subtitle="Naira bank payment"
                      method="bank"
                      active={false}
                      disabled
                      onClick={() => {}}
                    />

                    <PaymentOption
                      title="CARD"
                      subtitle="Debit or credit card"
                      method="card"
                      active={false}
                      disabled
                      onClick={() => {}}
                    />
                  </div>

                  {paymentMethod === "crypto" && (
                    <div className="mt-8">
                      <div className="border border-[#003B73] bg-[#003B73] p-6 text-white">
                        <div className="flex items-start justify-between gap-5">
                          <div>
                            <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.18em] text-[#F5E900]">
                              <Zap size={12} />
                              CRYPTO PAYMENT
                            </div>

                            <h3 className="mt-3 text-2xl font-black tracking-[-0.05em]">
                              USDC ON BASE
                            </h3>
                          </div>

                          <div className="border border-white/20 px-3 py-2 text-[7px] font-black tracking-[0.14em] text-white/55">
                            BASE
                          </div>
                        </div>

                        <div className="mt-8 grid gap-3 sm:grid-cols-2">
                          <div className="border border-white/15 p-4">
                            <div className="text-[7px] font-black tracking-[0.16em] text-white/40">
                              APPLICATION
                            </div>

                            <div className="mt-2 text-2xl font-black">
                              {formatNaira(requestedNgn)}
                            </div>
                          </div>

                          <div className="border border-white/15 p-4">
                            <div className="text-[7px] font-black tracking-[0.16em] text-white/40">
                              $DNGT REQUESTED
                            </div>

                            <div className="mt-2 text-2xl font-black text-[#F5E900]">
                              {formatNumber(
                                requestedTokens
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 border border-white/15 p-4">
                          <div className="text-[7px] font-black tracking-[0.16em] text-white/40">
                            ESTIMATED USDC PAYMENT
                          </div>

                          <div className="mt-2 text-3xl font-black">
                            {estimatedUsdc > 0
                              ? `${estimatedUsdc.toFixed(
                                  2
                                )} USDC`
                              : "CALCULATED AT PAYMENT"}
                          </div>

                          <p className="mt-2 text-[8px] leading-4 text-white/40">
                            The final settlement amount is
                            determined by the platform's
                            configured USDC/NGN rate.
                          </p>
                        </div>
                      </div>

                      {USDC_RECEIVING_ADDRESS ? (
                        <div className="mt-3 border border-[#003B73]/10 bg-white p-5">
                          <div className="text-[8px] font-black tracking-[0.17em] text-[#003B73]/40">
                            PAYMENT DESTINATION
                          </div>

                          <div className="mt-3 flex items-center gap-3">
                            <div className="min-w-0 flex-1 truncate bg-[#F4F4F0] px-4 py-3 font-mono text-[10px] text-[#003B73]/65">
                              {USDC_RECEIVING_ADDRESS}
                            </div>

                            <button
                              type="button"
                              onClick={copyAddress}
                              className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#003B73]/15 text-[#003B73] transition hover:border-[#003B73]"
                              aria-label="Copy payment address"
                            >
                              {copied ? (
                                <Check size={15} />
                              ) : (
                                <Copy size={15} />
                              )}
                            </button>
                          </div>

                          <div className="mt-3 flex items-center gap-2 text-[7px] font-black tracking-[0.14em] text-[#003B73]/35">
                            <ShieldCheck size={11} />
                            SEND USDC ON BASE ONLY
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 border border-[#F5E900] bg-[#F5E900] p-5 text-[#003B73]">
                          <div className="text-[9px] font-black tracking-[0.16em]">
                            CRYPTO PAYMENTS ARE BEING CONFIGURED
                          </div>

                          <p className="mt-2 text-xs leading-5 text-[#003B73]/65">
                            The payment destination will appear
                            here when the crypto settlement
                            system is enabled.
                          </p>
                        </div>
                      )}

<button
  type="button"
  onClick={payWithUsdc}
  disabled={loading}
  className="mt-5 flex w-full items-center justify-center gap-3 bg-[#F5E900] px-6 py-5 text-[9px] font-black tracking-[0.16em] text-[#003B73] transition hover:bg-[#fff500] disabled:cursor-not-allowed disabled:opacity-40"
>
  {loading ? "PROCESSING..." : "PAY WITH USDC"}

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
                                  "preparing" &&
                                  "PREPARING PAYMENT"}

                                {payment.status ===
                                  "pending" &&
                                  "AWAITING WALLET APPROVAL"}

                                {payment.status ===
                                  "detected" &&
                                  "TRANSACTION DETECTED"}

                                {payment.status ===
                                  "confirmed" &&
                                  "PAYMENT CONFIRMED"}

                                {payment.status ===
                                  "failed" &&
                                  "PAYMENT FAILED"}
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
                </div>
              )}

              {/* ==================================================
                  STEP 5
              ================================================== */}

              {step === 5 && (
                <div>
                  <div className="mx-auto max-w-xl text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F5E900] text-[#003B73]">
                      <Check
                        size={34}
                        strokeWidth={3}
                      />
                    </div>

                    <div className="mt-7 text-[9px] font-black tracking-[0.2em] text-[#0057A8]">
                      APPLICATION CONFIRMED
                    </div>

                    <h3 className="mt-3 text-4xl font-black leading-[0.9] tracking-[-0.07em] text-[#003B73]">
                      YOU&apos;RE IN
                      <br />
                      THE QUEUE.
                    </h3>

                    <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-[#003B73]/50">
                      Your application and payment have
                      been recorded. Keep your application
                      ID for your records.
                    </p>
                  </div>

                  <div className="mx-auto mt-10 max-w-xl border border-[#003B73]/15">
                    <div className="border-b border-[#003B73]/10 bg-[#F4F4F0] px-5 py-4">
                      <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                        APPLICATION ID
                      </div>

                      <div className="mt-2 font-mono text-sm font-black text-[#003B73]">
                        {applicationId || "PENDING"}
                      </div>
                    </div>

                    <div className="px-5">
                      <SummaryRow
                        label="APPLICATION"
                        value={formatNaira(requestedNgn)}
                      />

                      <SummaryRow
                        label="$DNGT REQUESTED"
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

                  <div className="mx-auto mt-5 max-w-xl border border-[#003B73]/10 bg-[#003B73] p-6 text-white">
                    <div className="text-[8px] font-black tracking-[0.18em] text-[#F5E900]">
                      WHAT HAPPENS NEXT
                    </div>

                    <div className="mt-5 space-y-4">
                      <div className="flex gap-4">
                        <span className="text-[9px] font-black text-[#F5E900]">
                          01
                        </span>

                        <div>
                          <div className="text-sm font-black">
                            APPLICATION WINDOW CLOSES
                          </div>

                          <p className="mt-1 text-xs leading-5 text-white/45">
                            Final demand is recorded.
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <span className="text-[9px] font-black text-[#F5E900]">
                          02
                        </span>

                        <div>
                          <div className="text-sm font-black">
                            ALLOCATION IS CALCULATED
                          </div>

                          <p className="mt-1 text-xs leading-5 text-white/45">
                            The 2B $DNGT Meme IPO allocation
                            is distributed according to the
                            published allocation rules.
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <span className="text-[9px] font-black text-[#F5E900]">
                          03
                        </span>

                        <div>
                          <div className="text-sm font-black">
                            $DNGT DISTRIBUTION
                          </div>

                          <p className="mt-1 text-xs leading-5 text-white/45">
                            Your allocation and distribution
                            status will appear in your account.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================================================
                  ERROR
              ================================================== */}

              {error && (
                <div className="mt-8 border-l-2 border-red-500 bg-red-50 px-4 py-4 text-xs font-medium leading-5 text-red-700">
                  {error}
                </div>
              )}

              {/* ==================================================
                  NAVIGATION BUTTONS
              ================================================== */}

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
                      className="inline-flex items-center justify-center gap-3 bg-[#003B73] px-7 py-4 text-[9px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {step === 1 &&
                        "CONTINUE TO APPLICATION"}

                      {step === 2 &&
                        "CONNECT WALLET"}

                      {step === 3 &&
                        "CONTINUE TO PAYMENT"}

                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ====================================================
              SIDEBAR
          ==================================================== */}

          <aside className="space-y-3 lg:sticky lg:top-[100px] lg:self-start">
            <div className="border border-[#003B73]/10 bg-[#003B73] p-6 text-white">
              <div className="mb-5 flex items-center gap-3 text-[9px] font-black tracking-[0.22em] text-white">
                <span className="h-[2px] w-7 bg-[#F5E900]" />
                YOUR APPLICATION
              </div>

              <div className="space-y-0">
                <SummaryRow
                  label="MAX / WALLET"
                  value="₦10M"
                  dark
                />

                <SummaryRow
                  label="IPO ALLOCATION"
                  value="2B $DNGT"
                  dark
                />

                <SummaryRow
                  label="NETWORK"
                  value="BASE"
                  dark
                />

                <SummaryRow
                  label="PAYMENT"
                  value="USDC"
                  dark
                />
              </div>
            </div>

            <div className="border border-[#003B73]/10 bg-white p-6">
              <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.16em] text-[#0057A8]">
                <ShieldCheck size={13} />
                IMPORTANT
              </div>

              <p className="mt-4 text-xs leading-5 text-[#003B73]/50">
                $DNGT is an independent meme token
                concept inspired by the Dangote Refinery IPO.
                It is not a Dangote Refinery share and is not
                issued by Dangote.
              </p>
            </div>

            <div className="border border-[#003B73]/10 bg-[#F5E900] p-6 text-[#003B73]">
              <div className="text-[8px] font-black tracking-[0.16em]">
                PAYMENT OPTIONS
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#003B73]/15 pb-3">
                  <span className="text-[9px] font-black">
                    CRYPTO
                  </span>

                  <span className="text-[7px] font-black tracking-[0.12em]">
                    AVAILABLE
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-[#003B73]/15 pb-3">
                  <span className="text-[9px] font-black">
                    BANK
                  </span>

                  <span className="text-[7px] font-black tracking-[0.12em]">
                    SOON
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black">
                    CARD
                  </span>

                  <span className="text-[7px] font-black tracking-[0.12em]">
                    SOON
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* ========================================================
          LEGAL / REGULATORY
      ======================================================== */}

      <section className="border-t border-[#003B73]/10 bg-white">
        <div className="mx-auto max-w-[1100px] px-5 py-14 md:px-8">
          <div className="grid gap-8 md:grid-cols-[0.35fr_0.65fr]">
            <div>
              <SectionLabel>
                BEFORE YOU APPLY
              </SectionLabel>

              <h2 className="text-3xl font-black leading-[0.88] tracking-[-0.06em] text-[#003B73]">
                READ THE
                <br />
                <span className="text-[#0057A8]">
                  DETAILS.
                </span>
              </h2>
            </div>

            <div className="space-y-5 text-sm leading-7 text-[#003B73]/55">
              <p>
                $DNGT is an independent digital asset
                concept. Participation in the application
                does not constitute a purchase of Dangote
                Refinery shares.
              </p>

              <p>
                The proposed $DNGT offering structure,
                payment arrangements, custody arrangements,
                allocation process and distribution mechanics
                are subject to the applicable legal,
                regulatory and operational requirements.
              </p>

              <p>
                Crypto payments are intended to use USDC on
                Base. Bank transfer and card payments are
                planned payment options but are not currently
                available.
              </p>

              <div className="border-l-2 border-[#F5E900] pl-5">
                <div className="text-[8px] font-black tracking-[0.16em] text-[#003B73]">
                  REGULATORY NOTE
                </div>

                <p className="mt-2 text-xs leading-5 text-[#003B73]/45">
                  The project will operate its offering and
                  payment structure subject to the applicable
                  Nigerian regulatory framework. The relevant
                  regulatory position and required
                  registrations, approvals or exemptions must
                  be established before public solicitation or
                  collection of funds.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          FOOTER
      ======================================================== */}

      <footer className="bg-[#003B73] text-white">
        <div className="mx-auto max-w-[1500px] px-5 py-12 md:px-8">
          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div>
              <Image
                src="/dngt-footer-logo.png"
                alt="DNGT"
                width={150}
                height={150}
                className="h-auto w-[95px] object-contain"
              />

              <p className="mt-5 max-w-xs text-[10px] leading-5 text-white/35">
                The internet meets the capital markets.
                $DNGT is an independent meme token concept.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-10 gap-y-4 text-[8px] font-black tracking-[0.14em] text-white/45">
              <a
                href="/"
                className="transition hover:text-white"
              >
                HOME
              </a>

              <a
                href="/login"
                className="transition hover:text-white"
              >
                LOGIN
              </a>

              <a
                href="#"
                className="transition hover:text-white"
              >
                LEGAL
              </a>

              <a
                href="#"
                className="transition hover:text-white"
              >
                PRIVACY
              </a>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-[7px] font-black tracking-[0.14em] text-white/25">
            © 2026 DNGT. INDEPENDENT DIGITAL ASSET
            CONCEPT.
          </div>
        </div>
      </footer>
    </main>
  );
}