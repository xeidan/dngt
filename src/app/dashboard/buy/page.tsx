"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Loader2,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from "lucide-react";

/* ================================================================
   CONSTANTS
================================================================ */

const TOKEN_PRICE = 5.25;
const MINIMUM_PURCHASE_NGN = 5_250;
const MAX_PRIMARY_PURCHASE_NGN = 10_762_500_000;

const TRADING_DATE = "OCTOBER 13, 2026";

const FX_ENDPOINT = "/api/fx/usdt-ngn";
const FX_REFRESH_MS = 15_000;

/* ================================================================
   TYPES
================================================================ */

type InputMode = "NGN" | "USDT";

type FxQuote = {
  rate: number;
  currency: "USDT";
  baseCurrency: "NGN";
  source: string;
  timestamp: string;
};

/* ================================================================
   FORMATTERS
================================================================ */

function formatNaira(value: number) {
  return `₦${value.toLocaleString("en-NG", {
    maximumFractionDigits: 2,
  })}`;
}

function formatTokens(value: number) {
  return value.toLocaleString("en-NG", {
    maximumFractionDigits: 6,
  });
}

function formatUsdt(value: number) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });
}

function formatRate(value: number) {
  return value.toLocaleString("en-NG", {
    maximumFractionDigits: 2,
  });
}

/* ================================================================
   PAGE
================================================================ */

