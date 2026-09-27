import { NextResponse } from "next/server";
import {
  createPublicClient,
  decodeEventLog,
  getAddress,
  http,
  parseAbiItem,
  parseUnits,
} from "viem";
import { base, baseSepolia } from "viem/chains";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const transferEvent = parseAbiItem(
  "event Transfer(address indexed from, address indexed to, uint256 value)",
);

function formatUsdcAmount(raw: bigint): string {
  const decimals = BigInt(1000000);
  const whole = raw / decimals;
  const fraction = raw % decimals;

  if (fraction === BigInt(0)) {
    return whole.toString();
  }

  return `${whole}.${fraction
    .toString()
    .padStart(6, "0")
    .replace(/0+$/, "")}`;
}

function getChainConfig() {
  const isMainnet =
  process.env.NEXT_PUBLIC_DNGT_CHAIN === "base-mainnet";

  return {
    isMainnet,
    chain: isMainnet ? base : baseSepolia,
    network: isMainnet ? "BASE" : "BASE_SEPOLIA",
    usdcAddress: isMainnet
      ? process.env.NEXT_PUBLIC_USDC_BASE_MAINNET
      : process.env.NEXT_PUBLIC_USDC_BASE_SEPOLIA,
    rpcUrl: isMainnet
      ? process.env.BASE_RPC_URL ||
        "https://mainnet.base.org"
      : process.env.BASE_SEPOLIA_RPC_URL ||
        "https://sepolia.base.org",
  };
}

