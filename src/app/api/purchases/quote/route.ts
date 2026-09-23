import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const TOKEN_PRICE_NGN = 5.25;
const MINIMUM_PURCHASE_NGN = 5.25;
const MAX_PRIMARY_PURCHASE_NGN = 10_762_500_000;

type InputMode = "NGN" | "USDC";

function generateQuoteReference() {
  return `DNGT-Q-${Date.now()}-${crypto
    .randomUUID()
    .replace(/-/g, "")
    .slice(0, 8)
    .toUpperCase()}`;
}

export async function POST(request: Request) {
  try {
    // --------------------------------------------------
    // 1. Get authenticated Supabase user
    // --------------------------------------------------

    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) {
      console.error("AUTH LOOKUP ERROR:", authError);
    }

    console.log("AUTH USER ID:", user?.id ?? null);
    console.log("AUTH USER EMAIL:", user?.email ?? null);

    // --------------------------------------------------
    // 2. Parse request
    // --------------------------------------------------

    let body: {
      inputMode?: InputMode;
      inputAmount?: number;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          error: "Invalid request body.",
        },
        { status: 400 },
      );
    }

    const inputMode = body.inputMode;
    const inputAmount = Number(body.inputAmount);

    if (
      inputMode !== "NGN" &&
      inputMode !== "USDC"
    ) {
      return NextResponse.json(
        {
          error:
            "Payment currency must be NGN or USDC.",
        },
        { status: 400 },
      );
    }

    if (
      !Number.isFinite(inputAmount) ||
      inputAmount <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Enter a valid purchase amount.",
        },
        { status: 400 },
      );
    }

    // --------------------------------------------------
    // 3. Get current server-side USDC/NGN rate
    // --------------------------------------------------

    const baseUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      new URL(request.url).origin;

    const fxResponse = await fetch(
      `${baseUrl}/api/fx/usdc-ngn`,
      {
        cache: "no-store",
      },
    );

    if (!fxResponse.ok) {
      return NextResponse.json(
        {
          error:
            "Unable to obtain the current USDC exchange rate.",
        },
        { status: 503 },
      );
    }

    const fxData = await fxResponse.json();

    const fxRate = Number(
      fxData?.rate ??
        fxData?.fxRate ??
        fxData?.ngnPerUsdc,
    );

    if (
      !Number.isFinite(fxRate) ||
      fxRate <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid USDC exchange rate.",
        },
        { status: 503 },
      );
    }

    // --------------------------------------------------
    // 4. Convert everything into NGN
    // --------------------------------------------------

    const amountNgn =
      inputMode === "NGN"
        ? inputAmount
        : inputAmount * fxRate;

    const amountUsdc =
      inputMode === "USDC"
        ? inputAmount
        : inputAmount / fxRate;

    // --------------------------------------------------
    // 5. Validate purchase limits
    // --------------------------------------------------

    if (
      amountNgn < MINIMUM_PURCHASE_NGN
    ) {
      return NextResponse.json(
        {
          error:
            `Minimum purchase is ₦${MINIMUM_PURCHASE_NGN.toLocaleString(
              "en-NG",
            )}.`,
        },
        { status: 400 },
      );
    }

    if (
      amountNgn >
      MAX_PRIMARY_PURCHASE_NGN
    ) {
      return NextResponse.json(
        {
          error:
            "This amount exceeds the maximum primary purchase.",
        },
        { status: 400 },
      );
    }

    // --------------------------------------------------
    // 6. Calculate DNGT
    // --------------------------------------------------

    const tokenAmount =
      amountNgn / TOKEN_PRICE_NGN;

    if (
      !Number.isFinite(tokenAmount) ||
      tokenAmount <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Unable to calculate token amount.",
        },
        { status: 400 },
      );
    }

    // --------------------------------------------------
    // 7. Quote expires in 10 minutes
    // --------------------------------------------------

    const expiresAt = new Date(
      Date.now() + 10 * 60 * 1000,
    ).toISOString();

    const quoteReference =
      generateQuoteReference();

    // --------------------------------------------------
    // 8. Create quote using service role
    // --------------------------------------------------

    const admin = createAdminClient();

    const {
      data: quote,
      error,
    } = await admin
      .from("purchase_quotes")
      .insert({
        // Authenticated users are linked to their account.
        // Guests remain wallet-only with NULL.
        user_id: user?.id ?? null,

        quote_reference: quoteReference,
        input_mode: inputMode,
        input_amount: inputAmount,
        fx_rate_ngn_per_usdc: fxRate,
        amount_ngn: amountNgn,
        amount_usdc: amountUsdc,
        token_price_ngn: TOKEN_PRICE_NGN,
        token_amount: tokenAmount,
        expires_at: expiresAt,
        status: "ACTIVE",
      })
      .select(
        `
          id,
          user_id,
          quote_reference,
          input_mode,
          input_amount,
          fx_rate_ngn_per_usdc,
          amount_ngn,
          amount_usdc,
          token_price_ngn,
          token_amount,
          expires_at,
          status
        `,
      )
      .single();

    console.log(
      "PURCHASE QUOTE CREATED:",
      {
        quoteId: quote?.id ?? null,
        userId: quote?.user_id ?? null,
        quoteReference:
          quote?.quote_reference ?? null,
        tokenAmount:
          quote?.token_amount ?? null,
      },
    );

    // --------------------------------------------------
    // 9. Handle quote creation failure
    // --------------------------------------------------

    if (error || !quote) {
      console.error(
        "Purchase quote creation failed:",
        error,
      );

      return NextResponse.json(
        {
          error:
            error?.message ||
            "Unable to create purchase quote.",
          details:
            error?.details || null,
          hint:
            error?.hint || null,
          code:
            error?.code || null,
        },
        { status: 500 },
      );
    }

    // --------------------------------------------------
    // 10. Return normalized quote
    // --------------------------------------------------

    return NextResponse.json({
      success: true,

      quote: {
        id: quote.id,

        quoteReference:
          quote.quote_reference,

        inputMode:
          quote.input_mode,

        inputAmount:
          Number(quote.input_amount),

        fxRateNgnPerUsdc:
          Number(
            quote.fx_rate_ngn_per_usdc,
          ),

        amountNgn:
          Number(quote.amount_ngn),

        amountUsdc:
          Number(quote.amount_usdc),

        tokenPriceNgn:
          Number(quote.token_price_ngn),

        tokenAmount:
          Number(quote.token_amount),

        expiresAt:
          quote.expires_at,

        status:
          quote.status,
      },
    });
  } catch (error) {
    console.error(
      "Purchase quote API error:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create purchase quote.",
      },
      { status: 500 },
    );
  }
}