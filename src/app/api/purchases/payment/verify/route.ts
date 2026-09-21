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

function getChainConfig() {
  const isMainnet =
    process.env.NEXT_PUBLIC_DNGT_CHAIN === "base";

  return {
    isMainnet,
    chain: isMainnet ? base : baseSepolia,
    network: isMainnet ? "BASE" : "BASE_SEPOLIA",
    usdcAddress: isMainnet
      ? process.env.NEXT_PUBLIC_USDC_BASE_MAINNET
      : process.env.NEXT_PUBLIC_USDC_BASE_SEPOLIA,
    rpcUrl: isMainnet
      ? process.env.BASE_RPC_URL || "https://mainnet.base.org"
      : process.env.BASE_SEPOLIA_RPC_URL ||
        "https://sepolia.base.org",
  };
}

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
      paymentId?: string;
      transactionHash?: string;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    if (!body.paymentId || !body.transactionHash) {
      return NextResponse.json(
        {
          error:
            "Payment ID and transaction hash are required.",
        },
        { status: 400 },
      );
    }

    const txHash = body.transactionHash.trim();

    if (!/^0x[a-fA-F0-9]{64}$/.test(txHash)) {
      return NextResponse.json(
        { error: "Invalid transaction hash." },
        { status: 400 },
      );
    }

    const config = getChainConfig();

    if (!config.usdcAddress) {
      console.error("Missing USDC contract configuration.");
      return NextResponse.json(
        { error: "USDC contract is not configured." },
        { status: 503 },
      );
    }

    const recipientEnv =
      process.env.DNGT_PAYMENT_WALLET;

    if (!recipientEnv) {
      console.error("Missing DNGT_PAYMENT_WALLET.");
      return NextResponse.json(
        { error: "Payment recipient is not configured." },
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
    } catch {
      return NextResponse.json(
        { error: "Invalid payment configuration." },
        { status: 503 },
      );
    }

    const admin = createAdminClient();

    const { data: payment, error: paymentError } =
      await admin
        .from("purchase_payments")
        .select(`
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
        `)
        .eq("id", body.paymentId)
        .eq("user_id", user.id)
        .single();

    if (paymentError || !payment) {
      return NextResponse.json(
        { error: "Payment session not found." },
        { status: 404 },
      );
    }

    if (payment.status === "CONFIRMED") {
      return NextResponse.json({
        success: true,
        alreadyConfirmed: true,
        transactionHash: payment.transaction_hash,
      });
    }

    if (
      !["PENDING", "SUBMITTED", "VERIFYING"].includes(
        payment.status,
      )
    ) {
      return NextResponse.json(
        {
          error: `Payment cannot be verified from status ${payment.status}.`,
        },
        { status: 409 },
      );
    }

    if (payment.network !== config.network) {
      return NextResponse.json(
        { error: "Payment network mismatch." },
        { status: 409 },
      );
    }

    if (payment.token_symbol !== "USDC") {
      return NextResponse.json(
        { error: "Payment token mismatch." },
        { status: 409 },
      );
    }

    if (
      getAddress(payment.token_contract) !==
      expectedTokenContract
    ) {
      return NextResponse.json(
        { error: "Payment token contract mismatch." },
        { status: 409 },
      );
    }

    const { data: quote, error: quoteError } =
      await admin
        .from("purchase_quotes")
        .select(`
          id,
          user_id,
          amount_usdc,
          token_amount,
          expires_at,
          status
        `)
        .eq("id", payment.quote_id)
        .eq("user_id", user.id)
        .single();

    if (quoteError || !quote) {
      return NextResponse.json(
        { error: "Purchase quote not found." },
        { status: 404 },
      );
    }

    if (
      quote.status !== "ACTIVE" ||
      new Date(quote.expires_at).getTime() <= Date.now()
    ) {
      return NextResponse.json(
        { error: "This purchase quote has expired." },
        { status: 409 },
      );
    }

    const publicClient = createPublicClient({
      chain: config.chain,
      transport: http(config.rpcUrl),
    });

    let transaction;
    let receipt;

    try {
      transaction = await publicClient.getTransaction({
        hash: txHash as `0x${string}`,
      });

      receipt = await publicClient.getTransactionReceipt({
        hash: txHash as `0x${string}`,
      });
    } catch (error) {
      console.error(
        "Blockchain lookup failed:",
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

    if (receipt.status !== "success") {
      return NextResponse.json(
        { error: "The USDC transaction failed on-chain." },
        { status: 409 },
      );
    }

    const expectedSender = getAddress(
    payment.wallet_address,
    );

    const expectedAmount = parseUnits(
      String(payment.expected_amount_usdc),
      6,
    );

    let verifiedAmount = BigInt(0);
    let matchingTransfer = false;

    for (const log of receipt.logs) {
      if (
        getAddress(log.address) !==
        expectedTokenContract
      ) {
        continue;
      }

      try {
        const decoded = decodeEventLog({
          abi: [transferEvent],
          data: log.data,
          topics: log.topics,
        });

        if (decoded.eventName !== "Transfer") {
          continue;
        }

        const args = decoded.args as {
          from: `0x${string}`;
          to: `0x${string}`;
          value: bigint;
        };

        if (
          getAddress(args.from) === expectedSender &&
          getAddress(args.to) === expectedRecipient
        ) {
          verifiedAmount += args.value;

          if (args.value === expectedAmount) {
            matchingTransfer = true;
          }
        }
      } catch {
        // Ignore unrelated logs.
      }
    }

    if (!matchingTransfer || verifiedAmount !== expectedAmount) {
      return NextResponse.json(
        {
          error:
            "The verified USDC transfer does not match the payment session.",
        },
        { status: 409 },
      );
    }

    const { data: finalized, error: finalizeError } =
      await admin.rpc("finalize_dngt_purchase", {
        p_payment_id: payment.id,
        p_tx_hash: txHash,
        p_block_number: Number(receipt.blockNumber),
        p_received_amount_usdc:
          payment.expected_amount_usdc,
      });

    if (finalizeError) {
      console.error(
        "DNGT settlement failed:",
        finalizeError,
      );

      return NextResponse.json(
        {
          error:
            "Payment was verified, but settlement could not be completed. Do not send another payment.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      transactionHash: txHash,
      settlement: finalized,
    });
  } catch (error) {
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
