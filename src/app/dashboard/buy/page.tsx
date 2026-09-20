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

const FX_ENDPOINT = "/api/fx/usdt-ngn";
const FX_REFRESH_MS = 30_000;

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

type PurchaseQuote = {
  id: string;
  reference: string;
  inputMode: InputMode;
  inputAmount: string | number;
  fxRate: string | number;
  amountNgn: string | number;
  amountUsdt: string | number;
  tokenPriceNgn: string | number;
  tokenAmount: string | number;
  expiresAt: string;
  status: string;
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

  /*
   * This rate is DISPLAY ONLY.
   *
   * It is NOT used as the final payment authority.
   * /api/purchases/quote calculates the authoritative
   * server-side rate when Continue is pressed.
   */
  const [fxQuote, setFxQuote] =
    useState<FxQuote | null>(null);

  const [fxLoading, setFxLoading] =
    useState(false);

  const [fxError, setFxError] =
    useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  const [isLoading, setIsLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [purchaseQuote, setPurchaseQuote] =
    useState<PurchaseQuote | null>(null);

  /* ==============================================================
     LIVE INDICATIVE FX
  ============================================================== */

    const loadFxQuote = useCallback(async () => {
    setFxLoading(true);

    try {
        setFxError(false);

        const response = await fetch(
        FX_ENDPOINT,
        {
            method: "GET",
            cache: "no-store",
        },
        );

        if (!response.ok) {
        /*
        * The live FX display is not authoritative.
        *
        * Do not throw here. A temporary FX-provider failure
        * should not create a noisy console error.
        *
        * The secure purchase quote endpoint independently
        * calculates the authoritative FX rate on the server.
        */
        setFxError(true);
        return;
        }

        const data =
        (await response.json()) as Partial<FxQuote>;

        if (
        typeof data.rate !== "number" ||
        !Number.isFinite(data.rate) ||
        data.rate <= 0
        ) {
        setFxError(true);
        return;
        }

        setFxQuote({
        rate: data.rate,
        currency: "USDT",
        baseCurrency: "NGN",
        source: data.source ?? "unknown",
        timestamp:
            data.timestamp ??
            new Date().toISOString(),
        });
    } catch {
        /*
        * Live FX is display-only.
        * Silently mark it unavailable.
        */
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
   * These calculations are only for the UI preview.
   *
   * The secure purchase quote API performs the authoritative
   * calculation again on the server.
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

  const tokenAmount = useMemo(() => {
    if (nairaAmount <= 0) {
      return 0;
    }

    return nairaAmount / TOKEN_PRICE;
  }, [nairaAmount]);

  const belowMinimum =
    nairaAmount > 0 &&
    nairaAmount < MINIMUM_PURCHASE_NGN;

  const aboveMaximum =
    nairaAmount >
    MAX_PRIMARY_PURCHASE_NGN;

  const validAmount =
    nairaAmount >= MINIMUM_PURCHASE_NGN &&
    nairaAmount <= MAX_PRIMARY_PURCHASE_NGN;

  /*
   * For NGN purchases, the client-side FX display is NOT
   * required to create a quote.
   *
   * For USDT purchases, we need an indicative rate so the
   * user can see the approximate NGN equivalent.
   */
  const canContinue =
    validAmount &&
    !isLoading &&
    (
      inputMode === "NGN" ||
      Boolean(fxQuote)
    );

  /* ==============================================================
     INPUT HANDLERS
  ============================================================== */

  function handleAmountChange(value: string) {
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

    /*
     * A new amount means the previous quote is no longer
     * applicable.
     */
    if (purchaseQuote) {
      setPurchaseQuote(null);
    }

    setError("");
  }

  function setQuickAmount(
    ngnValue: number,
  ) {
    if (inputMode === "NGN") {
      setAmount(
        ngnValue.toString(),
      );

      setPurchaseQuote(null);
      setError("");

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

    setPurchaseQuote(null);
    setError("");
  }

  function swapInputMode() {
    if (numericInput <= 0) {
      setInputMode(
        inputMode === "NGN"
          ? "USDT"
          : "NGN",
      );

      setAmount("");
      setPurchaseQuote(null);
      setError("");

      return;
    }

    if (!fxQuote) {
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
    } else {
      const ngnValue =
        numericInput * fxQuote.rate;

      setInputMode("NGN");

      setAmount(
        ngnValue
          .toFixed(2)
          .replace(/\.?0+$/, ""),
      );
    }

    setPurchaseQuote(null);
    setError("");
  }

  /* ==============================================================
     SECURE PURCHASE QUOTE
  ============================================================== */

  async function handleContinue() {
    if (!canContinue) {
      return;
    }

    setIsLoading(true);
    setError("");
    setPurchaseQuote(null);

    try {
      const response = await fetch(
        "/api/purchases/quote",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            inputMode,
            inputAmount: amount,
          }),
        },
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Unable to create purchase quote.",
        );
      }

      if (
        !data?.quote ||
        typeof data.quote.id !== "string"
      ) {
        throw new Error(
          "The purchase quote response was invalid.",
        );
      }

      setPurchaseQuote(
        data.quote as PurchaseQuote,
      );
    } catch (error) {
      console.error(
        "Purchase quote error:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to create purchase quote.",
      );
    } finally {
      setIsLoading(false);
    }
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

          {/* BUY CARD */}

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
                  disabled={!fxQuote && numericInput > 0}
                  className="flex shrink-0 items-center gap-2 border border-[#003B73]/10 bg-[#F4F4F0] px-3 py-2 text-[7px] font-black tracking-[0.12em] text-[#003B73] transition hover:border-[#003B73] disabled:cursor-not-allowed disabled:opacity-40"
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
                  {inputMode === "NGN"
                    ? "₦"
                    : "$"}
                </span>

                <input
                  id="amount"
                  type="text"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) =>
                    handleAmountChange(
                      e.target.value,
                    )
                  }
                  placeholder="0"
                  className="h-20 w-full border border-[#003B73]/15 bg-[#F4F4F0] pl-12 pr-5 text-3xl font-black tracking-[-0.04em] text-[#003B73] outline-none transition placeholder:text-[#003B73]/15 focus:border-[#003B73]"
                />

              </div>

              {/* INDICATIVE CONVERSION */}

              <div className="mt-3 flex items-center justify-between">

                <div className="text-[7px] font-black tracking-[0.1em] text-[#003B73]/25">
                  {inputMode === "NGN"
                    ? "INDICATIVE USDT VALUE"
                    : "INDICATIVE NAIRA VALUE"}
                </div>

                <div className="text-[8px] font-black text-[#003B73]/45">

                  {fxLoading ? (
                    "UPDATING..."
                  ) : fxError ? (
                    "RATE UNAVAILABLE"
                  ) : inputMode === "NGN" ? (
                    <>
                      {formatUsdt(
                        usdtAmount,
                      )}{" "}
                      USDT
                    </>
                  ) : (
                    formatNaira(
                      nairaAmount,
                    )
                  )}

                </div>

              </div>

              <div className="mt-1 text-right text-[6px] font-bold tracking-[0.08em] text-[#003B73]/20">
                DISPLAY RATE ONLY — FINAL RATE IS SERVER-SIDE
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

                  {[5250, 25000, 100000, 500000].map(
                    (ngnValue) => {

                      const usdtValue =
                        fxQuote
                          ? ngnValue /
                            fxQuote.rate
                          : 0;

                      return (
                        <button
                          key={ngnValue}
                          type="button"
                          disabled={
                            inputMode ===
                              "USDT" &&
                            !fxQuote
                          }
                          onClick={() =>
                            setQuickAmount(
                              ngnValue,
                            )
                          }
                          className="border border-[#003B73]/10 bg-white px-3 py-3 text-[8px] font-black tracking-[0.08em] text-[#003B73] transition hover:border-[#003B73] hover:bg-[#F4F4F0] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          {inputMode ===
                          "NGN"
                            ? formatNaira(
                                ngnValue,
                              )
                            : `$${formatUsdt(
                                usdtValue,
                              )}`}
                        </button>
                      );
                    },
                  )}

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
                      {formatTokens(
                        tokenAmount,
                      )}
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
                        INDICATIVE PAYMENT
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
                            {formatUsdt(
                              usdtAmount,
                            )}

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
                            setRefreshing(
                              true,
                            );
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
                            <RefreshCw
                              size={11}
                            />
                          )}
                        </button>

                      </div>

                      {!fxLoading &&
                        !fxError &&
                        fxQuote && (
                          <div className="mt-2 text-[7px] font-black text-[#003B73]/30">
                            ₦
                            {formatRate(
                              fxQuote.rate,
                            )}{" "}
                            / USDT
                          </div>
                        )}

                    </div>

                  </div>

                </div>

              </div>

              {/* PAYMENT METHOD */}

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

              {/* ERROR */}

              {error && (
                <div
                  role="alert"
                  className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              {/* CTA */}

              <button
                type="button"
                disabled={
                  !canContinue ||
                  isLoading
                }
                onClick={
                  handleContinue
                }
                className="group mt-6 flex h-14 w-full items-center justify-center gap-3 bg-[#003B73] text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-[#0057A8] disabled:cursor-not-allowed disabled:bg-[#003B73]/15 disabled:text-[#003B73]/30"
              >

                {isLoading
                  ? "CREATING QUOTE..."
                  : "CONTINUE"}

                {isLoading ? (
                  <Loader2
                    size={15}
                    className="animate-spin"
                  />
                ) : (
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}

              </button>

              <div className="mt-4 flex items-start gap-3">

                <ShieldCheck
                  size={13}
                  className="mt-0.5 shrink-0 text-[#003B73]/20"
                />

                <p className="text-[8px] leading-5 text-[#071A2F]/30">
                  The displayed FX rate is
                  indicative only. Your final
                  USDT amount is calculated
                  server-side when the secure
                  purchase quote is created.
                </p>

              </div>

            </div>

          </section>

          {/* SIDE */}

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
                Your $DNGT is credited
                after payment is confirmed
                and remains non-transferable
                until trading opens.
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
                $DNGT is an independent
                meme token. It is not a
                Dangote Refinery share and
                does not represent ownership
                in Dangote Industries.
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

        {/* ==============================================================
        PURCHASE REVIEW MODAL
        ============================================================== */}

        {purchaseQuote && (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#071A2F]/70 p-0 backdrop-blur-sm md:items-center md:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="purchase-review-title"
        >
            {/* MODAL */}

            <div className="relative max-h-[92vh] w-full overflow-y-auto bg-white shadow-2xl md:max-w-[680px]">

            {/* HEADER */}

            <div className="bg-[#003B73] px-6 py-6 text-white md:px-8">

                <div className="flex items-start justify-between gap-5">

                <div>

                    <div className="text-[7px] font-black tracking-[0.16em] text-white/45">
                    SECURE PURCHASE QUOTE
                    </div>

                    <h2
                    id="purchase-review-title"
                    className="mt-2 text-3xl font-black tracking-[-0.05em] md:text-4xl"
                    >
                    REVIEW YOUR ORDER
                    </h2>

                </div>

                {/* CLOSE */}

                <button
                    type="button"
                    onClick={() => {
                    setPurchaseQuote(null);
                    setError("");
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/20 text-xl font-light text-white transition hover:border-white hover:bg-white/10"
                    aria-label="Close purchase review"
                >
                    ×
                </button>

                </div>

            </div>

            {/* ORDER DETAILS */}

            <div className="divide-y divide-[#003B73]/10">

                {/* YOU RECEIVE */}

                <div className="px-6 py-6 md:px-8">

                <div className="text-[7px] font-black tracking-[0.15em] text-[#003B73]/35">
                    YOU RECEIVE
                </div>

                <div className="mt-2 text-3xl font-black tracking-[-0.05em] text-[#003B73]">
                    {formatTokens(
                    Number(
                        purchaseQuote.tokenAmount,
                    ),
                    )}
                </div>

                <div className="mt-1 text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
                    $DNGT
                </div>

                </div>

                {/* EXACT PAYMENT */}

                <div className="px-6 py-6 md:px-8">

                <div className="text-[7px] font-black tracking-[0.15em] text-[#003B73]/35">
                    EXACT PAYMENT
                </div>

                <div className="mt-2 text-3xl font-black tracking-[-0.05em] text-[#003B73]">
                    {formatUsdt(
                    Number(
                        purchaseQuote.amountUsdt,
                    ),
                    )}
                </div>

                <div className="mt-1 flex items-center gap-2">

                    <span className="text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
                    USDT
                    </span>

                    <span className="bg-[#F5E900] px-2 py-1 text-[6px] font-black tracking-[0.1em] text-[#003B73]">
                    BASE
                    </span>

                </div>

                </div>

                {/* NGN VALUE */}

                <div className="flex items-center justify-between px-6 py-5 md:px-8">

                <div>

                    <div className="text-[7px] font-black tracking-[0.15em] text-[#003B73]/35">
                    PURCHASE VALUE
                    </div>

                    <div className="mt-2 text-xl font-black text-[#003B73]">
                    {formatNaira(
                        Number(
                        purchaseQuote.amountNgn,
                        ),
                    )}
                    </div>

                </div>

                <div className="text-right">

                    <div className="text-[7px] font-black tracking-[0.15em] text-[#003B73]/35">
                    PRIMARY PRICE
                    </div>

                    <div className="mt-2 text-sm font-black text-[#003B73]">
                    ₦5.25
                    </div>

                    <div className="mt-1 text-[7px] font-bold text-[#003B73]/30">
                    PER TOKEN
                    </div>

                </div>

                </div>

                {/* TOKEN LOCK */}

                <div className="bg-[#F4F4F0] px-6 py-5 md:px-8">

                <div className="flex items-center gap-3">

                    <div className="flex h-9 w-9 items-center justify-center bg-[#F5E900] text-[#003B73]">
                    <LockKeyhole size={15} />
                    </div>

                    <div>

                    <div className="text-[7px] font-black tracking-[0.15em] text-[#003B73]/35">
                        TOKEN STATUS
                    </div>

                    <div className="mt-1 text-sm font-black text-[#003B73]">
                        LOCKED UNTIL OCTOBER 13
                    </div>

                    </div>

                </div>

                </div>

            </div>

            {/* QUOTE INFO */}

            <div className="border-t border-[#003B73]/10 px-6 py-5 md:px-8">

                <div className="flex flex-col gap-2 text-[8px] text-[#071A2F]/40 sm:flex-row sm:items-center sm:justify-between">

                <span>
                    Quote: {purchaseQuote.reference}
                </span>

                <span>
                    Expires{" "}
                    {new Date(
                    purchaseQuote.expiresAt,
                    ).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                    })}
                </span>

                </div>

            </div>

            {/* PAYMENT */}

            <div className="border-t border-[#003B73]/10 px-6 py-6 md:px-8">

                <button
                type="button"
                disabled
                className="flex h-14 w-full items-center justify-center gap-3 bg-[#003B73] text-[9px] font-black tracking-[0.16em] text-white opacity-40"
                >
                <Wallet size={15} />

                CONNECT WALLET & PAY
                </button>

                <p className="mt-3 text-center text-[7px] leading-4 text-[#071A2F]/30">
                Payment will be verified on-chain before
                your $DNGT is issued.
                </p>

            </div>

            </div>
        </div>
        )}

        </div>

        {/* FOOTNOTE */}

        <div className="mt-8 border-t border-[#003B73]/10 pt-6">

          <p className="max-w-4xl text-[8px] leading-5 text-[#071A2F]/25">
            $DNGT primary price: ₦5.25.
            The displayed NGN/USDT rate is
            indicative only. The final USDT
            payment amount is calculated
            server-side by the secure purchase
            quote immediately before payment.
          </p>

        </div>

      </div>

    </main>
  );
}