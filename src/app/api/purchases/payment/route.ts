import { NextResponse } from "next/server";
import { getAddress } from "viem";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  console.log("AUTH USER ID:", user?.id ?? null);
console.log("AUTH USER EMAIL:", user?.email ?? null);

  if (authError) {
    console.error("AUTH LOOKUP ERROR:", authError);
    return NextResponse.json(
      { error: "Unable to verify your account." },
      { status: 401 },
    );
  }

  if (!user) {
    return NextResponse.json(
      { error: "Create an account before buying DNGT." },
      { status: 401 },
    );
  }

  if (!user.email_confirmed_at) {
    return NextResponse.json(
      { error: "Verify your email before buying DNGT." },
      { status: 403 },
    );
  }

  const admin = createAdminClient();
  try {
    // --------------------------------------------------
    // 1. Parse request body
    // --------------------------------------------------
    let body: {
      quoteId?: string;
      walletAddress?: string;
    };

    try {
      body = await request.json();

      console.log("PAYMENT REQUEST BODY:", {
        quoteId: body.quoteId,
        walletAddress: body.walletAddress,
      });
    } catch (error) {
      console.error("PAYMENT REQUEST BODY PARSE ERROR:", error);

      return NextResponse.json(
        {
          error: "Invalid request body.",
        },
        { status: 400 },
      );
    }

    // --------------------------------------------------
    // 2. Validate required fields
    // --------------------------------------------------
    if (!body.quoteId || !body.walletAddress) {
      console.error("PAYMENT REQUEST MISSING FIELDS:", {
        quoteId: body.quoteId,
        walletAddress: body.walletAddress,
      });

      return NextResponse.json(
        {
          error: "Quote ID and wallet address are required.",
        },
        { status: 400 },
      );
    }

    const quoteId = body.quoteId.trim();

    console.log("PAYMENT QUOTE ID:", quoteId);
    console.log("PAYMENT WALLET INPUT:", body.walletAddress);

    // --------------------------------------------------
    // 3. Validate wallet + payment recipient
    // --------------------------------------------------
    let walletAddress: `0x${string}`;
    let paymentRecipient: `0x${string}`;

    try {
      walletAddress = getAddress(body.walletAddress);

      console.log("NORMALIZED WALLET ADDRESS:", walletAddress);

      const recipient = process.env.DNGT_PAYMENT_WALLET;

      if (!recipient) {
        console.error(
          "DNGT_PAYMENT_WALLET IS NOT CONFIGURED.",
        );

        throw new Error(
          "DNGT_PAYMENT_WALLET is not configured.",
        );
      }

      paymentRecipient = getAddress(recipient);

      console.log(
        "PAYMENT RECIPIENT:",
        paymentRecipient,
      );
    } catch (error) {
      console.error(
        "WALLET / PAYMENT CONFIGURATION ERROR:",
        error,
      );

      return NextResponse.json(
        {
          error:
            "Invalid wallet or payment configuration.",
        },
        { status: 503 },
      );
    }

    // --------------------------------------------------
    // 4. Create admin Supabase client
    // --------------------------------------------------
    const admin = createAdminClient();

    console.log(
      "SUPABASE ADMIN CLIENT CREATED.",
    );

    // --------------------------------------------------
    // 5. Look up purchase quote
    // The quote must belong to the authenticated user.
    // --------------------------------------------------
    console.log(
      "LOOKING UP PURCHASE QUOTE:",
      quoteId,
    );

    const {
      data: quote,
      error: quoteError,
    } = await admin
      .from("purchase_quotes")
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
      .eq("id", quoteId)
      .maybeSingle();

    console.log(
      "PURCHASE QUOTE LOOKUP RESULT:",
      {
        quote,
        quoteError,
      },
    );

    // --------------------------------------------------
    // 6. Handle quote lookup error
    // --------------------------------------------------
    if (quoteError) {
      console.error(
        "PURCHASE QUOTE DATABASE ERROR:",
        {
          quoteId,
          message: quoteError.message,
          details: quoteError.details,
          hint: quoteError.hint,
          code: quoteError.code,
        },
      );

      return NextResponse.json(
        {
          error:
            "Unable to look up purchase quote.",
          details: quoteError.message,
          code: quoteError.code,
        },
        { status: 500 },
      );
    }

    // --------------------------------------------------
    // 7. Handle missing quote
    // --------------------------------------------------
    if (!quote) {
      console.error(
        "PURCHASE QUOTE DOES NOT EXIST:",
        {
          quoteId,
        },
      );

      return NextResponse.json(
        {
          error:
            "Purchase quote does not exist.",
          quoteId,
        },
        { status: 404 },
      );
    }

    if (quote.user_id !== user.id) {
      return NextResponse.json(
        { error: "This purchase quote belongs to another account." },
        { status: 403 },
      );
    }

    console.log(
      "PURCHASE QUOTE FOUND:",
      {
        id: quote.id,
        quoteReference:
          quote.quote_reference,
        userId: quote.user_id,
        inputMode: quote.input_mode,
        inputAmount: quote.input_amount,
        amountNgn: quote.amount_ngn,
        amountUsdc: quote.amount_usdc,
        tokenAmount: quote.token_amount,
        status: quote.status,
        expiresAt: quote.expires_at,
      },
    );

    // --------------------------------------------------
    // 8. Validate quote status
    // --------------------------------------------------
    if (quote.status !== "ACTIVE") {
      console.error(
        "PURCHASE QUOTE IS NOT ACTIVE:",
        {
          quoteId: quote.id,
          status: quote.status,
        },
      );

      return NextResponse.json(
        {
          error:
            "This purchase quote is no longer active.",
          status: quote.status,
        },
        { status: 409 },
      );
    }

    // --------------------------------------------------
    // 9. Validate quote expiry
    // --------------------------------------------------
    const expiresAt =
      new Date(quote.expires_at).getTime();

    const now = Date.now();

    console.log(
      "QUOTE EXPIRY CHECK:",
      {
        quoteId: quote.id,
        expiresAt: quote.expires_at,
        expiresAtMs: expiresAt,
        nowMs: now,
        expired: expiresAt <= now,
      },
    );

    if (expiresAt <= now) {
      console.log(
        "QUOTE EXPIRED. MARKING AS EXPIRED:",
        quote.id,
      );

      const {
        error: expireError,
      } = await admin
        .from("purchase_quotes")
        .update({
          status: "EXPIRED",
        })
        .eq("id", quote.id)
        .eq("status", "ACTIVE");

      if (expireError) {
        console.error(
          "FAILED TO MARK QUOTE EXPIRED:",
          expireError,
        );
      }

      return NextResponse.json(
        {
          error:
            "This purchase quote has expired.",
        },
        { status: 409 },
      );
    }

    // --------------------------------------------------
    // 10. Determine network
    // --------------------------------------------------
    const configuredChain =
      process.env.NEXT_PUBLIC_DNGT_CHAIN;

    console.log(
      "DNGT CHAIN CONFIG:",
      configuredChain,
    );

    const isMainnet =
  configuredChain === "base-mainnet";

    const network = isMainnet
      ? "BASE"
      : "BASE_SEPOLIA";

    console.log(
      "PAYMENT NETWORK:",
      network,
    );

    // --------------------------------------------------
    // 11. Select USDC contract
    // --------------------------------------------------
    const tokenContract = isMainnet
      ? process.env
          .NEXT_PUBLIC_USDC_BASE_MAINNET
      : process.env
          .NEXT_PUBLIC_USDC_BASE_SEPOLIA;

    console.log(
      "USDC CONTRACT:",
      tokenContract,
    );

    if (!tokenContract) {
      console.error(
        "USDC CONTRACT IS NOT CONFIGURED:",
        {
          network,
          isMainnet,
        },
      );

      return NextResponse.json(
        {
          error:
            "USDC contract is not configured.",
        },
        { status: 503 },
      );
    }

    // Validate contract address.
    let normalizedTokenContract: `0x${string}`;

    try {
      normalizedTokenContract =
        getAddress(tokenContract);

      console.log(
        "NORMALIZED USDC CONTRACT:",
        normalizedTokenContract,
      );
    } catch (error) {
      console.error(
        "INVALID USDC CONTRACT ADDRESS:",
        {
          tokenContract,
          error,
        },
      );

      return NextResponse.json(
        {
          error:
            "Configured USDC contract address is invalid.",
        },
        { status: 503 },
      );
    }

    // --------------------------------------------------
    // 12. Check for existing payment session
    // --------------------------------------------------
    console.log(
      "CHECKING FOR EXISTING PAYMENT SESSION:",
      {
        quoteId: quote.id,
      },
    );

    const {
      data: existingPayment,
      error: existingPaymentError,
    } = await admin
      .from("purchase_payments")
      .select(
        `
          id,
          quote_id,
          user_id,
          status,
          wallet_address,
          expected_amount_usdc,
          network,
          token_symbol,
          token_contract,
          created_at
        `,
      )
      .eq("quote_id", quote.id)
      .maybeSingle();

    console.log(
      "EXISTING PAYMENT LOOKUP RESULT:",
      {
        existingPayment,
        existingPaymentError,
      },
    );

    if (existingPaymentError) {
      console.error(
        "EXISTING PAYMENT LOOKUP ERROR:",
        {
          message:
            existingPaymentError.message,
          details:
            existingPaymentError.details,
          hint:
            existingPaymentError.hint,
          code:
            existingPaymentError.code,
        },
      );

      return NextResponse.json(
        {
          error:
            "Unable to check existing payment session.",
          details:
            existingPaymentError.message,
          code:
            existingPaymentError.code,
        },
        { status: 500 },
      );
    }

    // --------------------------------------------------
    // 13. Existing payment session
    // --------------------------------------------------
    if (existingPayment) {
      if (existingPayment.user_id !== user.id) {
        return NextResponse.json(
          { error: "This payment session belongs to another account." },
          { status: 403 },
        );
      }

      console.log(
        "EXISTING PAYMENT SESSION FOUND:",
        {
          paymentId: existingPayment.id,
          quoteId: existingPayment.quote_id,
          status: existingPayment.status,
          wallet:
            existingPayment.wallet_address,
          expectedAmount:
            existingPayment.expected_amount_usdc,
        },
      );

      let existingWallet: `0x${string}`;

      try {
        existingWallet = getAddress(
          existingPayment.wallet_address,
        );
      } catch (error) {
        console.error(
          "EXISTING PAYMENT HAS INVALID WALLET:",
          {
            paymentId: existingPayment.id,
            wallet:
              existingPayment.wallet_address,
            error,
          },
        );

        return NextResponse.json(
          {
            error:
              "Existing payment session contains an invalid wallet address.",
          },
          { status: 500 },
        );
      }

      console.log(
        "EXISTING PAYMENT WALLET COMPARISON:",
        {
          existingWallet,
          currentWallet: walletAddress,
          matches:
            existingWallet === walletAddress,
        },
      );

      /*
       * Do not allow another wallet to take
       * over an existing quote.
       */
      if (existingWallet !== walletAddress) {
        console.error(
          "WALLET MISMATCH FOR EXISTING PAYMENT:",
          {
            paymentId: existingPayment.id,
            quoteId: quote.id,
            existingWallet,
            currentWallet: walletAddress,
          },
        );

        return NextResponse.json(
          {
            error:
              "This purchase quote is already assigned to another wallet.",
          },
          { status: 409 },
        );
      }

      console.log(
        "RETURNING EXISTING PAYMENT SESSION:",
        existingPayment.id,
      );

      return NextResponse.json({
        success: true,
        payment: {
          id: existingPayment.id,
          quoteId: quote.id,
          walletAddress:
            existingPayment.wallet_address,
          network,
          tokenSymbol: "USDC",
          tokenContract:
            normalizedTokenContract,
          expectedAmountUsdc:
            Number(
              existingPayment.expected_amount_usdc,
            ),
          recipientAddress:
            paymentRecipient,
          status: existingPayment.status,
        },
      });
    }

    // --------------------------------------------------
    // 14. Create new payment session
    // --------------------------------------------------
    console.log(
      "CREATING NEW PAYMENT SESSION:",
      {
        quoteId: quote.id,
        walletAddress,
        network,
        tokenSymbol: "USDC",
        tokenContract:
          normalizedTokenContract,
        expectedAmountUsdc:
          quote.amount_usdc,
        recipientAddress:
          paymentRecipient,
      },
    );

    const {
      data: payment,
      error: paymentError,
    } = await admin
      .from("purchase_payments")
      .insert({
        user_id: user.id,
        quote_id: quote.id,
        wallet_address: walletAddress,
        network,
        token_symbol: "USDC",
        token_contract:
          normalizedTokenContract,
        expected_amount_usdc:
          quote.amount_usdc,
        status: "PENDING",
      })
      .select(
        `
          id,
          quote_id,
          wallet_address,
          network,
          token_symbol,
          token_contract,
          expected_amount_usdc,
          status,
          created_at
        `,
      )
      .single();

    console.log(
      "PAYMENT INSERT RESULT:",
      {
        payment,
        paymentError,
      },
    );

    // --------------------------------------------------
    // 15. Handle payment creation failure
    // --------------------------------------------------
    if (paymentError || !payment) {
      console.error(
        "PAYMENT SESSION CREATION FAILED:",
        {
          paymentError,
          payment,
          quoteId: quote.id,
          walletAddress,
          network,
          expectedAmountUsdc:
            quote.amount_usdc,
        },
      );

      return NextResponse.json(
        {
          error:
            paymentError?.message ||
            "Unable to create payment session.",
          details:
            paymentError?.details || null,
          hint:
            paymentError?.hint || null,
          code:
            paymentError?.code || null,
        },
        { status: 500 },
      );
    }

    // --------------------------------------------------
    // 16. Success
    // --------------------------------------------------
    console.log(
      "PAYMENT SESSION CREATED SUCCESSFULLY:",
      {
        paymentId: payment.id,
        quoteId: payment.quote_id,
        walletAddress:
          payment.wallet_address,
        network: payment.network,
        expectedAmountUsdc:
          payment.expected_amount_usdc,
        status: payment.status,
      },
    );

    console.log(
      "========== DNGT PAYMENT SESSION END ==========",
    );

    return NextResponse.json({
      success: true,
      payment: {
        id: payment.id,
        quoteId: payment.quote_id,
        walletAddress:
          payment.wallet_address,
        network: payment.network,
        tokenSymbol:
          payment.token_symbol,
        tokenContract:
          payment.token_contract,
        expectedAmountUsdc:
          Number(
            payment.expected_amount_usdc,
          ),
        recipientAddress:
          paymentRecipient,
        status: payment.status,
      },
    });
  } catch (error) {
    console.error(
      "========== DNGT PAYMENT SESSION FATAL ERROR ==========",
    );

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