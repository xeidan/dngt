import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAddress } from "viem";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 },
      );
    }

    let body: {
      quoteId?: string;
      walletAddress?: string;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    if (!body.quoteId || !body.walletAddress) {
      return NextResponse.json(
        { error: "Quote ID and wallet address are required." },
        { status: 400 },
      );
    }

    let walletAddress: `0x${string}`;

    try {
      walletAddress = getAddress(body.walletAddress);
    } catch {
      return NextResponse.json(
        { error: "Invalid wallet address." },
        { status: 400 },
      );
    }

    const admin = createAdminClient();

    const { data: quote, error: quoteError } = await admin
      .from("purchase_quotes")
      .select(`
        id,
        user_id,
        amount_usdc,
        token_amount,
        expires_at,
        status
      `)
      .eq("id", body.quoteId)
      .eq("user_id", user.id)
      .single();

    if (quoteError || !quote) {
      return NextResponse.json(
        { error: "Purchase quote not found." },
        { status: 404 },
      );
    }

    if (quote.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "This purchase quote is no longer active." },
        { status: 409 },
      );
    }

    if (new Date(quote.expires_at).getTime() <= Date.now()) {
      await admin
        .from("purchase_quotes")
        .update({ status: "EXPIRED" })
        .eq("id", quote.id)
        .eq("status", "ACTIVE");

      return NextResponse.json(
        { error: "This purchase quote has expired." },
        { status: 409 },
      );
    }

    const { data: existingPayment } = await admin
      .from("purchase_payments")
      .select("id, status")
      .eq("quote_id", quote.id)
      .maybeSingle();

    if (existingPayment) {
      return NextResponse.json({
        success: true,
        payment: {
          id: existingPayment.id,
          status: existingPayment.status,
        },
      });
    }

    const isMainnet =
    process.env.NEXT_PUBLIC_DNGT_CHAIN === "base";

    const network = isMainnet ? "BASE" : "BASE_SEPOLIA";

    const tokenContract = isMainnet
    ? process.env.NEXT_PUBLIC_USDC_BASE_MAINNET!
    : process.env.NEXT_PUBLIC_USDC_BASE_SEPOLIA!;

    const { data: payment, error: paymentError } = await admin
    .from("purchase_payments")
    .insert({
        user_id: user.id,
        quote_id: quote.id,
        wallet_address: walletAddress,
        network,
        token_symbol: "USDC",
        token_contract: tokenContract,
        expected_amount_usdc: quote.amount_usdc,
        status: "PENDING",
    })
    .select(`
        id,
        quote_id,
        wallet_address,
        network,
        token_symbol,
        token_contract,
        expected_amount_usdc,
        status
    `)
    .single();

    if (paymentError || !payment) {
      console.error(
        "Payment session creation failed:",
        paymentError,
      );

      return NextResponse.json(
        { error: "Unable to create payment session." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      payment: {
        id: payment.id,
        quoteId: payment.quote_id,
        walletAddress: payment.wallet_address,
        network: payment.network,
        tokenSymbol: payment.token_symbol,
        tokenContract: payment.token_contract,
        expectedAmountUsdc:
          payment.expected_amount_usdc,
        status: payment.status,
      },
    });
  } catch (error) {
    console.error(
      "Payment session API error:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create payment session.",
      },
      { status: 503 },
    );
  }
}