export default function BuyDngtPage() {
  const [inputMode, setInputMode] =
    useState<InputMode>("NGN");

  const [amount, setAmount] = useState("");

  const [fxQuote, setFxQuote] =
    useState<FxQuote | null>(null);

  const [fxLoading, setFxLoading] =
    useState(true);

  const [fxError, setFxError] =
    useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  /* ==============================================================
     LIVE FX
  ============================================================== */

  const loadFxQuote = useCallback(async () => {
    try {
      setFxError(false);

      const response = await fetch(
        FX_ENDPOINT,
        {
          cache: "no-store",
        },
      );

      if (!response.ok) {
        throw new Error("FX request failed");
      }

      const data =
        (await response.json()) as FxQuote;

      if (
        typeof data.rate !== "number" ||
        !Number.isFinite(data.rate) ||
        data.rate <= 0
      ) {
        throw new Error("Invalid FX rate");
      }

      setFxQuote(data);
    } catch (error) {
      console.error(
        "USDT/NGN rate error:",
        error,
      );

      setFxError(true);
    } finally {
      setFxLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadFxQuote();

    const interval =
      window.setInterval(
        () => void loadFxQuote(),
        FX_REFRESH_MS,
      );

    return () =>
      window.clearInterval(interval);
  }, [loadFxQuote]);

  /* ==============================================================
     INPUT
  ============================================================== */

  const numericInput = useMemo(() => {
    const value = Number(
      amount.replace(/,/g, ""),
    );

    return Number.isFinite(value)
      ? value
      : 0;
  }, [amount]);

  /*
   * Convert the user's selected input into NGN.
   *
   * NGN mode:
   * ₦100,000 → ₦100,000
   *
   * USDT mode:
   * 62.89 USDT × FX rate → ₦...
   */

  const nairaAmount = useMemo(() => {
    if (numericInput <= 0) {
      return 0;
    }

    if (inputMode === "NGN") {
      return numericInput;
    }

    if (!fxQuote) {
      return 0;
    }

    return numericInput * fxQuote.rate;
  }, [
    numericInput,
    inputMode,
    fxQuote,
  ]);

  /*
   * Convert the user's selected input into USDT.
   */

  const usdtAmount = useMemo(() => {
    if (numericInput <= 0) {
      return 0;
    }

    if (inputMode === "USDT") {
      return numericInput;
    }

    if (!fxQuote) {
      return 0;
    }

    return numericInput / fxQuote.rate;
  }, [
    numericInput,
    inputMode,
    fxQuote,
  ]);

  /*
   * DNGT is always calculated from the NGN primary price.
   */

  const tokenAmount = useMemo(() => {
    if (nairaAmount <= 0) {
      return 0;
    }

    return nairaAmount / TOKEN_PRICE;
  }, [nairaAmount]);

  const belowMinimum =
    nairaAmount > 0 &&
    nairaAmount <
      MINIMUM_PURCHASE_NGN;

  const aboveMaximum =
    nairaAmount >
    MAX_PRIMARY_PURCHASE_NGN;

  const validAmount =
    nairaAmount >=
      MINIMUM_PURCHASE_NGN &&
    nairaAmount <=
      MAX_PRIMARY_PURCHASE_NGN;

  const canContinue =
    validAmount &&
    Boolean(fxQuote) &&
    !fxLoading &&
    !fxError;

  /* ==============================================================
     INPUT HANDLERS
  ============================================================== */

  function handleAmountChange(
    value: string,
  ) {
    const cleaned =
      value.replace(/[^\d.]/g, "");

    const parts =
      cleaned.split(".");

    const normalized =
      parts.length > 2
        ? `${parts[0]}.${parts
            .slice(1)
            .join("")}`
        : cleaned;

    setAmount(normalized);
  }

  function setQuickAmount(
    ngnValue: number,
  ) {
    if (inputMode === "NGN") {
      setAmount(
        ngnValue.toString(),
      );
      return;
    }

    if (!fxQuote) {
      return;
    }

    const usdtValue =
      ngnValue / fxQuote.rate;

    setAmount(
      usdtValue
        .toFixed(6)
        .replace(/\.?0+$/, ""),
    );
  }

  function swapInputMode() {
    if (!fxQuote || numericInput <= 0) {
      setInputMode(
        inputMode === "NGN"
          ? "USDT"
          : "NGN",
      );

      setAmount("");
      return;
    }

    if (inputMode === "NGN") {
      const usdtValue =
        numericInput / fxQuote.rate;

      setInputMode("USDT");

      setAmount(
        usdtValue
          .toFixed(6)
          .replace(/\.?0+$/, ""),
      );

      return;
    }

    const ngnValue =
      numericInput * fxQuote.rate;

    setInputMode("NGN");

    setAmount(
      ngnValue
        .toFixed(2)
        .replace(/\.?0+$/, ""),
    );
  }

  /* ==============================================================
     PAYMENT
  ============================================================== */

  function handleContinue() {
    if (!canContinue) {
      return;
    }

    /*
     * Production integration:
     *
     * POST /api/purchases/quote
     *
     * Send only the user's intended amount/mode.
     *
     * The server then:
     *
     * 1. Authenticates the user.
     * 2. Gets the authoritative FX rate.
     * 3. Converts the amount.
     * 4. Calculates DNGT at ₦5.25.
     * 5. Creates an expiring quote.
     * 6. Returns the exact USDT amount.
     *
     * The wallet transaction uses that server-created quote.
     */

    console.log(
      "Prepare DNGT purchase",
      {
        inputMode,
        inputAmount: numericInput,
        nairaAmount,
        usdtAmount,
        tokenAmount,
      },
    );
  }

  /* ==============================================================
     RENDER
  ============================================================== */

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-[#071A2F]">

      {/* HEADER */}

      <header className="border-b border-[#003B73]/10 bg-white">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-8">

          <Link
            href="/dashboard"
            className="flex items-center gap-3 text-[9px] font-black tracking-[0.14em] text-[#003B73]"
          >
            <ArrowLeft size={15} />
            BACK TO DASHBOARD
          </Link>

          <div className="text-right">
            <div className="text-[9px] font-black tracking-[0.16em] text-[#003B73]">
              $DNGT
            </div>

            <div className="mt-1 text-[7px] font-black tracking-[0.12em] text-[#003B73]/30">
              PRIMARY SALE
            </div>
          </div>

        </div>
      </header>

      {/* CONTENT */}

      <div className="mx-auto max-w-[1180px] px-5 py-8 md:px-8 md:py-14">

        {/* INTRO */}

        <section className="mb-10">

          <div className="mb-5 flex items-center gap-3 text-[8px] font-black tracking-[0.2em] text-[#003B73]">
            <span className="h-[3px] w-8 bg-[#F5E900]" />
            BUY $DNGT
          </div>

          <h1 className="max-w-4xl text-[clamp(3.2rem,8vw,7rem)] font-black leading-[0.78] tracking-[-0.075em] text-[#003B73]">
            GET IN.
            <br />
            GET $DNGT
            <span className="text-[#F5E900]">
              .
            </span>
          </h1>

        </section>

        {/* MAIN */}

        <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">

          {/* ====================================================
              BUY CARD
          ==================================================== */}

            <section className="border border-[#003B73]/10 bg-white">
            {/* HEADER */}
            <div className="border-b border-[#003B73]/10 px-6 py-6 md:px-8">
                <div className="flex items-center justify-between gap-4">
                <div>
                    <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                    BUY $DNGT
                    </div>

                    <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-[#003B73]">
                    HOW MUCH?
                    </h2>
                </div>

                {/* CURRENCY TOGGLE */}
                <button
                    type="button"
                    onClick={swapInputMode}
                    className="flex shrink-0 items-center gap-2 border border-[#003B73]/10 bg-[#F4F4F0] px-3 py-2 text-[7px] font-black tracking-[0.12em] text-[#003B73] transition hover:border-[#003B73]"
                    aria-label="Switch currency"
                >
                    <span
                    className={
                        inputMode === "NGN"
                        ? "text-[#003B73]"
                        : "text-[#003B73]/30"
                    }
                    >
                    ₦ NAIRA
                    </span>

                    <span className="flex h-5 w-5 items-center justify-center border border-[#003B73]/10 bg-white">
                    ⇄
                    </span>

                    <span
                    className={
                        inputMode === "USDT"
                        ? "text-[#003B73]"
                        : "text-[#003B73]/30"
                    }
                    >
                    USDT
                    </span>
                </button>
                </div>
            </div>

            <div className="p-6 md:p-8">
                {/* INPUT */}
                <div className="relative">
                <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-2xl font-black text-[#003B73]/30">
                    {inputMode === "NGN" ? "₦" : "$"}
                </span>

                <input
                    id="amount"
                    type="text"
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    placeholder="0"
                    className="h-20 w-full border border-[#003B73]/15 bg-[#F4F4F0] pl-12 pr-5 text-3xl font-black tracking-[-0.04em] text-[#003B73] outline-none transition placeholder:text-[#003B73]/15 focus:border-[#003B73]"
                />
                </div>

                {/* LIVE CONVERSION */}
                <div className="mt-3 flex items-center justify-between">
                <div className="text-[7px] font-black tracking-[0.1em] text-[#003B73]/25">
                    {inputMode === "NGN"
                    ? "USDT VALUE"
                    : "NAIRA EQUIVALENT"}
                </div>

                <div className="text-[8px] font-black text-[#003B73]/45">
                    {fxLoading ? (
                    "UPDATING..."
                    ) : fxError ? (
                    "RATE UNAVAILABLE"
                    ) : inputMode === "NGN" ? (
                    <>
                        {formatUsdt(usdtAmount)} USDT
                    </>
                    ) : (
                    formatNaira(nairaAmount)
                    )}
                </div>
                </div>

                {/* VALIDATION */}
                {belowMinimum && (
                <p className="mt-3 text-[9px] font-black tracking-[0.08em] text-red-600">
                    MINIMUM PURCHASE IS ₦5,250.
                </p>
                )}

                {aboveMaximum && (
                <p className="mt-3 text-[9px] font-black tracking-[0.08em] text-red-600">
                    THIS EXCEEDS THE PRIMARY SALE CAP.
                </p>
                )}

                {/* QUICK SELECT */}
                <div className="mt-6">
                <div className="mb-3 text-[7px] font-black tracking-[0.14em] text-[#003B73]/30">
                    QUICK SELECT
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[5250, 25000, 100000, 500000].map((ngnValue) => {
                    const usdtValue = fxQuote
                        ? ngnValue / fxQuote.rate
                        : 0;

                    return (
                        <button
                        key={ngnValue}
                        type="button"
                        disabled={inputMode === "USDT" && !fxQuote}
                        onClick={() => {
                            if (inputMode === "NGN") {
                            setAmount(ngnValue.toString());
                            } else if (fxQuote) {
                            setAmount(
                                usdtValue
                                .toFixed(6)
                                .replace(/\.?0+$/, ""),
                            );
                            }
                        }}
                        className="border border-[#003B73]/10 bg-white px-3 py-3 text-[8px] font-black tracking-[0.08em] text-[#003B73] transition hover:border-[#003B73] hover:bg-[#F4F4F0] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                        {inputMode === "NGN"
                            ? formatNaira(ngnValue)
                            : `$${formatUsdt(usdtValue)}`}
                        </button>
                    );
                    })}
                </div>
                </div>

                {/* RESULT */}
                <div className="mt-7 border border-[#003B73]">
                {/* RECEIVE */}
                <div className="flex items-center justify-between bg-[#003B73] px-5 py-6 text-white">
                    <div>
                    <div className="text-[7px] font-black tracking-[0.15em] text-white/40">
                        YOU GET
                    </div>

                    <div className="mt-2 text-3xl font-black tracking-[-0.05em]">
                        {formatTokens(tokenAmount)}
                    </div>

                    <div className="mt-1 text-[8px] font-black tracking-[0.12em] text-[#F5E900]">
                        $DNGT
                    </div>
                    </div>

                    <div className="text-right">
                    <div className="text-[7px] font-black tracking-[0.15em] text-white/40">
                        PRICE
                    </div>

                    <div className="mt-2 text-sm font-black">
                        ₦5.25
                    </div>

                    <div className="mt-1 text-[7px] text-white/30">
                        PER TOKEN
                    </div>
                    </div>
                </div>

                {/* PAY */}
                <div className="px-5 py-5">
                    <div className="flex items-center justify-between">
                    <div>
                        <div className="text-[7px] font-black tracking-[0.15em] text-[#003B73]/35">
                        YOU PAY
                        </div>

                        <div className="mt-2 text-2xl font-black tracking-[-0.04em] text-[#003B73]">
                        {fxLoading ? (
                            <span className="flex items-center gap-2 text-sm text-[#003B73]/40">
                            <Loader2
                                size={14}
                                className="animate-spin"
                            />
                            UPDATING
                            </span>
                        ) : fxError ? (
                            <span className="text-sm text-red-600">
                            RATE UNAVAILABLE
                            </span>
                        ) : (
                            <>
                            {formatUsdt(usdtAmount)}

                            <span className="ml-2 text-xs text-[#003B73]/35">
                                USDT
                            </span>
                            </>
                        )}
                        </div>
                    </div>

                    <div className="text-right">
                        <div className="flex items-center justify-end gap-2">
                        <span className="bg-[#F5E900] px-2 py-1 text-[6px] font-black tracking-[0.1em] text-[#003B73]">
                            BASE
                        </span>

                        <button
                            type="button"
                            disabled={refreshing}
                            onClick={() => {
                            setRefreshing(true);
                            void loadFxQuote();
                            }}
                            className="flex h-7 w-7 items-center justify-center border border-[#003B73]/10 text-[#003B73]"
                            aria-label="Refresh rate"
                        >
                            {refreshing ? (
                            <Loader2
                                size={11}
                                className="animate-spin"
                            />
                            ) : (
                            <RefreshCw size={11} />
                            )}
                        </button>
                        </div>

                        {!fxLoading &&
                        !fxError &&
                        fxQuote && (
                            <div className="mt-2 text-[7px] font-black text-[#003B73]/30">
                            ₦{formatRate(fxQuote.rate)} / USDT
                            </div>
                        )}
                    </div>
                    </div>
                </div>
                </div>

                {/* PAYMENT */}
                <div className="mt-6 flex items-center gap-3">
                <Wallet
                    size={15}
                    className="text-[#003B73]/40"
                />

                <span className="text-[8px] font-black tracking-[0.1em] text-[#003B73]">
                    USDT ON BASE
                </span>

                <span className="ml-auto text-[7px] font-bold text-[#003B73]/25">
                    WALLET PAYMENT
                </span>
                </div>

                {/* CTA */}
                <button
                type="button"
                disabled={!canContinue}
                onClick={handleContinue}
                className="group mt-6 flex h-14 w-full items-center justify-center gap-3 bg-[#003B73] text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-[#0057A8] disabled:cursor-not-allowed disabled:bg-[#003B73]/15 disabled:text-[#003B73]/30"
                >
                CONNECT WALLET

                <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                />
                </button>

                <div className="mt-4 flex items-start gap-3">
                <ShieldCheck
                    size={13}
                    className="mt-0.5 shrink-0 text-[#003B73]/20"
                />

                <p className="text-[8px] leading-5 text-[#071A2F]/30">
                    Your final USDT amount will be confirmed
                    by the secure payment quote before you
                    approve the transaction.
                </p>
                </div>
            </div>
            </section>

          {/* ====================================================
              SIDE
          ==================================================== */}

          <aside className="space-y-5">



            {/* LOCK */}

            <section className="border border-[#003B73]/10 bg-white p-6 md:p-7">

              <div className="flex items-start gap-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#F5E900] text-[#003B73]">
                  <LockKeyhole
                    size={18}
                  />
                </div>

                <div>

                  <div className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/40">
                    TOKEN LOCK
                  </div>

                  <h3 className="mt-2 text-lg font-black tracking-[-0.03em] text-[#003B73]">
                    LOCKED UNTIL OCT 13.
                  </h3>

                </div>

              </div>

              <p className="mt-5 text-[10px] leading-6 text-[#071A2F]/40">
                Your $DNGT is credited after payment is
                confirmed and remains non-transferable until
                trading opens.
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-[#003B73]/10 pt-4">

                <span className="flex items-center gap-2 text-[7px] font-black tracking-[0.12em] text-[#003B73]/30">
                  <Clock3 size={10} />
                  TRADING OPENS
                </span>

                <span className="text-[9px] font-black text-[#003B73]">
                  OCT 13
                </span>

              </div>

            </section>

            {/* DISCLOSURE */}

            <section className="border border-[#003B73]/10 bg-white p-6">

              <div className="text-[7px] font-black tracking-[0.15em] text-[#003B73]/35">
                BEFORE YOU BUY
              </div>

              <p className="mt-3 text-[9px] leading-5 text-[#071A2F]/40">
                $DNGT is an independent meme token. It is not
                a Dangote Refinery share and does not represent
                ownership in Dangote Industries.
              </p>

              <Link
                href="/tokenomics"
                className="mt-4 inline-flex items-center gap-2 text-[8px] font-black tracking-[0.12em] text-[#003B73]"
              >
                READ TOKENOMICS
                <ArrowUpRight
                  size={12}
                />
              </Link>

            </section>

          </aside>

        </div>

        {/* FOOTNOTE */}

        <div className="mt-8 border-t border-[#003B73]/10 pt-6">

          <p className="max-w-4xl text-[8px] leading-5 text-[#071A2F]/25">
            $DNGT primary price: ₦5.25. The USDT equivalent
            changes with the live NGN/USDT rate. The final
            payment amount is confirmed by the secure payment
            quote before the transaction is submitted.
          </p>

        </div>

      </div>

    </main>
  );
}