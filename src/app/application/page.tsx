// src/app/application/page.tsx

"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
  AlertTriangle,
  Check,
  Copy,
} from "lucide-react";


import {
  useAccount,
  useChainId,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { useConnectModal } from "@rainbow-me/rainbowkit";

import { dngtChain } from "@/lib/web3/config";
import { parseUnits } from "viem";
import { createClient } from "@/lib/supabase/client";
import SiteHeader from "@/components/site/site-header";

type InputMode = "NGN" | "USDC";

type PurchaseQuote = {
  id: string;
  quote_reference: string;
  input_mode: InputMode;
  input_amount: number;
  fx_rate_ngn_per_usdc: number;
  amount_ngn: number;
  amount_usdc: number;
  token_price_ngn: number;
  token_amount: number;
  expires_at: string;
  status: string;
};

type ApiPurchaseQuote = {
  id: string;

  quoteReference?: string;
  quote_reference?: string;

  inputMode?: InputMode;
  input_mode?: InputMode;

  inputAmount?: number | string;
  input_amount?: number | string;

  fxRateNgnPerUsdc?: number | string;
  fx_rate_ngn_per_usdc?: number | string;

  amountNgn?: number | string;
  amount_ngn?: number | string;

  amountUsdc?: number | string;
  amount_usdc?: number | string;

  tokenPriceNgn?: number | string;
  token_price_ngn?: number | string;

  tokenAmount?: number | string;
  token_amount?: number | string;

  expiresAt?: string;
  expires_at?: string;

  status: string;
};

type QuoteResponse = {
  success?: boolean;
  error?: string;
  quote?: ApiPurchaseQuote;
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

const DNGT_PAYMENT_NETWORK = "Base Mainnet";
const DNGT_PAYMENT_TOKEN = "USDC — USD Coin";
const DNGT_USDC_ADDRESS =
  "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

const DNGT_TOKEN_ADDRESS =
  "0x888109e603F87a6AC75a0115d54316b3eAe9125d" as `0x${string}`;
const DNGT_TOKEN_SYMBOL = "DNGT";
const DNGT_TOKEN_DECIMALS = 18;
const DNGT_TOKEN_IMAGE = "https://dngt.io/dngt-token-logo.png";

/*
 * The primary-sale minimum is ₦5.25.
 * The USDC minimum is the live USD equivalent.
 */
const MINIMUM_NGN = 5.25;

const MAX_PRIMARY_PURCHASE_NGN = 10_762_500_000;
const FX_REFRESH_MS = 30_000;

const NGN_QUICK_AMOUNTS = [
  25_000,
  50_000,
  100_000,
  250_000,
  500_000,
];

const USDC_QUICK_AMOUNTS = [
  5,
  50,
  100,
  1_000,
  5_000,
  10_000,
];

function formatNaira(value: number) {
  return new Intl.NumberFormat("en-NG", {
    maximumFractionDigits: 2,
  }).format(value);
}

function formatUSDC(value: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 6,
  }).format(value);
}

function formatTokens(value: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value);
}

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function getFriendlyWalletError(error: unknown) {
  const err = error as {
    code?: number | string;
    shortMessage?: string;
    message?: string;
  };

  const code = String(err.code ?? "");
  const message = `${err.shortMessage ?? ""} ${err.message ?? ""}`.toLowerCase();

  if (
    code === "4001" ||
    message.includes("user rejected") ||
    message.includes("user denied") ||
    message.includes("user cancelled") ||
    message.includes("user canceled") ||
    message.includes("denied transaction") ||
    message.includes("rejected the request")
  ) {
    return "The transaction was cancelled in your wallet. Nothing was charged. When you are ready, try again.";
  }

  if (
    message.includes("insufficient funds") ||
    message.includes("insufficient balance") ||
    message.includes("exceeds balance") ||
    message.includes("not enough")
  ) {
    return "Your wallet does not have enough funds for this payment. Make sure you have enough Base USDC for the purchase and a small amount of ETH on Base for the network fee.";
  }

  if (
    message.includes("chain") ||
    message.includes("network") ||
    message.includes("wrong network") ||
    message.includes("unsupported chain")
  ) {
    return "Your wallet is on the wrong network. DNGT purchases use USDC on Base Mainnet. Switch your wallet to Base and try again.";
  }

  if (
    message.includes("wallet is locked") ||
    message.includes("wallet locked")
  ) {
    return "Your wallet is locked. Unlock it and try again.";
  }

  if (
    message.includes("connector") ||
    message.includes("provider") ||
    message.includes("disconnected") ||
    message.includes("no provider")
  ) {
    return "Your wallet connection was interrupted. Reconnect your wallet on Base Mainnet and try again.";
  }

  if (
    message.includes("rpc") ||
    message.includes("timeout") ||
    message.includes("timed out") ||
    message.includes("network request")
  ) {
    return "Your wallet or the Base network did not respond in time. Check your connection, make sure you are on Base Mainnet, and try again.";
  }

  return "We could not complete this step. Your wallet has not been charged unless the transaction was confirmed on Base. Check your wallet and Base network, then try again.";
}

function isValidNumericInput(value: string) {
  return /^\d*\.?\d*$/.test(value);
}

