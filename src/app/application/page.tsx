"use client";

import Link from "next/link";
import Image from "next/image";

import {
  useEffect,
  useMemo,
  useState,
  useRef,
  useSyncExternalStore,
} from "react";

import {
  LayoutDashboard,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";

import { appKit } from "@/lib/web3/appkit";

import {
  useAccount,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";

import { dngtChain } from "@/lib/web3/config";
import { parseUnits } from "viem";

type QuoteResponse = {
  success?: boolean;
  error?: string;
  quote?: PurchaseQuote;
};

type PaymentSession = {
  id: string;
  quoteId: string;
  walletAddress: string;
  network: string;
  tokenSymbol: string;
  tokenContract: `0x${string}`;
  expectedAmountUsdc: number | string;
  recipientAddress: `0x${string}`;
  status: string;
};

type PaymentResponse = {
  success?: boolean;
  error?: string;
  payment?: PaymentSession;
};

const USDC_ABI = [
  {
    type: "function",
    name: "transfer",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "value", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
] as const;

const TOKEN_PRICE_NGN = 5.25;
const MINIMUM_PURCHASE_NGN = 5_250;
const MAX_PRIMARY_PURCHASE_NGN = 10_762_500_000;
const DISPLAY_USDC_NGN_RATE = 1330;
const FX_REFRESH_MS = 30_000;

const NGN_QUICK_AMOUNTS = [5_250, 25_000, 50_000, 100_000, 250_000, 500_000];
const USDC_QUICK_AMOUNTS = [5, 50, 100, 1_000, 5_000, 10_000];

function formatNaira(value: number) {
  return new Intl.NumberFormat("en-NG", { maximumFractionDigits: 2 }).format(value);
}

function formatUSDC(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 }).format(value);
}

function formatTokens(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
}

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function isValidNumericInput(value: string) {
  return /^\d*\.?\d*$/.test(value);
}

export default function ApplicationPage() {
  const [inputMode, setInputMode] = useState<InputMode>("NGN");
  const [inputValue, setInputValue] = useState("");
  const [fxRate, setFxRate] = useState(DISPLAY_USDC_NGN_RATE);
  const [fxLoading, setFxLoading] = useState(false);
  const [quote, setQuote] = useState<PurchaseQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState("");
  const [showReview, setShowReview] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [notice, setNotice] = useState("");
  const [paymentComplete, setPaymentComplete] = useState(false);
  const mounted = useSyncExternalStore(
  () => () => {},
  () => true,
  () => false,
);
const [mobileMenu, setMobileMenu] = useState(false);

  const { address, isConnected, chainId } = useAccount();
  const { switchChain, isPending: switchingChain } = useSwitchChain();

  const {
    writeContractAsync,
    isPending: walletPaymentPending,
  } = useWriteContract();

  const [paymentSession, setPaymentSession] =
    useState<PaymentSession | null>(null);

  const [paymentTxHash, setPaymentTxHash] =
    useState<`0x${string}` | undefined>();

  const [verifyingPayment, setVerifyingPayment] =
    useState(false);

  const verificationInFlight = useRef(false);

  const {
    isLoading: transactionConfirming,
    isSuccess: transactionConfirmed,
    isError: transactionFailed,
    error: transactionReceiptError,
  } = useWaitForTransactionReceipt({
    hash: paymentTxHash,
  });


  useEffect(() => {
    let cancelled = false;

    async function loadFx() {
      try {
        setFxLoading(true);
        const response = await fetch("/api/fx/usdc-ngn", { cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load FX rate.");
        const data = await response.json();
        const rate = Number(data?.rate ?? data?.fxRate ?? data?.ngnPerUsdc);

        if (!cancelled && Number.isFinite(rate) && rate > 0) {
          setFxRate(rate);
        }
      } catch {
        // Keep display fallback.
      } finally {
        if (!cancelled) setFxLoading(false);
      }
    }

    loadFx();
    const interval = window.setInterval(loadFx, FX_REFRESH_MS);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  const numericInput = Number(inputValue) || 0;

  const nairaAmount = useMemo(
    () =>
      inputMode === "NGN"
        ? numericInput
        : numericInput * fxRate,
    [inputMode, numericInput, fxRate],
  );

  const tokenAmount = useMemo(
    () => (nairaAmount ? nairaAmount / TOKEN_PRICE_NGN : 0),
    [nairaAmount],
  );

  const belowMinimum =
    numericInput > 0 && nairaAmount < MINIMUM_PURCHASE_NGN;

  const aboveMaximum = nairaAmount > MAX_PRIMARY_PURCHASE_NGN;

  const canContinue =
    numericInput > 0 &&
    !belowMinimum &&
    !aboveMaximum &&
    fxRate > 0;

  const wrongNetwork =
    mounted && isConnected && chainId !== dngtChain.id;

  const paymentConfirmed =
    paymentSession?.status === "CONFIRMED";

  const paymentAlreadySubmitted =
    paymentSession?.status === "SUBMITTED" ||
    paymentSession?.status === "VERIFYING";

  useEffect(() => {
    if (mounted && isConnected && address && quote) {
      setShowReview(true);
      setPaymentError("");
    }
  }, [mounted, isConnected, address, quote]);

  function handleModeChange(mode: InputMode) {
    if (mode === inputMode) return;

    if (numericInput > 0) {
      setInputValue(
        mode === "USDC"
          ? (nairaAmount / fxRate).toFixed(2)
          : Math.round(nairaAmount).toString(),
      );
    }

    setInputMode(mode);
    setQuote(null);
    setQuoteError("");
    setPaymentError("");
    setNotice("");
    setShowReview(false);
  }

  function handleInputChange(value: string) {
    if (!isValidNumericInput(value)) return;

    setInputValue(value);
    setQuote(null);
    setQuoteError("");
    setPaymentError("");
    setNotice("");
    setShowReview(false);
  }

  function handleQuickAmount(amount: number) {
    setInputValue(amount.toString());
    setQuote(null);
    setQuoteError("");
    setPaymentError("");
    setNotice("");
    setShowReview(false);
  }

  async function handleGetStarted() {
    if (!canContinue || quoteLoading) return;

    setQuoteLoading(true);
    setQuoteError("");
    setPaymentError("");
    setNotice("");
    setShowReview(false);
    setPaymentSession(null);
    setPaymentTxHash(undefined);
    verificationInFlight.current = false;

    try {
      const response = await fetch("/api/purchases/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          inputMode,
          inputAmount: numericInput,
        }),
      });

      const data: QuoteResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to create purchase quote.",
        );
      }

      if (!data.quote) {
        throw new Error("Purchase quote was not returned.");
      }

      setQuote(data.quote);

      if (isConnected && address) {
        setShowReview(true);
      } else {
        await appKit.open();
      }
    } catch (error) {
      setQuoteError(
        error instanceof Error
          ? error.message
          : "Unable to create purchase quote.",
      );
    } finally {
      setQuoteLoading(false);
    }
  }

  async function createPaymentSession() {
    if (!quote) return;

    if (!mounted || !isConnected || !address) {
      setPaymentError("Connect your wallet first.");
      return;
    }

    if (chainId !== dngtChain.id) {
      setPaymentError(
        `Switch to ${dngtChain.name} before continuing.`,
      );
      return;
    }

    setPaymentLoading(true);
    setPaymentError("");
    setNotice("");
    setPaymentSession(null);
    setPaymentTxHash(undefined);
    verificationInFlight.current = false;

    try {
      const response = await fetch(
        "/api/purchases/payment",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            quoteId: quote.id,
            walletAddress: address,
          }),
        },
      );

      const data: PaymentResponse =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Unable to create payment session.",
        );
      }

      if (!data.payment) {
        throw new Error(
          "Payment session was not returned.",
        );
      }

      const session = data.payment;

      if (
        session.status === "CONFIRMED"
      ) {
        setPaymentSession(session);
        setNotice(
          "This payment has already been confirmed.",
        );
        return;
      }

      if (
        session.status === "SUBMITTED" ||
        session.status === "VERIFYING"
      ) {
        setPaymentSession(session);
        setNotice(
          "This payment has already been submitted. We are verifying it.",
        );
        return;
      }

      setPaymentSession(session);

      const amount = parseUnits(
        String(session.expectedAmountUsdc),
        6,
      );

      console.log("DNGT PAYMENT AMOUNT DEBUG", {
  wallet: address,
  expectedAmountUsdc: session.expectedAmountUsdc,
  parsedAmount: amount.toString(),
  tokenContract: session.tokenContract,
  recipient: session.recipientAddress,
  chainId: dngtChain.id,
});

      setNotice(
        "Confirm the USDC transfer in your wallet.",
      );

      const hash = await writeContractAsync({
        address: session.tokenContract,
        abi: USDC_ABI,
        functionName: "transfer",
        args: [
          session.recipientAddress,
          amount,
        ],
        chainId: dngtChain.id,
      });

      setPaymentTxHash(hash);

      setNotice(
        "Transaction submitted. Waiting for blockchain confirmation...",
      );
    } catch (error) {
      const err = error as {
        shortMessage?: string;
        message?: string;
        code?: number | string;
      };

      const message =
        err.shortMessage ||
        err.message ||
        "";

      const rejected =
        err.code === 4001 ||
        message.toLowerCase().includes("user rejected") ||
        message.toLowerCase().includes("user denied") ||
        message.toLowerCase().includes("user cancelled") ||
        message.toLowerCase().includes("user canceled") ||
        message.toLowerCase().includes("denied transaction");

      if (rejected) {
        setPaymentError("Transaction cancelled.");
        setNotice("");
      } else {
        setPaymentError(
          message || "Unable to start USDC payment.",
        );
      }
    } finally {
      setPaymentLoading(false);
    }
  }

  useEffect(() => {
    if (
      !transactionFailed ||
      !paymentTxHash ||
      verifyingPayment
    ) {
      return;
    }

    setPaymentError(
      transactionReceiptError?.message ||
        "The USDC transaction failed or was reverted.",
    );
    setNotice("");
  }, [
    transactionFailed,
    paymentTxHash,
    transactionReceiptError,
    verifyingPayment,
  ]);

  useEffect(() => {
    if (
      !transactionConfirmed ||
      !paymentTxHash ||
      !paymentSession ||
      verifyingPayment
    ) {
      return;
    }

    const session = paymentSession;
    const transactionHash = paymentTxHash;

    let cancelled = false;

    async function verifyPayment() {
      setVerifyingPayment(true);
      setPaymentError("");
      setNotice("Transaction confirmed. Verifying payment...");

      try {
        const response = await fetch(
          "/api/purchases/payment/verify",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
              paymentId: session.id,
              transactionHash,
            }),
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Payment verification failed.",
          );
        }

        if (!cancelled) {
          const tokenAmount = Number(
            data.settlement?.tokenAmount ??
              quote?.tokenAmount ??
              0,
          );

          setNotice(
            `Payment confirmed. ${formatTokens(
              tokenAmount,
            )} $DNGT has been credited and locked.`,
          );

          setPaymentComplete(true);
        }
      } catch (error) {
        if (!cancelled) {
          setPaymentError(
            error instanceof Error
              ? error.message
              : "Unable to verify payment.",
          );
        }
      } finally {
        if (!cancelled) {
          setVerifyingPayment(false);
        }
      }
    }

    verifyPayment();

    return () => {
      cancelled = true;
    };
  }, [
    transactionConfirmed,
    paymentTxHash,
    paymentSession,
    quote,
  ]);

  function closeReview() {
    if (
      paymentLoading ||
      walletPaymentPending ||
      transactionConfirming ||
      verifyingPayment
    ) {
      return;
    }

    setShowReview(false);
    setPaymentError("");
    setNotice("");
  }

  const paymentBusy =
    paymentLoading ||
    walletPaymentPending ||
    transactionConfirming ||
    verifyingPayment;

  const quickAmounts =
    inputMode === "NGN" ? NGN_QUICK_AMOUNTS : USDC_QUICK_AMOUNTS;

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#F4F4F0] text-[#003B73]">
      <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-8">

          {/* LOGO */}
          <Link
            href="/"
            className="flex shrink-0 items-center"
            onClick={() => setMobileMenu(false)}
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

            <Link
              href="/dashboard"
              className="relative py-2 text-[9px] font-black uppercase tracking-[0.14em] text-[#003B73]/60 transition hover:text-[#003B73]"
            >
              OVERVIEW
            </Link>

            <Link
              href="/application"
              className="relative py-2 text-[9px] font-black uppercase tracking-[0.14em] text-[#003B73]"
            >
              GET $DNGT

              <span className="absolute -bottom-1 left-0 h-[2px] w-full bg-[#F5E900]" />
            </Link>

            <Link
              href="/tokenomics"
              className="relative py-2 text-[9px] font-black uppercase tracking-[0.14em] text-[#003B73]/60 transition hover:text-[#003B73]"
            >
              TOKENOMICS
            </Link>

            <Link
              href="/dashboard/airdrop"
              className="relative py-2 text-[9px] font-black uppercase tracking-[0.14em] text-[#003B73]/60 transition hover:text-[#003B73]"
            >
              AIRDROP
            </Link>

            <Link
              href="/merch"
              className="relative flex items-center gap-1.5 py-2 text-[9px] font-black uppercase tracking-[0.14em] text-[#003B73]/60 transition hover:text-[#003B73]"
            >
              <ShoppingBag size={13} strokeWidth={2.5} />
              MERCH
            </Link>

          </nav>

          {/* DESKTOP RIGHT */}
          <div className="hidden items-center gap-3 md:flex">

            <Link
              href="/dashboard"
              className="border border-[#003B73]/10 bg-[#F4F4F0] px-4 py-3 text-[8px] font-black uppercase tracking-[0.14em] text-[#003B73] transition hover:border-[#003B73]/30 hover:bg-white"
            >
              DASHBOARD
            </Link>

          </div>

          {/* MOBILE RIGHT */}
          <div className="flex items-center gap-2 md:hidden">

            <Link
              href="/dashboard"
              className="flex h-10 items-center border border-[#003B73]/10 bg-[#F4F4F0] px-3 text-[8px] font-black uppercase tracking-[0.12em] text-[#003B73]"
            >
              DASHBOARD
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenu((value) => !value)}
              className="flex h-10 w-10 items-center justify-center border border-[#003B73]/10 text-[#003B73] transition hover:bg-[#F4F4F0]"
              aria-label="Toggle navigation menu"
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

        {/* MOBILE MENU */}
        {mobileMenu && (
          <div className="border-t border-[#003B73]/10 bg-white px-5 py-5 md:hidden">

            <nav className="space-y-1">

              <Link
                href="/dashboard"
                onClick={() => setMobileMenu(false)}
                className="flex items-center gap-3 border-b border-[#003B73]/5 px-3 py-4 text-[9px] font-black uppercase tracking-[0.14em] text-[#003B73]/65 transition hover:bg-[#F4F4F0]"
              >
                <LayoutDashboard size={15} />
                OVERVIEW
              </Link>

              <Link
                href="/application"
                onClick={() => setMobileMenu(false)}
                className="flex items-center gap-3 border-b border-[#003B73]/5 bg-[#F4F4F0] px-3 py-4 text-[9px] font-black uppercase tracking-[0.14em] text-[#003B73]"
              >
                <Package size={15} />
                GET $DNGT

                <span className="ml-auto h-2 w-2 bg-[#F5E900]" />
              </Link>

              <Link
                href="/tokenomics"
                onClick={() => setMobileMenu(false)}
                className="flex items-center gap-3 border-b border-[#003B73]/5 px-3 py-4 text-[9px] font-black uppercase tracking-[0.14em] text-[#003B73]/65 transition hover:bg-[#F4F4F0]"
              >
                <ShieldCheck size={15} />
                TOKENOMICS
              </Link>

              <Link
                href="/dashboard/airdrop"
                onClick={() => setMobileMenu(false)}
                className="flex items-center gap-3 border-b border-[#003B73]/5 px-3 py-4 text-[9px] font-black uppercase tracking-[0.14em] text-[#003B73]/65 transition hover:bg-[#F4F4F0]"
              >
                <Sparkles size={15} />
                AIRDROP
              </Link>

              <Link
                href="/merch"
                onClick={() => setMobileMenu(false)}
                className="flex items-center gap-3 border-b border-[#003B73]/5 px-3 py-4 text-[9px] font-black uppercase tracking-[0.14em] text-[#003B73]/65 transition hover:bg-[#F4F4F0]"
              >
                <ShoppingBag size={15} />
                MERCH
              </Link>

            </nav>

          </div>
        )}
      </header>

      <div className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8 md:py-12">
        <div className="mx-auto mb-10 max-w-3xl text-center md:mb-12">
          <p className="mb-3 text-[10px] font-black uppercase tracking-[0.25em] text-[#0057A8]">
            $DNGT PRIMARY SALE
          </p>
          <h1 className="text-5xl font-black uppercase leading-[0.85] tracking-[-0.07em] md:text-7xl">
            GET YOUR
            <br />
            <span className="text-[#0057A8]">$DNGT.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm font-medium leading-6 text-[#003B73]/60 md:text-base">
            Pick your amount. Choose how you want to pay. Get your $DNGT.
          </p>
        </div>

        <section className="mx-auto w-full max-w-3xl border border-[#003B73]/10 bg-white">
          <div className="border-b border-[#003B73]/10 px-5 py-4 md:px-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#003B73]/35">
                  STEP 01
                </p>
                <h2 className="mt-1 text-lg font-black uppercase tracking-[-0.03em]">
                  Choose your amount
                </h2>
              </div>
              <div className="hidden text-right sm:block">
                <p className="text-[8px] font-black uppercase tracking-[0.15em] text-[#003B73]/30">
                  PRIMARY PRICE
                </p>
                <p className="font-mono text-xs font-black">₦5.25</p>
              </div>
            </div>
          </div>

          <div className="p-5 md:p-7">
            <div className="border border-[#003B73] bg-[#F4F4F0] p-5 md:p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#003B73]/40">
                    YOU PAY
                  </p>
                  <p className="mt-1 text-xs font-bold text-[#003B73]/50">
                    Choose your currency
                  </p>
                </div>

                <div className="flex w-full border-2 border-[#003B73] bg-white sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleModeChange("NGN")}
                    className={`flex-1 px-6 py-3 text-[10px] font-black uppercase sm:flex-none ${
                      inputMode === "NGN"
                        ? "bg-[#003B73] text-white"
                        : "text-[#003B73]"
                    }`}
                  >
                    ₦ NGN
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange("USDC")}
                    className={`flex-1 px-6 py-3 text-[10px] font-black uppercase sm:flex-none ${
                      inputMode === "USDC"
                        ? "bg-[#003B73] text-white"
                        : "text-[#003B73]"
                    }`}
                  >
                    USDC
                  </button>
                </div>
              </div>

              <div className="mt-7 flex min-w-0 items-end gap-3">
                <span className="shrink-0 text-3xl font-black md:text-4xl">
                  {inputMode === "NGN" ? "₦" : "$"}
                </span>
                <input
                  value={inputValue}
                  onChange={(event) => handleInputChange(event.target.value)}
                  inputMode="decimal"
                  placeholder={inputMode === "NGN" ? "5,250" : "5"}
                  className="min-w-0 flex-1 bg-transparent text-4xl font-black tracking-[-0.06em] outline-none placeholder:text-[#003B73]/15 md:text-5xl"
                />
                {inputMode === "USDC" && (
                  <span className="shrink-0 pb-2 text-xs font-black uppercase text-[#003B73]/40">
                    USDC
                  </span>
                )}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-6">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => handleQuickAmount(amount)}
                    className="border border-[#003B73]/10 bg-white px-2 py-2 text-[9px] font-black transition hover:border-[#003B73]/30"
                  >
                    {inputMode === "NGN"
                      ? `₦${formatNaira(amount)}`
                      : `$${formatUSDC(amount)}`}
                  </button>
                ))}
              </div>

              <div className="mt-5 border-t border-[#003B73]/10 pt-4">
                <div className="flex justify-between gap-4">
                  <span className="text-[9px] font-black uppercase tracking-[0.12em] text-[#003B73]/35">
                    ≈ NGN VALUE
                  </span>
                  <span className="font-mono text-xs font-bold">
                    ₦{formatNaira(nairaAmount)}
                  </span>
                </div>
                <div className="mt-2 flex justify-between gap-4">
                  <span className="text-[9px] font-black uppercase tracking-[0.12em] text-[#003B73]/35">
                    YOU GET
                  </span>
                  <span className="font-mono text-xs font-black text-[#0057A8]">
                    {formatTokens(tokenAmount)} $DNGT
                  </span>
                </div>
                <p className="mt-3 text-[8px] font-bold uppercase tracking-[0.08em] text-[#003B73]/25">
                  {fxLoading
                    ? "Updating rate..."
                    : `1 USDC ≈ ₦${formatNaira(fxRate)}`}
                </p>
              </div>
            </div>

            {belowMinimum && (
              <p className="mt-4 text-[10px] font-bold text-[#003B73]/60">
                Minimum purchase is ₦5,250.
              </p>
            )}

            {aboveMaximum && (
              <p className="mt-4 text-[10px] font-bold text-red-600">
                Maximum primary purchase is ₦10.7625B.
              </p>
            )}

            {quoteError && (
              <p className="mt-4 text-[10px] font-bold text-red-600">
                {quoteError}
              </p>
            )}

            <button
              type="button"
              disabled={!canContinue || quoteLoading}
              onClick={handleGetStarted}
              className="mt-5 w-full bg-[#003B73] px-6 py-4 text-sm font-black uppercase tracking-[0.08em] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {quoteLoading ? "CREATING QUOTE..." : "GET STARTED"}
            </button>

            <p className="mt-4 text-center text-[8px] font-bold uppercase tracking-[0.1em] text-[#003B73]/25">
              Your tokens are issued immediately and locked until October 13.
            </p>
          </div>
        </section>

        <div className="mx-auto mt-6 grid max-w-3xl grid-cols-3 border border-[#003B73]/10 bg-white">
          <div className="border-r border-[#003B73]/10 p-4 text-center">
            <p className="text-lg font-black">4.1B</p>
            <p className="mt-1 text-[7px] font-black uppercase tracking-[0.12em] text-[#003B73]/35">
              TOTAL SUPPLY
            </p>
          </div>
          <div className="border-r border-[#003B73]/10 p-4 text-center">
            <p className="text-lg font-black">₦5.25</p>
            <p className="mt-1 text-[7px] font-black uppercase tracking-[0.12em] text-[#003B73]/35">
              PRIMARY PRICE
            </p>
          </div>
          <div className="p-4 text-center">
            <p className="text-lg font-black">OCT 13</p>
            <p className="mt-1 text-[7px] font-black uppercase tracking-[0.12em] text-[#003B73]/35">
              TRADING
            </p>
          </div>
        </div>

        <div className="mx-auto mt-6 max-w-3xl border-l-4 border-[#F5E900] bg-[#F5E900]/20 px-5 py-4">
          <p className="text-[9px] font-black uppercase tracking-[0.12em]">
            $DNGT IS NOT DANGOTE.
          </p>
          <p className="mt-2 text-[9px] font-medium leading-4 text-[#003B73]/55">
            $DNGT is an independent meme token inspired by the Dangote Refinery IPO.
            It is not a Dangote Refinery share and is not issued by Dangote.
          </p>
        </div>
      </div>

    {showReview && quote && (
      <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#003B73]/65 p-4 backdrop-blur-[2px]">
        <div className="my-8 w-full max-w-xl border border-[#003B73]/15 bg-[#F4F4F0] shadow-[0_18px_50px_rgba(0,59,115,0.18)]">

          {/* HEADER */}
          <div className="flex items-center justify-between border-b border-[#003B73]/10 bg-white px-6 py-5 md:px-7">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#0057A8]">
                STEP 02
              </p>

              <h2 className="mt-1 text-2xl font-black uppercase tracking-[-0.045em] text-[#003B73] md:text-3xl">
                Review Purchase
              </h2>
            </div>

            <button
              type="button"
              onClick={closeReview}
              className="flex h-10 w-10 items-center justify-center border border-[#003B73]/10 bg-[#F4F4F0] text-lg font-black text-[#003B73] transition hover:bg-[#F5E900]"
            >
              ×
            </button>
          </div>

          {/* BODY */}
          <div className="p-6 md:p-7">

            {/* PURCHASE SUMMARY */}
            <div className="border border-[#003B73]/10 bg-white">

              <div className="grid grid-cols-2">

                {/* YOU PAY */}
                <div className="border-r border-[#003B73]/10 p-5">
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#003B73]/35">
                    YOU PAY
                  </p>

                  <p className="mt-3 text-2xl font-black leading-none tracking-[-0.05em] text-[#003B73]">
                    {inputMode === "NGN"
                      ? `₦${formatNaira(quote.amountNgn)}`
                      : `${formatUSDC(quote.amountUsdc)} USDC`}
                  </p>
                </div>

                {/* YOU GET */}
                <div className="p-5">
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#003B73]/35">
                    YOU GET
                  </p>

                  <p className="mt-3 text-2xl font-black leading-none tracking-[-0.05em] text-[#0057A8]">
                    {formatTokens(quote.tokenAmount)}
                  </p>

                  <p className="mt-2 text-[9px] font-black uppercase tracking-[0.12em] text-[#003B73]/30">
                    $DNGT
                  </p>
                </div>
              </div>

              {/* DETAILS */}
              <div className="border-t border-[#003B73]/10">

                <div className="flex items-center justify-between border-b border-[#003B73]/10 px-5 py-3.5">
                  <span className="text-[9px] font-black uppercase tracking-[0.15em] text-[#003B73]/35">
                    TOKEN PRICE
                  </span>

                  <span className="text-[10px] font-black">
                    ₦{formatNaira(quote.tokenPriceNgn)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-[#003B73]/10 px-5 py-3.5">
                  <span className="text-[9px] font-black uppercase tracking-[0.15em] text-[#003B73]/35">
                    TOKEN STATUS
                  </span>

                  <span className="text-[10px] font-black uppercase text-[#0057A8]">
                    LOCKED UNTIL OCT 13
                  </span>
                </div>

                <div className="flex items-center justify-between px-5 py-3.5">
                  <span className="text-[9px] font-black uppercase tracking-[0.15em] text-[#003B73]/35">
                    QUOTE STATUS
                  </span>

                  <span className="text-[10px] font-black uppercase">
                    {quote.status}
                  </span>
                </div>

              </div>
            </div>

            {/* PAYMENT WALLET */}
            <div className="mt-6">

              <p className="mb-2 text-[9px] font-black uppercase tracking-[0.18em] text-[#003B73]/35">
                PAYMENT WALLET
              </p>

              {!mounted ? (
                <div className="h-[72px] border border-[#003B73]/10 bg-white" />

              ) : !isConnected || !address ? (

                <button
                  type="button"
                  onClick={() => appKit.open()}
                  className="group w-full border border-[#003B73]/10 bg-white px-5 py-4 text-left transition hover:border-[#003B73]/30 hover:bg-[#F4F4F0]"
                >
                  <p className="text-xs font-black uppercase">
                    Connect Wallet
                  </p>

                  <p className="mt-1 text-[9px] font-medium text-[#003B73]/40">
                    Select your preferred wallet
                  </p>
                </button>

              ) : wrongNetwork ? (

                <div className="border border-[#003B73]/10 bg-[#F5E900]/20 p-4">

                  <p className="text-xs font-black uppercase">
                    Wrong Network
                  </p>

                  <p className="mt-1 text-[9px] font-medium text-[#003B73]/50">
                    Switch to {dngtChain.name}
                  </p>

                  <button
                    type="button"
                    disabled={switchingChain}
                    onClick={() =>
                      switchChain({
                        chainId: dngtChain.id,
                      })
                    }
                    className="mt-3 w-full bg-[#003B73] px-5 py-3 text-[9px] font-black uppercase tracking-[0.1em] text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                  >
                    {switchingChain
                      ? "SWITCHING..."
                      : "SWITCH NETWORK"}
                  </button>

                </div>

              ) : (

                <div className="flex items-center justify-between border border-[#003B73]/10 bg-white px-5 py-4">

                  <div>
                    <p className="font-mono text-sm font-black">
                      {shortenAddress(address)}
                    </p>

                    <p className="mt-1 text-[8px] font-black uppercase tracking-[0.15em] text-[#0057A8]">
                      {dngtChain.name}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[8px] font-black uppercase tracking-[0.1em] text-[#003B73]/30">
                      Connected
                    </span>

                    <span className="h-2.5 w-2.5 bg-[#00C853]" />
                  </div>

                </div>
              )}
            </div>

            {/* ERROR */}
            {paymentError && (
              <div className="mt-4 border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-[9px] font-bold leading-4 text-red-600">
                  {paymentError}
                </p>
              </div>
            )}

            {/* NOTICE */}
            {notice && (
              <div className="mt-4 border border-[#0057A8]/15 bg-[#0057A8]/5 px-4 py-3">
                <p className="text-[9px] font-bold leading-4 text-[#0057A8]">
                  {notice}
                </p>
              </div>
            )}

            {/* CTA */}
            <button
              type="button"
              disabled={
                !mounted ||
                !isConnected ||
                !address ||
                wrongNetwork ||
                paymentBusy ||
                paymentConfirmed ||
                paymentAlreadySubmitted
              }
              onClick={createPaymentSession}
              className="mt-5 w-full bg-[#F5E900] px-6 py-4 text-sm font-black uppercase tracking-[0.06em] text-[#003B73] transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[#003B73]/10 disabled:text-[#003B73]/30"
            >
              {paymentLoading
                ? "PREPARING PAYMENT..."
                : walletPaymentPending
                  ? "CONFIRM IN WALLET..."
                  : transactionConfirming
                    ? "CONFIRMING PAYMENT..."
                    : verifyingPayment
                      ? "VERIFYING PAYMENT..."
                      : paymentConfirmed
                        ? "PAYMENT CONFIRMED"
                        : paymentAlreadySubmitted
                          ? "PAYMENT SUBMITTED"
                          : "CONTINUE TO PAYMENT"}
            </button>

            {/* FOOTER */}
            <div className="mt-4 flex items-center justify-between border-t border-[#003B73]/10 pt-3">
              <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#003B73]/20">
                USDC PAYMENT
              </p>

              <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#003B73]/20">
                {dngtChain.name}
              </p>
            </div>

          </div>
        </div>
      </div>
    )}
    </main>
  );
}