export async function POST(request: Request) {
  console.log(
    "========== DNGT PAYMENT VERIFICATION START ==========",
  );

  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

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

    // --------------------------------------------------
    // 1. Parse request
    // --------------------------------------------------

    let body: {
      paymentId?: string;
      transactionHash?: string;
    };

    try {
      body = await request.json();

      console.log("VERIFICATION REQUEST BODY:", {
        paymentId: body.paymentId,
        transactionHash: body.transactionHash,
      });
    } catch (error) {
      console.error(
        "VERIFICATION REQUEST BODY PARSE ERROR:",
        error,
      );

      return NextResponse.json(
        {
          error: "Invalid request body.",
        },
        { status: 400 },
      );
    }

    // --------------------------------------------------
    // 2. Validate request
    // --------------------------------------------------

    if (!body.paymentId || !body.transactionHash) {
      console.error(
        "VERIFICATION REQUEST MISSING FIELDS:",
        {
          paymentId: body.paymentId,
          transactionHash: body.transactionHash,
        },
      );

      return NextResponse.json(
        {
          error:
            "Payment ID and transaction hash are required.",
        },
        { status: 400 },
      );
    }

    const paymentId = body.paymentId.trim();
    const txHash = body.transactionHash.trim();

    console.log("VERIFICATION PAYMENT ID:", paymentId);
    console.log("VERIFICATION TX HASH:", txHash);

    // --------------------------------------------------
    // 3. Validate transaction hash
    // --------------------------------------------------

    if (!/^0x[a-fA-F0-9]{64}$/.test(txHash)) {
      console.error(
        "INVALID TRANSACTION HASH:",
        txHash,
      );

      return NextResponse.json(
        {
          error: "Invalid transaction hash.",
        },
        { status: 400 },
      );
    }

    // --------------------------------------------------
    // 4. Chain configuration
    // --------------------------------------------------

    const config = getChainConfig();

    console.log("CHAIN CONFIG:", {
      isMainnet: config.isMainnet,
      network: config.network,
      chainId: config.chain.id,
      usdcAddress: config.usdcAddress,
      rpcUrl: config.rpcUrl,
    });

    if (!config.usdcAddress) {
      console.error(
        "MISSING USDC CONTRACT CONFIGURATION.",
      );

      return NextResponse.json(
        {
          error:
            "USDC contract is not configured.",
        },
        { status: 503 },
      );
    }

    // --------------------------------------------------
    // 5. Payment recipient
    // --------------------------------------------------

    const recipientEnv =
      process.env.DNGT_PAYMENT_WALLET;

    if (!recipientEnv) {
      console.error(
        "MISSING DNGT_PAYMENT_WALLET.",
      );

      return NextResponse.json(
        {
          error:
            "Payment recipient is not configured.",
        },
        { status: 503 },
      );
    }

    let expectedTokenContract: `0x${string}`;
    let expectedRecipient: `0x${string}`;

    try {
      expectedTokenContract = getAddress(
        config.usdcAddress,
      );

      expectedRecipient = getAddress(
        recipientEnv,
      );

      console.log(
        "EXPECTED USDC CONTRACT:",
        expectedTokenContract,
      );

      console.log(
        "EXPECTED PAYMENT RECIPIENT:",
        expectedRecipient,
      );
    } catch (error) {
      console.error(
        "INVALID PAYMENT CONFIGURATION:",
        error,
      );

      return NextResponse.json(
        {
          error:
            "Invalid payment configuration.",
        },
        { status: 503 },
      );
    }

    // --------------------------------------------------
    // 6. Admin Supabase client
    // --------------------------------------------------

    const admin = createAdminClient();

    console.log(
      "SUPABASE ADMIN CLIENT CREATED.",
    );

    // --------------------------------------------------
    // 7. Find payment session
    //
    // The payment must belong to the authenticated user.
    // --------------------------------------------------

    console.log(
      "LOOKING UP PAYMENT SESSION:",
      paymentId,
    );

    const {
      data: payment,
      error: paymentError,
    } = await admin
      .from("purchase_payments")
      .select(
        `
          id,
          user_id,
          quote_id,
          wallet_address,
          network,
          token_symbol,
          token_contract,
          expected_amount_usdc,
          status,
          transaction_hash
        `,
      )
      .eq("id", paymentId)
      .eq("user_id", user.id)
      .maybeSingle();

    console.log(
      "PAYMENT LOOKUP RESULT:",
      {
        payment,
        paymentError,
      },
    );

    if (paymentError) {
      console.error(
        "PAYMENT LOOKUP DATABASE ERROR:",
        {
          message: paymentError.message,
          details: paymentError.details,
          hint: paymentError.hint,
          code: paymentError.code,
        },
      );

      return NextResponse.json(
        {
          error:
            "Unable to look up payment session.",
          details: paymentError.message,
          code: paymentError.code,
        },
        { status: 500 },
      );
    }

    if (!payment) {
      console.error(
        "PAYMENT SESSION NOT FOUND:",
        paymentId,
      );

      return NextResponse.json(
        {
          error:
            "Payment session not found.",
        },
        { status: 404 },
      );
    }

    console.log(
      "PAYMENT SESSION FOUND:",
      {
        id: payment.id,
        userId: payment.user_id,
        quoteId: payment.quote_id,
        walletAddress:
          payment.wallet_address,
        network: payment.network,
        tokenSymbol:
          payment.token_symbol,
        tokenContract:
          payment.token_contract,
        expectedAmountUsdc:
          payment.expected_amount_usdc,
        status: payment.status,
        transactionHash:
          payment.transaction_hash,
      },
    );

    // --------------------------------------------------
    // 8. Already confirmed?
    // --------------------------------------------------

    if (payment.status === "CONFIRMED") {
      console.log(
        "PAYMENT ALREADY CONFIRMED:",
        {
          paymentId: payment.id,
          transactionHash:
            payment.transaction_hash,
        },
      );

      return NextResponse.json({
        success: true,
        alreadyConfirmed: true,
        transactionHash:
          payment.transaction_hash,
      });
    }

    // --------------------------------------------------
    // 9. Validate payment status
    // --------------------------------------------------

    if (
      ![
        "PENDING",
        "SUBMITTED",
        "VERIFYING",
      ].includes(payment.status)
    ) {
      console.error(
        "PAYMENT CANNOT BE VERIFIED FROM CURRENT STATUS:",
        {
          paymentId: payment.id,
          status: payment.status,
        },
      );

      return NextResponse.json(
        {
          error: `Payment cannot be verified from status ${payment.status}.`,
        },
        { status: 409 },
      );
    }

    // --------------------------------------------------
    // 10. Validate payment network
    // --------------------------------------------------

    if (payment.network !== config.network) {
      console.error(
        "PAYMENT NETWORK MISMATCH:",
        {
          paymentNetwork:
            payment.network,
          expectedNetwork:
            config.network,
        },
      );

      return NextResponse.json(
        {
          error:
            "Payment network mismatch.",
        },
        { status: 409 },
      );
    }

    // --------------------------------------------------
    // 11. Validate token
    // --------------------------------------------------

    if (payment.token_symbol !== "USDC") {
      console.error(
        "PAYMENT TOKEN SYMBOL MISMATCH:",
        {
          paymentToken:
            payment.token_symbol,
          expectedToken: "USDC",
        },
      );

      return NextResponse.json(
        {
          error:
            "Payment token mismatch.",
        },
        { status: 409 },
      );
    }

    // --------------------------------------------------
    // 12. Validate USDC contract
    // --------------------------------------------------

    let paymentTokenContract: `0x${string}`;

    try {
      paymentTokenContract = getAddress(
        payment.token_contract,
      );
    } catch (error) {
      console.error(
        "PAYMENT HAS INVALID TOKEN CONTRACT:",
        {
          tokenContract:
            payment.token_contract,
          error,
        },
      );

      return NextResponse.json(
        {
          error:
            "Payment token contract is invalid.",
        },
        { status: 409 },
      );
    }

    console.log(
      "PAYMENT TOKEN CONTRACT CHECK:",
      {
        paymentTokenContract,
        expectedTokenContract,
        matches:
          paymentTokenContract ===
          expectedTokenContract,
      },
    );

    if (
      paymentTokenContract !==
      expectedTokenContract
    ) {
      return NextResponse.json(
        {
          error:
            "Payment token contract mismatch.",
        },
        { status: 409 },
      );
    }

    // --------------------------------------------------
    // 13. Find purchase quote
    //
    // The quote must belong to the authenticated user.
    // --------------------------------------------------

    console.log(
      "LOOKING UP PURCHASE QUOTE:",
      payment.quote_id,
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
          amount_usdc,
          token_amount,
          expires_at,
          status
        `,
      )
      .eq("id", payment.quote_id)
      .eq("user_id", user.id)
      .maybeSingle();

    console.log(
      "QUOTE LOOKUP RESULT:",
      {
        quote,
        quoteError,
      },
    );

    if (quoteError) {
      console.error(
        "QUOTE LOOKUP DATABASE ERROR:",
        {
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

    if (!quote) {
      console.error(
        "PURCHASE QUOTE NOT FOUND:",
        {
          quoteId: payment.quote_id,
        },
      );

      return NextResponse.json(
        {
          error:
            "Purchase quote not found.",
        },
        { status: 404 },
      );
    }

    console.log(
      "PURCHASE QUOTE FOUND:",
      {
        id: quote.id,
        userId: quote.user_id,
        amountUsdc: quote.amount_usdc,
        tokenAmount: quote.token_amount,
        status: quote.status,
        expiresAt: quote.expires_at,
      },
    );

    // --------------------------------------------------
    // 14. Validate quote status / expiry
    // --------------------------------------------------

    const quoteExpired =
      new Date(
        quote.expires_at,
      ).getTime() <= Date.now();

    console.log(
      "QUOTE VALIDITY CHECK:",
      {
        status: quote.status,
        expiresAt: quote.expires_at,
        expired: quoteExpired,
      },
    );

    if (
      quote.status !== "ACTIVE" ||
      quoteExpired
    ) {
      console.error(
        "PURCHASE QUOTE IS NO LONGER ACTIVE:",
        {
          quoteId: quote.id,
          status: quote.status,
          expired: quoteExpired,
        },
      );

      return NextResponse.json(
        {
          error:
            "This purchase quote has expired.",
        },
        { status: 409 },
      );
    }

    // --------------------------------------------------
    // 15. Validate wallet stored in payment
    // --------------------------------------------------

    let expectedSender: `0x${string}`;

    try {
      expectedSender = getAddress(
        payment.wallet_address,
      );
    } catch (error) {
      console.error(
        "INVALID PAYMENT WALLET ADDRESS:",
        {
          wallet:
            payment.wallet_address,
          error,
        },
      );

      return NextResponse.json(
        {
          error:
            "Payment wallet address is invalid.",
        },
        { status: 409 },
      );
    }

    console.log(
      "EXPECTED PAYMENT SENDER:",
      expectedSender,
    );

    // --------------------------------------------------
    // 16. Expected USDC amount
    // --------------------------------------------------

    const expectedAmount = parseUnits(
      String(payment.expected_amount_usdc),
      6,
    );

    console.log(
      "EXPECTED USDC AMOUNT:",
      {
        decimal:
          payment.expected_amount_usdc,
        raw:
          expectedAmount.toString(),
      },
    );

    // --------------------------------------------------
    // 17. Blockchain client
    // --------------------------------------------------

    console.log(
      "CREATING BLOCKCHAIN CLIENT:",
      {
        network: config.network,
        chainId: config.chain.id,
        rpcUrl: config.rpcUrl,
      },
    );

    const publicClient =
      createPublicClient({
        chain: config.chain,
        transport: http(
          config.rpcUrl,
        ),
      });

    // --------------------------------------------------
    // 18. Fetch transaction + receipt
    // --------------------------------------------------

    let transaction;
    let receipt;

    try {
      console.log(
        "FETCHING TRANSACTION:",
        txHash,
      );

      transaction =
        await publicClient.getTransaction({
          hash:
            txHash as `0x${string}`,
        });

      console.log(
        "TRANSACTION FOUND:",
        {
          hash: transaction.hash,
          from: transaction.from,
          to: transaction.to,
          blockNumber:
            transaction.blockNumber,
        },
      );

      console.log(
        "FETCHING TRANSACTION RECEIPT:",
        txHash,
      );

      receipt =
        await publicClient.getTransactionReceipt(
          {
            hash:
              txHash as `0x${string}`,
          },
        );

      console.log(
        "TRANSACTION RECEIPT FOUND:",
        {
          status: receipt.status,
          blockNumber:
            receipt.blockNumber,
          logCount:
            receipt.logs.length,
        },
      );
    } catch (error) {
      console.error(
        "BLOCKCHAIN LOOKUP FAILED:",
        error,
      );

      return NextResponse.json(
        {
          error:
            "Transaction could not be found on the selected network yet.",
        },
        { status: 409 },
      );
    }

    // --------------------------------------------------
    // 19. Validate transaction status
    // --------------------------------------------------

    if (receipt.status !== "success") {
      console.error(
        "TRANSACTION FAILED ON CHAIN:",
        {
          txHash,
          status: receipt.status,
        },
      );

      return NextResponse.json(
        {
          error:
            "The USDC transaction failed on-chain.",
        },
        { status: 409 },
      );
    }

   // --------------------------------------------------
// 20. Transaction sender validation
//
// Do NOT validate transaction.from.
//
// Some wallet/execution flows can have a transaction
// sender that differs from the wallet address that
// actually appears as the ERC-20 Transfer.from.
//
// The authoritative payment verification is performed
// below using the USDC Transfer event.
// --------------------------------------------------

console.log(
  "SKIPPING TRANSACTION.FROM VALIDATION:",
  {
    transactionFrom: transaction.from,
    expectedPaymentWallet: expectedSender,
  },
);

// --------------------------------------------------
// 21. Scan USDC Transfer events
// --------------------------------------------------

console.log(
  "SCANNING USDC TRANSFER EVENTS:",
  {
    expectedTokenContract,
    expectedSender,
    expectedRecipient,
    expectedAmount:
      expectedAmount.toString(),
    logCount:
      receipt.logs.length,
  },
);

let verifiedAmount = BigInt(0);
let matchingTransfer = false;
let matchingTransfers = 0;

for (
  let index = 0;
  index < receipt.logs.length;
  index++
) {
  const log = receipt.logs[index];

  console.log(
    `PROCESSING RECEIPT LOG ${index}:`,
    {
      address: log.address,
      topics: log.topics,
    },
  );

  let logAddress: `0x${string}`;

  try {
    logAddress = getAddress(
      log.address,
    );
  } catch {
    console.log(
      `LOG ${index} HAS INVALID ADDRESS. SKIPPING.`,
    );

    continue;
  }

  if (
    logAddress !==
    expectedTokenContract
  ) {
    console.log(
      `LOG ${index} IS NOT THE EXPECTED USDC CONTRACT. SKIPPING.`,
    );

    continue;
  }

  try {
    const decoded =
      decodeEventLog({
        abi: [transferEvent],
        data: log.data,
        topics: log.topics,
      });

    console.log(
      `DECODED USDC LOG ${index}:`,
      decoded,
    );

    if (
      decoded.eventName !==
      "Transfer"
    ) {
      continue;
    }

    const args =
      decoded.args as {
        from: `0x${string}`;
        to: `0x${string}`;
        value: bigint;
      };

    const transferFrom =
      getAddress(args.from);

    const transferTo =
      getAddress(args.to);

    console.log(
      `TRANSFER ${index}:`,
      {
        from: transferFrom,
        to: transferTo,
        value:
          args.value.toString(),
        expectedFrom:
          expectedSender,
        expectedTo:
          expectedRecipient,
        expectedValue:
          expectedAmount.toString(),
      },
    );

    if (
      transferFrom ===
        expectedSender &&
      transferTo ===
        expectedRecipient
    ) {
      verifiedAmount +=
        args.value;

      matchingTransfers++;

      console.log(
        `MATCHING USDC TRANSFER FOUND ${index}:`,
        {
          value:
            args.value.toString(),
          runningVerifiedAmount:
            verifiedAmount.toString(),
        },
      );

      if (
        args.value ===
        expectedAmount
      ) {
        matchingTransfer = true;

        console.log(
          "EXACT USDC AMOUNT MATCH FOUND.",
        );
      }
    }
  } catch (error) {
    console.log(
      `LOG ${index} COULD NOT BE DECODED AS USDC TRANSFER. SKIPPING.`,
      error,
    );
  }
}

    // --------------------------------------------------
    // 22. Final transfer verification
    // --------------------------------------------------

    console.log(
      "FINAL TRANSFER VERIFICATION:",
      {
        matchingTransfer,
        matchingTransfers,
        verifiedAmount:
          verifiedAmount.toString(),
        expectedAmount:
          expectedAmount.toString(),
        amountMatches:
          verifiedAmount ===
          expectedAmount,
      },
    );

    if (
      !matchingTransfer ||
      verifiedAmount !==
        expectedAmount
    ) {
      console.error(
        "USDC TRANSFER DOES NOT MATCH PAYMENT SESSION:",
        {
          txHash,
          paymentId: payment.id,
          expectedSender,
          expectedRecipient,
          expectedAmount:
            expectedAmount.toString(),
          verifiedAmount:
            verifiedAmount.toString(),
          matchingTransfer,
        },
      );

      return NextResponse.json(
        {
          error:
            "The verified USDC transfer does not match the payment session.",
        },
        { status: 409 },
      );
    }

    console.log(
      "USDC PAYMENT VERIFIED SUCCESSFULLY:",
      {
        paymentId: payment.id,
        quoteId: payment.quote_id,
        txHash,
        amountUsdc:
          payment.expected_amount_usdc,
      },
    );

    // --------------------------------------------------
    // 23. Finalize DNGT purchase
    // --------------------------------------------------

    console.log(
      "CALLING FINALIZE_DNGT_PURCHASE:",
      {
        paymentId: payment.id,
        txHash,
        blockNumber:
          Number(receipt.blockNumber),
        receivedAmountUsdc:
  formatUsdcAmount(verifiedAmount),
      },
    );

    const {
        data: finalized,
        error: finalizeError,
        } = await admin.rpc(
        "finalize_dngt_purchase",
        {
            p_payment_id: payment.id,
            p_tx_hash: txHash,
            p_block_number: Number(receipt.blockNumber),
            p_received_amount_usdc:
            formatUsdcAmount(verifiedAmount),
        },
        );

    console.log(
      "DNGT FINALIZATION RESULT:",
      {
        finalized,
        finalizeError,
      },
    );

    // --------------------------------------------------
    // 24. Settlement failure
    // --------------------------------------------------

    if (finalizeError) {
      console.error(
        "DNGT SETTLEMENT FAILED:",
        {
          message:
            finalizeError.message,
          details:
            finalizeError.details,
          hint:
            finalizeError.hint,
          code:
            finalizeError.code,
        },
      );

      return NextResponse.json(
        {
          error:
            "Payment was verified, but settlement could not be completed. Do not send another payment.",
          details:
            finalizeError.message,
          code:
            finalizeError.code,
        },
        { status: 500 },
      );
    }

    // --------------------------------------------------
    // 25. Success
    // --------------------------------------------------

    console.log(
      "DNGT PURCHASE FINALIZED SUCCESSFULLY:",
      {
        paymentId: payment.id,
        quoteId: payment.quote_id,
        txHash,
        settlement: finalized,
      },
    );

    console.log(
      "========== DNGT PAYMENT VERIFICATION END ==========",
    );

    return NextResponse.json({
      success: true,
      transactionHash: txHash,
      settlement: finalized,
    });
  } catch (error) {
    console.error(
      "========== DNGT PAYMENT VERIFICATION FATAL ERROR ==========",
    );

    console.error(
      "Payment verification API error:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to verify payment.",
      },
      { status: 503 },
    );
  }
}