export default function ApplicationPage() {
  const [inputMode, setInputMode] =
    useState<InputMode>("NGN");

  const supabase = useMemo(() => createClient(), []);

  const [inputValue, setInputValue] =
    useState("");

  /*
   * No fixed NGN minimum.
   * The live rate is loaded from the FX endpoint.
   */
  const [fxRate, setFxRate] =
    useState<number | null>(null);

  const [fxLoading, setFxLoading] =
    useState(true);

  const [quote, setQuote] =
    useState<PurchaseQuote | null>(null);

  const [quoteLoading, setQuoteLoading] =
    useState(false);

  const [quoteError, setQuoteError] =
    useState("");

  const [showReview, setShowReview] =
    useState(false);

  const [paymentLoading, setPaymentLoading] =
    useState(false);

  const [paymentError, setPaymentError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [copiedUsdcAddress, setCopiedUsdcAddress] =
    useState(false);

  const [copiedDngtAddress, setCopiedDngtAddress] =
    useState(false);

  const [paymentComplete, setPaymentComplete] =
    useState(false);

  const [showAuthPrompt, setShowAuthPrompt] =
    useState(false);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const { address, isConnected } =
    useAccount();

  const chainId = useChainId();

  const { openConnectModal } =
    useConnectModal();

  const {
    switchChainAsync,
    isPending: switchingChain,
  } = useSwitchChain();

  const [networkSwitchConfirmed, setNetworkSwitchConfirmed] =
    useState(false);

  const [networkSwitchError, setNetworkSwitchError] =
    useState("");

  const previousChainIdRef =
    useRef<number | undefined>(undefined);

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

  const [settlementLoading, setSettlementLoading] =
    useState(false);

  const [settlementTxHash, setSettlementTxHash] =
    useState<`0x${string}` | null>(null);

  const verificationInFlight =
    useRef(false);

  const {
    isLoading: transactionConfirming,
    isSuccess: transactionConfirmed,
    isError: transactionFailed,
    error: transactionReceiptError,
  } = useWaitForTransactionReceipt({
    hash: paymentTxHash,
  });

  /*
   * Live FX
   */
  useEffect(() => {
    let cancelled = false;

    async function loadFx() {
      try {
        setFxLoading(true);

        const response = await fetch(
          "/api/fx/usdc-ngn",
          {
            cache: "no-store",
          },
        );

        if (!response.ok) {
          throw new Error(
            "Unable to load FX rate.",
          );
        }

        const data = await response.json();

        const rate = Number(
          data?.rate ??
            data?.fxRate ??
            data?.ngnPerUsdc,
        );

        if (
          !cancelled &&
          Number.isFinite(rate) &&
          rate > 0
        ) {
          setFxRate(rate);
        }
      } catch {
        /*
         * Do not substitute a fake fixed rate.
         * NGN purchase minimum remains unavailable
         * until a valid live rate is available.
         */
      } finally {
        if (!cancelled) {
          setFxLoading(false);
        }
      }
    }

    loadFx();

    const interval = window.setInterval(
      loadFx,
      FX_REFRESH_MS,
    );

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  const numericInput =
    Number(inputValue) || 0;

  const minimumPurchaseUsd =
  fxRate !== null
    ? MINIMUM_NGN / fxRate
    : null;

  const nairaAmount = useMemo(
    () =>
      inputMode === "NGN"
        ? numericInput
        : fxRate
          ? numericInput * fxRate
          : 0,
    [inputMode, numericInput, fxRate],
  );

  const tokenAmount = useMemo(
    () =>
      nairaAmount
        ? nairaAmount / TOKEN_PRICE_NGN
        : 0,
    [nairaAmount],
  );

const minimumAmount =
  inputMode === "NGN"
    ? MINIMUM_NGN
    : minimumPurchaseUsd;

const belowMinimum =
  numericInput > 0 &&
  (
    minimumAmount === null ||
    numericInput < minimumAmount
  );

const aboveMaximum =
  nairaAmount > MAX_PRIMARY_PURCHASE_NGN;

const canContinue =
  numericInput > 0 &&
  minimumAmount !== null &&
  numericInput >= minimumAmount &&
  !aboveMaximum;

  const wrongNetwork =
    mounted &&
    isConnected &&
    chainId !== dngtChain.id &&
    !networkSwitchConfirmed;

  const paymentConfirmed =
    paymentSession?.status === "CONFIRMED";

  const paymentAlreadySubmitted =
    paymentSession?.status === "SUBMITTED" ||
    paymentSession?.status === "VERIFYING";

  useEffect(() => {
    if (!isConnected) {
      setNetworkSwitchConfirmed(false);
      setNetworkSwitchError("");
      previousChainIdRef.current = undefined;
      return;
    }

    if (chainId === dngtChain.id) {
      setNetworkSwitchConfirmed(true);
      setNetworkSwitchError("");
    } else if (
      previousChainIdRef.current === dngtChain.id
    ) {
      setNetworkSwitchConfirmed(false);
    }

    previousChainIdRef.current = chainId;
  }, [isConnected, chainId]);

  async function handleSwitchToBase() {
    setNetworkSwitchError("");

    try {
      await switchChainAsync({
        chainId: dngtChain.id,
      });

      setNetworkSwitchError("");
      setPaymentError("");
      setNotice("Base Mainnet selected. You can continue to payment.");
    } catch (error) {
      const err = error as {
        shortMessage?: string;
        message?: string;
        code?: number | string;
      };

      const message =
        err.shortMessage ||
        err.message ||
        "Unable to switch your wallet to Base Mainnet.";

      setNetworkSwitchConfirmed(false);
      setNetworkSwitchError(message);
    }
  }

  useEffect(() => {
    if (
      mounted &&
      isConnected &&
      address &&
      quote
    ) {
      setShowReview(true);
      setPaymentError("");
    }
  }, [
    mounted,
    isConnected,
    address,
    quote,
  ]);

  async function copyUsdcAddress() {
    try {
      await navigator.clipboard.writeText(DNGT_USDC_ADDRESS);
      setCopiedUsdcAddress(true);
      window.setTimeout(
        () => setCopiedUsdcAddress(false),
        1800,
      );
    } catch {
      setCopiedUsdcAddress(false);
    }
  }

  function handleModeChange(
    mode: InputMode,
  ) {
    if (mode === inputMode) return;

    if (numericInput > 0) {
      if (mode === "USDC") {
        if (fxRate) {
          setInputValue(
            (nairaAmount / fxRate).toFixed(2),
          );
        }
      } else {
        setInputValue(
          Math.round(nairaAmount).toString(),
        );
      }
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

  setQuoteError("");
  setPaymentError("");
  setNotice("");

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    /*
     * Supabase can return "Auth session missing!"
     * when nobody is logged in.
     *
     * That is NOT a purchase error.
     * It simply means the visitor needs to create
     * an account or log in.
     */
    if (authError) {
      const message = authError.message?.toLowerCase() ?? "";

      if (message.includes("auth session missing")) {
        setShowAuthPrompt(true);
        return;
      }

      throw authError;
    }

    const next = encodeURIComponent("/application");

    /*
     * No account/session:
     * show the Create Account / Login prompt.
     */
    if (!user) {
      setShowAuthPrompt(true);
      return;
    }

    /*
     * Account exists but email is not verified:
     * send them to login/verification.
     */
    if (!user.email_confirmed_at) {
      window.location.href = `/login?verification=required&next=${next}`;
      return;
    }

    /*
     * Authenticated + verified.
     * Continue with the normal purchase quote.
     */
    setQuoteLoading(true);
    setQuoteError("");
    setPaymentError("");
    setNotice("");
    setShowReview(false);
    setPaymentSession(null);
    setPaymentTxHash(undefined);
    setSettlementTxHash(null);
    setPaymentComplete(false);
    setSettlementLoading(false);
    verificationInFlight.current = false;

    const response = await fetch("/api/purchases/quote", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        inputMode,
        inputAmount: numericInput,
      }),
    });

    const data: {
      success?: boolean;
      error?: string;
      quote?: {
        id: string;
        quoteReference?: string;
        quote_reference?: string;
        inputMode?: InputMode;
        input_mode?: InputMode;
        inputAmount?: number | string;
        input_amount?: number | string;
        fxRateNgnPerUsdc?: number | string;
        fx_rate_ngn_per_usdc?: number | string;
        amountNgn?: number | string;
        amount_ngn?: number | string;
        amountUsdc?: number | string;
        amount_usdc?: number | string;
        tokenPriceNgn?: number | string;
        token_price_ngn?: number | string;
        tokenAmount?: number | string;
        token_amount?: number | string;
        expiresAt?: string;
        expires_at?: string;
        status?: string;
      };
    } = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Unable to create purchase quote.",
      );
    }

    if (!data.quote) {
      throw new Error("Purchase quote was not returned.");
    }

    const q = data.quote;

    const normalizedQuote: PurchaseQuote = {
      id: q.id,

      quote_reference:
        q.quote_reference ??
        q.quoteReference ??
        "",

      input_mode:
        q.input_mode ??
        q.inputMode ??
        inputMode,

      input_amount: Number(
        q.input_amount ??
        q.inputAmount ??
        0,
      ),

      fx_rate_ngn_per_usdc: Number(
        q.fx_rate_ngn_per_usdc ??
        q.fxRateNgnPerUsdc ??
        0,
      ),

      amount_ngn: Number(
        q.amount_ngn ??
        q.amountNgn ??
        0,
      ),

      amount_usdc: Number(
        q.amount_usdc ??
        q.amountUsdc ??
        0,
      ),

      token_price_ngn: Number(
        q.token_price_ngn ??
        q.tokenPriceNgn ??
        0,
      ),

      token_amount: Number(
        q.token_amount ??
        q.tokenAmount ??
        0,
      ),

      expires_at:
        q.expires_at ??
        q.expiresAt ??
        "",

      status: q.status ?? "",
    };

    const invalidFields: string[] = [];

    if (!Number.isFinite(normalizedQuote.input_amount)) {
      invalidFields.push("input_amount");
    }

    if (
      !Number.isFinite(
        normalizedQuote.fx_rate_ngn_per_usdc,
      )
    ) {
      invalidFields.push(
        "fx_rate_ngn_per_usdc",
      );
    }

    if (!Number.isFinite(normalizedQuote.amount_ngn)) {
      invalidFields.push("amount_ngn");
    }

    if (!Number.isFinite(normalizedQuote.amount_usdc)) {
      invalidFields.push("amount_usdc");
    }

    if (
      !Number.isFinite(
        normalizedQuote.token_price_ngn,
      )
    ) {
      invalidFields.push("token_price_ngn");
    }

    if (
      !Number.isFinite(
        normalizedQuote.token_amount,
      )
    ) {
      invalidFields.push("token_amount");
    }

    if (invalidFields.length > 0) {
      throw new Error(
        `Purchase quote contains invalid numeric values: ${invalidFields.join(
          ", ",
        )}`,
      );
    }

    setQuote(normalizedQuote);

    if (isConnected && address) {
      setShowReview(true);
    } else {
      openConnectModal?.();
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

    if (
      !mounted ||
      !isConnected ||
      !address
    ) {
      setPaymentError(
        "Connect your wallet first.",
      );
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
    setSettlementTxHash(null);
    setPaymentComplete(false);
    setSettlementLoading(false);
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
          "This payment has already been confirmed. Checking DNGT settlement...",
        );
        await waitForDngtSettlement(session.id);
        return;
      }

      if (
        session.status === "SUBMITTED" ||
        session.status === "VERIFYING"
      ) {
        setPaymentSession(session);
        setNotice(
          "This payment has already been submitted. Checking verification and settlement...",
        );
        await waitForDngtSettlement(session.id);
        return;
      }

      setPaymentSession(session);

      const amount = parseUnits(
        String(
          session.expectedAmountUsdc,
        ),
        6,
      );

      console.log(
  "========== DNGT USDC TRANSACTION DEBUG ==========",
);

console.log("WAGMI ACCOUNT:", {
  address,
  isConnected,
  chainId,
});

console.log("PAYMENT SESSION:", {
  paymentId: session.id,
  walletAddress: session.walletAddress,
  tokenContract: session.tokenContract,
  recipientAddress: session.recipientAddress,
  expectedAmountUsdc:
    session.expectedAmountUsdc,
});

console.log("TRANSACTION PARAMETERS:", {
  address: session.tokenContract,
  functionName: "transfer",
  recipient: session.recipientAddress,
  amountUsdc:
    session.expectedAmountUsdc,
  amountRaw: amount.toString(),
  chainId: dngtChain.id,
});

if (!address) {
  throw new Error(
    "No connected wallet address.",
  );
}

if (
  address.toLowerCase() !==
  session.walletAddress.toLowerCase()
) {
  console.error(
    "WALLET CHANGED BEFORE PAYMENT:",
    {
      connectedWallet: address,
      sessionWallet:
        session.walletAddress,
    },
  );

  throw new Error(
    "Your connected wallet has changed. Please restart the purchase.",
  );
}

console.log(
  "STARTING USDC TRANSFER...",
);

const hash =
  await writeContractAsync({
    address:
      session.tokenContract,
    abi: USDC_ABI,
    functionName: "transfer",
    args: [
      session.recipientAddress,
      amount,
    ],
    chainId: dngtChain.id,
  });

console.log(
  "USDC TRANSACTION HASH:",
  hash,
);

console.log(
  "========== DNGT USDC TRANSACTION SUBMITTED ==========",
);

      setPaymentTxHash(hash);

      setNotice(
        "Transaction submitted. Waiting for blockchain confirmation...",
      );
    } catch (error) {
      setPaymentError(getFriendlyWalletError(error));
      setNotice("");
    } finally {
      setPaymentLoading(false);
    }
  }

  async function waitForDngtSettlement(
    paymentId: string,
    isCancelled?: () => boolean,
  ) {
    const maxAttempts = 40;
    const intervalMs = 3000;

    setSettlementLoading(true);
    setPaymentError("");

    try {
      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        if (isCancelled?.()) return false;

        const { data, error } = await supabase
          .from("purchases")
          .select(
            "dngt_settlement_status, dngt_settlement_tx_hash, dngt_settled_at, token_status",
          )
          .eq("payment_id", paymentId)
          .maybeSingle();

        if (error) {
          console.error("Settlement status check failed:", error);
        } else if (data) {
          const status = String(
            data.dngt_settlement_status ?? "",
          ).toUpperCase();

          if (status === "CONFIRMED") {
            if (!isCancelled?.()) {
              setSettlementTxHash(
                data.dngt_settlement_tx_hash as `0x${string}` | null,
              );
              setPaymentComplete(true);
              setNotice(
                "Payment confirmed. DNGT has been settled directly to your wallet.",
              );
            }

            return true;
          }

          if (status === "FAILED") {
            if (!isCancelled?.()) {
              setPaymentError(
                "Payment was confirmed, but DNGT settlement needs another automatic retry. Your payment is not lost.",
              );
              setNotice("");
            }

            return false;
          }

          if (!isCancelled?.()) {
            setNotice(
              attempt === 0
                ? "Payment confirmed. Settling your DNGT on Base..."
                : "Payment confirmed. Your DNGT settlement is still processing...",
            );
          }
        }

        await new Promise((resolve) =>
          window.setTimeout(resolve, intervalMs),
        );
      }

      if (!isCancelled?.()) {
        setNotice(
          "Payment confirmed. Your DNGT settlement is continuing automatically in the background.",
        );
      }

      return false;
    } finally {
      if (!isCancelled?.()) {
        setSettlementLoading(false);
      }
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
      getFriendlyWalletError(transactionReceiptError),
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
      setNotice(
        "Transaction confirmed. Verifying payment...",
      );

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

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.error ||
              "Payment verification failed.",
          );
        }

        if (!cancelled) {
          const tokenAmount = Number(
            data.settlement?.tokenAmount ??
              quote?.token_amount ??
              0,
          );

          setPaymentComplete(false);
          setNotice(
            `Payment confirmed. ${formatTokens(
              tokenAmount,
            )} $DNGT settlement is being processed on Base...`,
          );

          await waitForDngtSettlement(
            session.id,
            () => cancelled,
          );
        }
      } catch (error) {
        if (!cancelled) {
          setPaymentError(
            "We could not finish verifying the payment yet. If your Base transaction is confirmed, do not send another payment. We will continue checking the transaction automatically. If the transaction was not confirmed, you can try again.",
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

  async function copyDngtAddress() {
    try {
      await navigator.clipboard.writeText(DNGT_TOKEN_ADDRESS);
      setCopiedDngtAddress(true);
      window.setTimeout(
        () => setCopiedDngtAddress(false),
        1800,
      );
    } catch {
      setCopiedDngtAddress(false);
    }
  }

  async function addDngtToWallet() {
    setPaymentError("");
    setNotice("");

    if (!mounted || !isConnected) {
      setPaymentError(
        "Connect your wallet first. Your DNGT purchase is not affected.",
      );
      return;
    }

    if (chainId !== dngtChain.id) {
      try {
        await switchChainAsync({ chainId: dngtChain.id });
      } catch {
        setPaymentError(
          "Please switch to Base Mainnet before adding DNGT to your wallet. Your settled DNGT remains on-chain.",
        );
        return;
      }
    }

    const ethereum = (
      window as Window & {
        ethereum?: {
          request: (args: {
            method: string;
            params?: unknown;
          }) => Promise<unknown>;
        };
      }
    ).ethereum;

    if (!ethereum) {
      setNotice(
        "Your wallet does not support automatic token import. Your DNGT is already on-chain. Use the token details below to add it manually.",
      );
      return;
    }

    try {
      const added = await ethereum.request({
        method: "wallet_watchAsset",
        params: {
          type: "ERC20",
          options: {
            address: DNGT_TOKEN_ADDRESS,
            symbol: DNGT_TOKEN_SYMBOL,
            decimals: DNGT_TOKEN_DECIMALS,
            image: DNGT_TOKEN_IMAGE,
          },
        },
      });

      if (added === true) {
        setNotice(
          "$DNGT has been added to your wallet. Your settled DNGT balance is already on-chain.",
        );
        setPaymentError("");
      } else {
        setNotice(
          "No changes were made in your wallet. Your DNGT is still on-chain and can be added manually using the token details below.",
        );
        setPaymentError("");
      }
    } catch {
      setNotice(
        "Your wallet does not support automatic DNGT import here. Your DNGT is already on-chain; use the token details below to add it manually.",
      );
      setPaymentError("");
    }
  }

  function closeReview() {
    if (
      paymentLoading ||
      walletPaymentPending ||
      transactionConfirming ||
      verifyingPayment ||
      settlementLoading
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
    verifyingPayment ||
    settlementLoading;

  const quickAmounts =
    inputMode === "NGN"
      ? NGN_QUICK_AMOUNTS
      : USDC_QUICK_AMOUNTS;

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-[#003B73]">
      {/* SHARED APP NAV */}
      <SiteHeader active="application" />

      {/* PAGE */}
      <div className="mx-auto w-full max-w-[1280px] px-5 pb-8 pt-[120px] md:px-8 md:pb-12 md:pt-[120px]">
        <div className="mx-auto mb-10 max-w-3xl text-center md:mb-12">
          <p className="mb-3 text-[10px] font-black uppercase tracking-[0.25em] text-[#0057A8]">
            $DNGT PRIMARY SALE
          </p>

          <h1 className="text-5xl font-black uppercase leading-[0.85] tracking-[-0.07em] md:text-7xl">
            GET YOUR
            <br />
            <span className="text-[#0057A8]">
              $DNGT.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm font-medium leading-6 text-[#003B73]/60 md:text-base">
            Select your amount. Get your $DNGT.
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

                <p className="font-mono text-xs font-black">
                  ₦5.25
                </p>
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
                    onClick={() =>
                      handleModeChange("NGN")
                    }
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
                    onClick={() =>
                      handleModeChange("USDC")
                    }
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
                  {inputMode === "NGN"
                    ? "₦"
                    : "$"}
                </span>

                <input
                  value={inputValue}
                  onChange={(event) =>
                    handleInputChange(
                      event.target.value,
                    )
                  }
                  inputMode="decimal"
                  placeholder={
                    inputMode === "NGN"
                      ? formatNaira(MINIMUM_NGN)
                      : "5"
                  }
                  className="min-w-0 flex-1 bg-transparent text-4xl font-black tracking-[-0.06em] outline-none placeholder:text-[#003B73]/15 md:text-5xl"
                />

                {inputMode === "USDC" && (
                  <span className="shrink-0 pb-2 text-xs font-black uppercase text-[#003B73]/40">
                    USDC
                  </span>
                )}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-6">
                {quickAmounts.map(
                  (amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() =>
                        handleQuickAmount(
                          amount,
                        )
                      }
                      className="border border-[#003B73]/10 bg-white px-2 py-2 text-[9px] font-black transition hover:border-[#003B73]/30"
                    >
                      {inputMode === "NGN"
                        ? `₦${formatNaira(
                            amount,
                          )}`
                        : `$${formatUSDC(
                            amount,
                          )}`}
                    </button>
                  ),
                )}

                {inputMode === "NGN" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickAmount(MINIMUM_NGN)
                      }
                      className="border border-[#F5E900] bg-[#F5E900]/20 px-2 py-2 text-[9px] font-black transition hover:bg-[#F5E900]/40"
                    >
                      MIN
                    </button>
                  )}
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
                    {formatTokens(
                      tokenAmount,
                    )}{" "}
                    $DNGT
                  </span>
                </div>

                <p className="mt-3 text-[8px] font-bold uppercase tracking-[0.08em] text-[#003B73]/25">
                  {fxLoading
                    ? "Updating rate..."
                    : fxRate
                      ? `1 USDC ≈ ₦${formatNaira(
                          fxRate,
                        )}`
                      : "FX RATE UNAVAILABLE"}
                </p>

                <p className="mt-2 text-[8px] font-bold uppercase tracking-[0.08em] text-[#003B73]/35">
                  MINIMUM PURCHASE: ₦5.25
                  {minimumPurchaseUsd !== null &&
                    ` ≈ $${minimumPurchaseUsd.toFixed(4)} USDC`}
                </p>
              </div>
            </div>

            {numericInput > 0 &&
              belowMinimum && (
                <p className="mt-4 text-[10px] font-bold text-[#003B73]/60">
                  Minimum purchase is ₦5.25
                  {minimumPurchaseUsd !== null &&
                    ` (≈ $${minimumPurchaseUsd.toFixed(
                      4,
                    )} USDC)`}
                  .
                </p>
              )}

            {inputMode === "NGN" &&
              !fxRate &&
              !fxLoading && (
                <div className="mt-4 border border-[#003B73]/10 bg-white px-4 py-3">
                  <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#003B73]">
                    RATE TEMPORARILY UNAVAILABLE
                  </p>
                  <p className="mt-1 text-[10px] font-medium leading-4 text-[#003B73]/55">
                    We cannot safely calculate the live USDC equivalent right now.
                    Please try again in a moment. No payment has been requested.
                  </p>
                </div>
              )}

            {aboveMaximum && (
              <div className="mt-4 border border-[#003B73]/10 bg-white px-4 py-3">
                <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#003B73]">
                  PURCHASE LIMIT
                </p>
                <p className="mt-1 text-[10px] font-medium leading-4 text-[#003B73]/55">
                  The maximum primary purchase is ₦10.7625B. Reduce your amount to continue.
                </p>
              </div>
            )}

            {quoteError && (
              <div className="mt-4 border border-amber-200 bg-amber-50 px-4 py-3">
                <p className="text-[9px] font-black uppercase tracking-[0.12em] text-amber-800">
                  WE COULD NOT PREPARE YOUR QUOTE
                </p>
                <p className="mt-1 text-[10px] font-medium leading-4 text-amber-900/70">
                  {quoteError}
                </p>
                <p className="mt-2 text-[9px] font-bold leading-4 text-amber-900/60">
                  No payment has been requested. Please check your amount and try again.
                </p>
              </div>
            )}

            <button
              type="button"
              disabled={
                !canContinue ||
                quoteLoading
              }
              onClick={handleGetStarted}
              className="mt-5 w-full bg-[#003B73] px-6 py-4 text-sm font-black uppercase tracking-[0.08em] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {quoteLoading
                ? "CREATING QUOTE..."
                : "GET STARTED"}
            </button>

            <p className="mt-4 text-center text-[8px] font-bold uppercase tracking-[0.1em] text-[#003B73]/25">
              Your tokens are issued
              immediately and locked until
              October 13.
            </p>
          </div>
        </section>

        <div className="mx-auto mt-6 grid max-w-3xl grid-cols-3 border border-[#003B73]/10 bg-white">
          <div className="border-r border-[#003B73]/10 p-4 text-center">
            <p className="text-lg font-black">
              4.1B
            </p>

            <p className="mt-1 text-[7px] font-black uppercase tracking-[0.12em] text-[#003B73]/35">
              TOTAL SUPPLY
            </p>
          </div>

          <div className="border-r border-[#003B73]/10 p-4 text-center">
            <p className="text-lg font-black">
              ₦5.25
            </p>

            <p className="mt-1 text-[7px] font-black uppercase tracking-[0.12em] text-[#003B73]/35">
              PRIMARY PRICE
            </p>
          </div>

          <div className="p-4 text-center">
            <p className="text-lg font-black">
              OCT 13
            </p>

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
            $DNGT is an independent meme token
            inspired by the Dangote Refinery IPO.
            It is not a Dangote Refinery share
            and is not issued by Dangote.
          </p>
        </div>
      </div>

      {/* REVIEW MODAL */}
      {showReview && quote && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#003B73]/65 p-4 backdrop-blur-[2px]">
          <div className="my-4 flex max-h-[calc(100vh-2rem)] w-full max-w-xl flex-col overflow-hidden border border-[#003B73]/15 bg-[#F4F4F0] shadow-[0_18px_50px_rgba(0,59,115,0.18)] md:my-8 md:max-h-[calc(100vh-4rem)]">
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
                <X size={18} />
              </button>
            </div>

            {/* BODY */}
            <div className="min-h-0 flex-1 overflow-y-auto p-6 md:p-7">
              {/* PURCHASE SUMMARY */}
              <div className="border border-[#003B73]/10 bg-white">
                <div className="grid grid-cols-2">
                  <div className="border-r border-[#003B73]/10 p-5">
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#003B73]/35">
                      YOU PAY
                    </p>

                    <p className="mt-3 text-2xl font-black leading-none tracking-[-0.05em] text-[#003B73]">
                      {inputMode === "NGN"
                        ? `₦${formatNaira(
                            quote.amount_ngn,
                          )}`
                        : `${formatUSDC(
                            quote.amount_usdc,
                          )} USDC`}
                    </p>
                  </div>

                  <div className="p-5">
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#003B73]/35">
                      YOU GET
                    </p>

                    <p className="mt-3 text-2xl font-black leading-none tracking-[-0.05em] text-[#0057A8]">
                      {formatTokens(
                        quote.token_amount,
                      )}
                    </p>

                    <p className="mt-2 text-[9px] font-black uppercase tracking-[0.12em] text-[#003B73]/30">
                      $DNGT
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#003B73]/10">
                  <div className="flex items-center justify-between border-b border-[#003B73]/10 px-5 py-3.5">
                    <span className="text-[9px] font-black uppercase tracking-[0.15em] text-[#003B73]/35">
                      TOKEN PRICE
                    </span>

                    <span className="text-[10px] font-black">
                      ₦
                      {formatNaira(
                        quote.token_price_ngn,
                      )}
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
                ) : !isConnected ||
                  !address ? (
                  <button
                    type="button"
                    onClick={() =>
                      openConnectModal?.()
                    }
                    className="group w-full border border-[#003B73]/10 bg-white px-5 py-4 text-left transition hover:border-[#003B73]/30 hover:bg-[#F4F4F0]"
                  >
                    <p className="text-xs font-black uppercase">
                      Connect Wallet
                    </p>

                    <p className="mt-1 text-[9px] font-medium text-[#003B73]/40">
                      Select your preferred
                      wallet
                    </p>
                  </button>
                ) : wrongNetwork ? (
                  <div className="border border-[#003B73]/10 bg-[#F5E900]/20 p-4">
                    <p className="text-xs font-black uppercase">
                      Wrong Network
                    </p>

                    <p className="mt-1 text-[9px] font-medium text-[#003B73]/50">
                      Switch to{" "}
                      {dngtChain.name}
                    </p>

                    <button
                      type="button"
                      disabled={
                        switchingChain
                      }
                      onClick={handleSwitchToBase}
                      className="mt-3 w-full bg-[#003B73] px-5 py-3 text-[9px] font-black uppercase tracking-[0.1em] text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                    >
                      {switchingChain
                        ? "SWITCHING..."
                        : "SWITCH NETWORK"}
                    </button>

                    {networkSwitchError && (
                      <p className="mt-3 text-[9px] font-bold leading-4 text-red-600">
                        {networkSwitchError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between border border-[#003B73]/10 bg-white px-5 py-4">
                    <div>
                      <p className="font-mono text-sm font-black">
                        {shortenAddress(
                          address,
                        )}
                      </p>

                      <p className="mt-1 text-[8px] font-black uppercase tracking-[0.15em] text-[#0057A8]">
                        Network: {dngtChain.name}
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

              {/* PAYMENT GUIDANCE */}
              <div className="mt-5 border border-[#003B73]/10 bg-white px-4 py-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center bg-[#F5E900] text-[#003B73]">
                    <ShieldCheck size={14} strokeWidth={2.5} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#003B73]">
                      BEFORE YOU PAY
                    </p>
                    <p className="mt-1 text-[9px] font-medium leading-4 text-[#003B73]/55">
                      Pay only with <strong>USDC on Base Mainnet</strong>. Do not send USDC from Ethereum, Arbitrum, BNB Chain, or another network. Keep a small amount of ETH on Base for the network fee.
                    </p>
                    <div className="mt-3 space-y-2 text-[8px] font-black uppercase tracking-[0.08em] text-[#003B73]/45">
                      <div className="flex items-center justify-between gap-3">
                        <span>NETWORK</span>
                        <span className="text-[#003B73]">BASE MAINNET</span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span>PAYMENT TOKEN</span>
                        <span className="text-[#003B73]">USDC</span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span>USDC CONTRACT</span>
                        <button
                          type="button"
                          onClick={copyUsdcAddress}
                          className="inline-flex items-center gap-1.5 text-[#0057A8] hover:underline"
                        >
                          <span className="font-mono normal-case tracking-normal">
                            {shortenAddress(DNGT_USDC_ADDRESS)}
                          </span>
                          <Copy size={10} />
                          {copiedUsdcAddress ? "COPIED" : "COPY"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ERROR */}
              {paymentError && (
                <div className="mt-4 border border-amber-200 bg-amber-50 px-4 py-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle
                      size={14}
                      className="mt-0.5 shrink-0 text-amber-700"
                    />
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.12em] text-amber-800">
                        ACTION NEEDED
                      </p>
                      <p className="mt-1 text-[9px] font-medium leading-4 text-amber-900/75">
                        {paymentError}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTICE */}
              {notice && (
                <div className="mt-4 border border-[#0057A8]/15 bg-[#0057A8]/5 px-4 py-3">
                  <div className="flex items-start gap-2.5">
                    <Check
                      size={14}
                      className="mt-0.5 shrink-0 text-[#0057A8]"
                    />
                    <p className="text-[9px] font-bold leading-4 text-[#0057A8]">
                      {notice}
                    </p>
                  </div>
                </div>
              )}

              {settlementTxHash && (
                <div className="mt-4 border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[8px] font-black uppercase tracking-[0.14em] text-emerald-700">
                        DNGT SETTLEMENT CONFIRMED
                      </p>
                      <p className="mt-1 font-mono text-[8px] text-emerald-800/70">
                        {shortenAddress(settlementTxHash)}
                      </p>
                    </div>
                    <a
                      href={`https://basescan.org/tx/${settlementTxHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center justify-center border border-emerald-300 px-3 text-[7px] font-black tracking-[0.12em] text-emerald-700 transition hover:bg-emerald-700 hover:text-white"
                    >
                      VIEW ON BASESCAN
                    </a>
                  </div>
                </div>
              )}

              {paymentComplete && (
                <div className="mt-4 border border-[#003B73]/10 bg-white px-4 py-4">
                  <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#003B73]">
                    DNGT WALLET DETAILS
                  </p>
                  <p className="mt-1 text-[9px] font-medium leading-4 text-[#003B73]/50">
                    Some wallets do not support automatic token import. Your DNGT is already settled on Base; if it is not visible, add the token manually with these details.
                  </p>

                  <div className="mt-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-4 border-t border-[#003B73]/10 pt-2.5">
                      <span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#003B73]/35">
                        TOKEN
                      </span>
                      <span className="text-[9px] font-black text-[#003B73]">
                        DNGT
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-[#003B73]/10 pt-2.5">
                      <span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#003B73]/35">
                        NETWORK
                      </span>
                      <span className="text-[9px] font-black text-[#003B73]">
                        BASE MAINNET
                      </span>
                    </div>
                    <div className="border-t border-[#003B73]/10 pt-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#003B73]/35">
                          CONTRACT
                        </span>
                        <button
                          type="button"
                          onClick={copyDngtAddress}
                          className="inline-flex items-center gap-1.5 text-[8px] font-black uppercase tracking-[0.08em] text-[#0057A8] hover:underline"
                        >
                          <Copy size={10} />
                          {copiedDngtAddress ? "COPIED" : "COPY"}
                        </button>
                      </div>
                      <p className="mt-1 break-all font-mono text-[8px] leading-4 text-[#003B73]/60">
                        {DNGT_TOKEN_ADDRESS}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-[#003B73]/10 pt-2.5">
                      <span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#003B73]/35">
                        DECIMALS
                      </span>
                      <span className="text-[9px] font-black text-[#003B73]">
                        18
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* CTA */}
              <button
                type="button"
                disabled={
                  paymentComplete
                    ? false
                    : !mounted ||
                      !isConnected ||
                      !address ||
                      wrongNetwork ||
                      paymentBusy ||
                      paymentConfirmed ||
                      paymentAlreadySubmitted
                }
                onClick={
                  paymentComplete
                    ? addDngtToWallet
                    : createPaymentSession
                }
                className={`mt-5 w-full px-6 py-4 text-sm font-black uppercase tracking-[0.06em] transition hover:opacity-90 ${
                  paymentComplete
                    ? "bg-[#F5E900] text-[#003B73]"
                    : "bg-[#F5E900] text-[#003B73] disabled:cursor-not-allowed disabled:bg-[#003B73]/10 disabled:text-[#003B73]/30"
                }`}
              >
                {paymentComplete
                  ? "ADD $DNGT TO WALLET"
                  : paymentLoading
                    ? "PREPARING PAYMENT..."
                    : walletPaymentPending
                      ? "CONFIRM IN WALLET..."
                      : transactionConfirming
                        ? "CONFIRMING PAYMENT..."
                        : verifyingPayment
                          ? "VERIFYING PAYMENT..."
                          : settlementLoading
                            ? "SETTLING $DNGT..."
                            : paymentConfirmed
                              ? "PAYMENT CONFIRMED — CHECKING SETTLEMENT"
                              : paymentAlreadySubmitted
                              ? "PAYMENT SUBMITTED — CHECKING"
                              : "CONTINUE TO PAYMENT"}
              </button>

              <div className="mt-4 flex items-center justify-between border-t border-[#003B73]/10 pt-3">
                <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#003B73]/30">
                  PAY WITH USDC
                </p>

                <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#003B73]/30">
                  BASE MAINNET ONLY
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
     {showAuthPrompt && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#003B73]/70 p-4 backdrop-blur-[3px]">
    <div className="w-full max-w-xl overflow-hidden border border-white/10 bg-[#003B73] shadow-[0_24px_80px_rgba(0,59,115,0.35)]">
      
      {/* MODAL HEADER */}
      <div className="flex items-start justify-between px-7 py-7 md:px-8 md:py-8">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2.5 w-2.5 bg-[#F5E900]" />
            <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#F5E900]">
              $DNGT PRIMARY SALE
            </p>
          </div>

          <h2 className="text-2xl font-black uppercase leading-none tracking-[-0.05em] text-white md:text-3xl">
            BEFORE YOU BUY
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowAuthPrompt(false)}
          aria-label="Close"
          className="flex h-11 w-11 shrink-0 items-center justify-center bg-white/10 text-white transition hover:bg-[#F5E900] hover:text-[#003B73]"
        >
          <X size={20} strokeWidth={2.5} />
        </button>
      </div>

      {/* MODAL BODY */}
      <div className="border-t border-white/10 bg-[#F4F4F0]">
        <div className="px-6 py-8 md:px-8 md:py-9">
          
          {/* ICON */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#F5E900]">
            <ShoppingBag
              size={25}
              strokeWidth={2.5}
              className="text-[#003B73]"
            />
          </div>

          <div className="mt-6 text-center">
            <p className="text-2xl font-black uppercase leading-none tracking-[-0.05em] text-[#003B73] md:text-3xl">
              CREATE AN ACCOUNT
            </p>

            <p className="mx-auto mt-4 max-w-md text-[11px] font-medium leading-5 text-[#003B73]/55">
              Create an account or log in to continue.
            </p>
          </div>

          {/* ACTIONS */}
          <div className="mt-8 space-y-3">
            <button
              type="button"
              onClick={() => {
                const next = encodeURIComponent("/application");
                window.location.href = `/signup?next=${next}`;
              }}
              className="w-full bg-[#003B73] px-6 py-4 text-[10px] font-black uppercase tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
            >
              CREATE ACCOUNT
            </button>

            <button
              type="button"
              onClick={() => {
                const next = encodeURIComponent("/application");
                window.location.href = `/login?next=${next}`;
              }}
              className="w-full border border-[#003B73]/15 bg-white px-6 py-4 text-[10px] font-black uppercase tracking-[0.15em] text-[#003B73] transition hover:border-[#003B73]/40 hover:bg-[#F4F4F0]"
            >
              I ALREADY HAVE AN ACCOUNT
            </button>
          </div>

          {/* FOOTER NOTE */}
          <div className="mt-6 border-t border-[#003B73]/10 pt-4 text-center">
            <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#003B73]/30">
              WALLET CONNECTION IS AVAILABLE AFTER ACCOUNT VERIFICATION
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
)}
    </main>
  );
}
