import { NextResponse } from "next/server";
import Decimal from "decimal.js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const TOKEN_PRICE_NGN = new Decimal("5.25");
const MIN_PURCHASE_NGN = new Decimal("5250");
const MAX_PURCHASE_NGN = new Decimal("10762500000");
const QUOTE_VALIDITY_SECONDS = 5 * 60;

type QuoteRequest = {
  inputMode?: "NGN" | "USDT";
  inputAmount?: number | string;
};

type CoinGeckoResponse = {
  tether?: {
    ngn?: number;
  };
};

/**
 * Get the authoritative USDT/NGN rate.
 *
 * IMPORTANT:
 * This rate is fetched server-side.
 * The browser cannot provide or override it.
 */
async function getServerFxRate(): Promise<Decimal> {
  const response = await fetch(
    "https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=ngn",
    {
      method: "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
    },
  );

  if (!response.ok) {
    throw new Error(
      `FX provider returned HTTP ${response.status}.`,
    );
  }

  const data = (await response.json()) as CoinGeckoResponse;

  const rate = data.tether?.ngn;

  if (
    typeof rate !== "number" ||
    !Number.isFinite(rate) ||
    rate <= 0
  ) {
    throw new Error("Invalid FX rate returned by provider.");
  }

  return new Decimal(rate.toString());
}

/**
 * Generate a unique quote reference.
 */
function generateQuoteReference() {
  const random = crypto
    .randomUUID()
    .replaceAll("-", "")
    .slice(0, 16);

  return `DNGT-Q-${Date.now()}-${random}`.toUpperCase();
}

export async function POST(request: Request) {
  try {
    /*
     * ============================================================
     * 1. AUTHENTICATE USER
     * ============================================================
     */

    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        {
          error:
            "You must be logged in to create a purchase quote.",
        },
        { status: 401 },
      );
    }

    /*
     * ============================================================
     * 2. PARSE REQUEST
     * ============================================================
     */

    let body: QuoteRequest;

    try {
      body = (await request.json()) as QuoteRequest;
    } catch {
      return NextResponse.json(
        {
          error: "Invalid request body.",
        },
        { status: 400 },
      );
    }

    const inputMode = body.inputMode;

    if (inputMode !== "NGN" && inputMode !== "USDT") {
      return NextResponse.json(
        {
          error: "Invalid input mode.",
        },
        { status: 400 },
      );
    }

    /*
     * ============================================================
     * 3. VALIDATE AMOUNT
     * ============================================================
     */

    if (
      body.inputAmount === undefined ||
      body.inputAmount === null ||
      body.inputAmount === ""
    ) {
      return NextResponse.json(
        {
          error: "Purchase amount is required.",
        },
        { status: 400 },
      );
    }

    let inputAmount: Decimal;

    try {
      inputAmount = new Decimal(String(body.inputAmount));
    } catch {
      return NextResponse.json(
        {
          error: "Invalid purchase amount.",
        },
        { status: 400 },
      );
    }

    if (!inputAmount.isFinite() || inputAmount.lte(0)) {
      return NextResponse.json(
        {
          error: "Purchase amount must be greater than zero.",
        },
        { status: 400 },
      );
    }

    /*
     * ============================================================
     * 4. GET SERVER-SIDE FX RATE
     * ============================================================
     *
     * NEVER trust an FX rate sent by the browser.
     */

    const fxRate = await getServerFxRate();

    /*
     * ============================================================
     * 5. CONVERT INPUT TO NGN
     * ============================================================
     */

    let amountNgn: Decimal;

    if (inputMode === "NGN") {
      amountNgn = inputAmount;
    } else {
      amountNgn = inputAmount.mul(fxRate);
    }

    /*
     * ============================================================
     * 6. ENFORCE PURCHASE LIMITS
     * ============================================================
     */

    if (amountNgn.lt(MIN_PURCHASE_NGN)) {
      return NextResponse.json(
        {
          error: `Minimum purchase is ₦${MIN_PURCHASE_NGN.toFixed(2)}.`,
        },
        { status: 400 },
      );
    }

    if (amountNgn.gt(MAX_PURCHASE_NGN)) {
      return NextResponse.json(
        {
          error: `Maximum primary purchase is ₦${MAX_PURCHASE_NGN.toFixed(2)}.`,
        },
        { status: 400 },
      );
    }

    /*
     * ============================================================
     * 7. CALCULATE DNGT
     * ============================================================
     */

    const tokenAmount = amountNgn.div(TOKEN_PRICE_NGN);

    /*
     * ============================================================
     * 8. CALCULATE USDT PAYMENT
     * ============================================================
     *
     * Uses the exact same FX snapshot.
     */

    const amountUsdt = amountNgn.div(fxRate);

    /*
     * ============================================================
     * 9. CREATE EXPIRING QUOTE
     * ============================================================
     */

    const expiresAt = new Date(
      Date.now() + QUOTE_VALIDITY_SECONDS * 1000,
    );

    const quoteReference = generateQuoteReference();

    /*
     * ============================================================
     * 10. CREATE QUOTE USING SERVER-ONLY ADMIN CLIENT
     * ============================================================
     *
     * IMPORTANT:
     *
     * We deliberately DO NOT insert with the normal `supabase`
     * client because purchase_quotes has no public INSERT policy.
     *
     * The service-role client is server-only and bypasses RLS.
     *
     * The browser never receives the service-role key.
     */

    const adminSupabase = createAdminClient();

    const { data: quote, error: quoteError } =
      await adminSupabase
        .from("purchase_quotes")
        .insert({
          user_id: user.id,
          quote_reference: quoteReference,

          input_mode: inputMode,
          input_amount: inputAmount.toFixed(8),

          fx_rate_ngn_per_usdt: fxRate.toFixed(8),

          amount_ngn: amountNgn.toFixed(2),
          amount_usdt: amountUsdt.toFixed(6),

          token_price_ngn: TOKEN_PRICE_NGN.toFixed(2),
          token_amount: tokenAmount.toFixed(6),

          expires_at: expiresAt.toISOString(),
          status: "ACTIVE",
        })
        .select(
          `
            id,
            quote_reference,
            input_mode,
            input_amount,
            fx_rate_ngn_per_usdt,
            amount_ngn,
            amount_usdt,
            token_price_ngn,
            token_amount,
            expires_at,
            status
          `,
        )
        .single();

    /*
     * ============================================================
     * 11. HANDLE DATABASE ERROR
     * ============================================================
     */

    if (quoteError || !quote) {
      console.error(
        "Purchase quote creation failed:",
        quoteError,
      );

      return NextResponse.json(
        {
          error: "Unable to create purchase quote.",
        },
        { status: 500 },
      );
    }

    /*
     * ============================================================
     * 12. RETURN QUOTE
     * ============================================================
     */

    return NextResponse.json({
      success: true,

      quote: {
        id: quote.id,
        reference: quote.quote_reference,

        inputMode: quote.input_mode,
        inputAmount: quote.input_amount,

        fxRate: quote.fx_rate_ngn_per_usdt,

        amountNgn: quote.amount_ngn,
        amountUsdt: quote.amount_usdt,

        tokenPriceNgn: quote.token_price_ngn,
        tokenAmount: quote.token_amount,

        expiresAt: quote.expires_at,
        status: quote.status,
      },
    });
  } catch (error) {
    console.error("Purchase quote API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create purchase quote right now.",
      },
      { status: 503 },
    );
  }
}