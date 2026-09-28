import { createHmac, timingSafeEqual } from "crypto";
import { after, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createPublicClient,
  decodeEventLog,
  http,
  parseUnits,
  type Address,
  type Hex,
} from "viem";
import { base } from "viem/chains";
import { processDngtSettlementQueue } from "@/lib/server/dngt-settlement-worker";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const TRANSFER_EVENT = {
  type: "event",
  name: "Transfer",
  inputs: [
    {
      indexed: true,
      name: "from",
      type: "address",
    },
    {
      indexed: true,
      name: "to",
      type: "address",
    },
    {
      indexed: false,
      name: "value",
      type: "uint256",
    },
  ],
} as const;

type AlchemyActivity = {
  blockNum?: string;
  hash?: string;
  fromAddress?: string;
  toAddress?: string;
  category?: string;
  asset?: string;
  value?: number;
  rawContract?: {
    rawValue?: string;
    address?: string;
    decimals?: number;
  };
  removed?: boolean;
};

type AlchemyPayload = {
  webhookId?: string;
  id?: string;
  createdAt?: string;
  type?: string;
  event?: {
    network?: string;
    activity?: AlchemyActivity[];
  };
};

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not configured`);
  }

  return value;
}

function normalizeAddress(value: string): Address {
  return value.toLowerCase() as Address;
}

function verifyAlchemySignature(
  rawBody: string,
  signature: string,
  signingKey: string,
): boolean {
  const expected = createHmac("sha256", signingKey)
    .update(rawBody, "utf8")
    .digest("hex");

  const expectedBuffer = Buffer.from(expected, "utf8");
  const receivedBuffer = Buffer.from(signature, "utf8");

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return timingSafeEqual(
    expectedBuffer,
    receivedBuffer,
  );
}

function getPublicClient() {
  return createPublicClient({
    chain: base,
    transport: http(
      getRequiredEnv("BASE_MAINNET_RPC_URL"),
    ),
  });
}

function getUsdcAddress(): Address {
  return normalizeAddress(
    process.env.NEXT_PUBLIC_USDC_BASE_MAINNET ||
      "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  );
}

function getPaymentWallet(): Address {
  return normalizeAddress(
    getRequiredEnv("DNGT_PAYMENT_WALLET"),
  );
}

async function verifyAndFinalizePayment(
  paymentId: string,
  transactionHash: Hex,
) {
  const admin = createAdminClient();
  const publicClient = getPublicClient();

  const { data: payment, error: paymentError } =
    await admin
      .from("purchase_payments")
      .select(
        `
          id,
          user_id,
          quote_id,
          wallet_address,
          network,
          token_contract,
          expected_amount_usdc,
          status
        `,
      )
      .eq("id", paymentId)
      .maybeSingle();

  if (paymentError) {
    throw new Error(
      `Failed to load payment: ${paymentError.message}`,
    );
  }

  if (!payment) {
    throw new Error("Payment session not found");
  }

  if (payment.status === "CONFIRMED") {
    return {
      alreadyConfirmed: true,
      paymentId,
    };
  }

  if (
    !["PENDING", "SUBMITTED", "VERIFYING"].includes(
      payment.status,
    )
  ) {
    return {
      ignored: true,
      paymentId,
      status: payment.status,
    };
  }

  const expectedSender = normalizeAddress(
    payment.wallet_address,
  );

  const expectedRecipient = getPaymentWallet();

  const expectedTokenContract =
    normalizeAddress(payment.token_contract);

  const configuredUsdc = getUsdcAddress();

  if (expectedTokenContract !== configuredUsdc) {
    throw new Error(
      "Payment session token contract does not match Base USDC",
    );
  }

  const expectedAmount = parseUnits(
    String(payment.expected_amount_usdc),
    6,
  );

  const receipt =
    await publicClient.getTransactionReceipt({
      hash: transactionHash,
    });

  if (receipt.status !== "success") {
    throw new Error(
      "USDC transaction failed on-chain",
    );
  }

  let verifiedAmount = BigInt(0);
  let matchingTransfer = false;

  for (const log of receipt.logs) {
    if (
      normalizeAddress(log.address) !==
      expectedTokenContract
    ) {
      continue;
    }

    try {
      const decoded = decodeEventLog({
        abi: [TRANSFER_EVENT],
        data: log.data,
        topics: log.topics,
      });

      if (decoded.eventName !== "Transfer") {
        continue;
      }

      const args = decoded.args as {
        from: Address;
        to: Address;
        value: bigint;
      };

      const from = normalizeAddress(args.from);
      const to = normalizeAddress(args.to);

      if (
        from === expectedSender &&
        to === expectedRecipient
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

  if (
    !matchingTransfer ||
    verifiedAmount !== expectedAmount
  ) {
    throw new Error(
      "Verified USDC transfer does not match payment session",
    );
  }

  const { data: finalized, error: finalizeError } =
    await admin.rpc("finalize_dngt_purchase", {
      p_payment_id: payment.id,
      p_tx_hash: transactionHash,
      p_block_number: Number(receipt.blockNumber),
      p_received_amount_usdc:
        verifiedAmount.toString(),
    });

  if (finalizeError) {
    throw new Error(
      `Failed to finalize DNGT purchase: ${finalizeError.message}`,
    );
  }

  return {
    success: true,
    paymentId: payment.id,
    transactionHash,
    finalized,
  };
}

export async function POST(request: Request) {
  try {
    const signingKey =
      process.env.ALCHEMY_WEBHOOK_SIGNING_KEY;

    if (!signingKey) {
      console.error(
        "[Alchemy webhook] Missing ALCHEMY_WEBHOOK_SIGNING_KEY",
      );

      return NextResponse.json(
        { error: "Webhook is not configured" },
        { status: 500 },
      );
    }

    const rawBody = await request.text();

    const signature = request.headers.get(
      "x-alchemy-signature",
    );

    if (!signature) {
      return NextResponse.json(
        { error: "Missing webhook signature" },
        { status: 401 },
      );
    }

    if (
      !verifyAlchemySignature(
        rawBody,
        signature,
        signingKey,
      )
    ) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 },
      );
    }

    let payload: AlchemyPayload;

    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400 },
      );
    }

    if (payload.type !== "ADDRESS_ACTIVITY") {
      return NextResponse.json({
        success: true,
        ignored: true,
        reason: "Unsupported webhook type",
      });
    }

    const network = payload.event?.network;

    if (
      network &&
      network !== "BASE_MAINNET"
    ) {
      return NextResponse.json({
        success: true,
        ignored: true,
        reason: "Unsupported network",
      });
    }

    const paymentWallet = getPaymentWallet();
    const usdcAddress = getUsdcAddress();

    const activities =
      payload.event?.activity ?? [];

    const relevantActivities =
      activities.filter((activity) => {
        if (activity.removed) return false;
        if (!activity.hash) return false;
        if (!activity.fromAddress) return false;
        if (!activity.toAddress) return false;

        if (
          normalizeAddress(activity.toAddress) !==
          paymentWallet
        ) {
          return false;
        }

        if (
          activity.category !== "token" &&
          activity.category !== "erc20"
        ) {
          return false;
        }

        if (
          activity.rawContract?.address &&
          normalizeAddress(
            activity.rawContract.address,
          ) !== usdcAddress
        ) {
          return false;
        }

        if (
          activity.asset &&
          activity.asset.toUpperCase() !== "USDC"
        ) {
          return false;
        }

        return true;
      });

    if (relevantActivities.length === 0) {
      return NextResponse.json({
        success: true,
        processed: 0,
      });
    }

    const admin = createAdminClient();

    let processed = 0;
    let finalizedPayments = 0;

    for (const activity of relevantActivities) {
      const transactionHash =
        activity.hash as Hex;

      const sender = normalizeAddress(
        activity.fromAddress!,
      );

      const rawValue =
        activity.rawContract?.rawValue;

      if (!rawValue) {
        continue;
      }

      const webhookAmount = BigInt(rawValue);

      const { data: candidates, error } =
        await admin
          .from("purchase_payments")
          .select(
            `
              id,
              wallet_address,
              expected_amount_usdc,
              status,
              created_at
            `,
          )
          .eq("wallet_address", sender)
          .in("status", [
            "PENDING",
            "SUBMITTED",
            "VERIFYING",
          ])
          .order("created_at", {
            ascending: false,
          })
          .limit(20);

      if (error) {
        throw new Error(
          `Failed to find payment candidates: ${error.message}`,
        );
      }

      const matchingCandidates =
        (candidates ?? []).filter((candidate) => {
          try {
            return (
              parseUnits(
                String(
                  candidate.expected_amount_usdc,
                ),
                6,
              ) === webhookAmount
            );
          } catch {
            return false;
          }
        });

      if (matchingCandidates.length !== 1) {
        console.warn(
          "[Alchemy webhook] Could not uniquely match payment:",
          {
            transactionHash,
            sender,
            webhookAmount:
              webhookAmount.toString(),
            candidateCount:
              matchingCandidates.length,
          },
        );

        continue;
      }

      const result =
        await verifyAndFinalizePayment(
          matchingCandidates[0].id,
          transactionHash,
        );

      processed += 1;

      if (result.success) {
        finalizedPayments += 1;
      }
    }

    /*
     * Start settlement immediately after payment
     * confirmation, without making the Alchemy request
     * wait for the entire settlement queue.
     *
     * Vercel keeps this work alive through Next.js `after()`.
     * The hourly Cron remains the recovery mechanism.
     */
    if (finalizedPayments > 0) {
      after(async () => {
        try {
          const result =
            await processDngtSettlementQueue(10);

          console.log(
            "[Alchemy webhook] Immediate DNGT settlement processing:",
            result,
          );
        } catch (error) {
          console.error(
            "[Alchemy webhook] Immediate settlement processing failed:",
            error,
          );
        }
      });
    }

    return NextResponse.json({
      success: true,
      processed,
      finalizedPayments,
      eventId: payload.id ?? null,
    });
  } catch (error) {
    console.error(
      "[Alchemy webhook] Processing error:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Webhook processing failed",
      },
      { status: 500 },
    );
  }
}