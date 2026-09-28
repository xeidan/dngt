import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

import { createHash, randomUUID } from "crypto";
import { createClient } from "@supabase/supabase-js";
import {
  createPublicClient,
  http,
  type Address,
  type Hex,
} from "viem";
import { base } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";
import { settleDngtPurchase } from "./dngt-settlement";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL is not configured");
}

if (!serviceRoleKey) {
  throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");
}

const supabase = createClient(
  supabaseUrl,
  serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

type PendingPurchase = {
  id: string;
  user_id: string | null;
  purchase_reference: string;
  wallet_address: string;
  token_amount: string | number;
  dngt_settlement_status: string;
  dngt_settlement_attempts: number;
  dngt_settlement_tx_hash: string | null;
};

function getChain() {
  return base;
}

function getRpcUrl() {
  const url = process.env.BASE_MAINNET_RPC_URL;

  if (!url) {
    throw new Error(
      "BASE_MAINNET_RPC_URL is not configured",
    );
  }

  return url;
}

function getPublicClient() {
  return createPublicClient({
    chain: getChain(),
    transport: http(getRpcUrl()),
  });
}

function getSettlementAccountAddress(): Address {
  const privateKey =
    process.env.DNGT_SETTLEMENT_PRIVATE_KEY;

  if (!privateKey) {
    throw new Error(
      "DNGT_SETTLEMENT_PRIVATE_KEY is not configured",
    );
  }

  if (!/^0x[a-fA-F0-9]{64}$/.test(privateKey)) {
    throw new Error(
      "DNGT_SETTLEMENT_PRIVATE_KEY must be 0x followed by 64 hexadecimal characters",
    );
  }

  return privateKeyToAccount(
    privateKey as Hex,
  ).address;
}

/**
 * Acquire the global DNGT settlement lock.
 *
 * Only one worker instance may broadcast a settlement
 * transaction at a time.
 */
async function acquireSettlementLock(
  ownerId: string,
) {
  const { data, error } = await supabase.rpc(
    "acquire_dngt_settlement_lock",
    {
      p_owner_id: ownerId,
      p_lease_seconds: 900,
    },
  );

  if (error) {
    throw new Error(
      `Failed to acquire DNGT settlement lock: ${error.message}`,
    );
  }

  return Boolean(data);
}

/**
 * Release the global DNGT settlement lock.
 */
async function releaseSettlementLock(
  ownerId: string,
) {
  const { error } = await supabase.rpc(
    "release_dngt_settlement_lock",
    {
      p_owner_id: ownerId,
    },
  );

  if (error) {
    console.error(
      `[DNGT settlement] Failed to release settlement lock: ${error.message}`,
    );
  }
}

/**
 * Convert a purchase UUID into the deterministic bytes32
 * identifier used by DNGTSale.
 */
function purchaseIdToBytes32(
  purchaseId: string,
): `0x${string}` {
  const hash = createHash("sha256")
    .update(`DNGT:${purchaseId}`)
    .digest("hex");

  return `0x${hash}`;
}

/**
 * Convert a decimal DNGT amount into 18-decimal
 * ERC20 base units without JavaScript floating point.
 */
function dngtAmountToBaseUnits(
  value: string | number,
): bigint {
  const raw = String(value).trim();

  if (!/^\d+(\.\d+)?$/.test(raw)) {
    throw new Error(
      `Invalid DNGT token amount: ${raw}`,
    );
  }

  const [wholePart, fractionPart = ""] =
    raw.split(".");

  if (fractionPart.length > 18) {
    throw new Error(
      `DNGT token amount has more than 18 decimal places: ${raw}`,
    );
  }

  const paddedFraction =
    fractionPart.padEnd(18, "0");

  return (
    BigInt(wholePart) *
      BigInt("1000000000000000000") +
    BigInt(paddedFraction || "0")
  );
}

/**
 * Recover purchases where:
 *
 * 1. the worker claimed the purchase,
 * 2. no transaction was broadcast/persisted,
 * 3. the worker subsequently crashed.
 *
 * IMPORTANT:
 * We NEVER reset a SUBMITTING purchase that already
 * has a transaction hash.
 */
async function recoverStuckSettlements() {
  const cutoff = new Date(
    Date.now() - 10 * 60 * 1000,
  ).toISOString();

  const { data, error } = await supabase
    .from("purchases")
    .update({
      dngt_settlement_status: "PENDING",
    })
    .eq("dngt_settlement_status", "SUBMITTING")
    .eq("payment_status", "CONFIRMED")
    .eq("token_status", "LOCKED")
    .is("dngt_settlement_tx_hash", null)
    .lt("updated_at", cutoff)
    .select("id");

  if (error) {
    throw new Error(
      `Failed to recover stuck settlements: ${error.message}`,
    );
  }

  return data?.length ?? 0;
}

/**
 * Reconcile a transaction that was already broadcast.
 *
 * We deliberately do not submit another transaction when
 * the original transaction is still pending or temporarily
 * invisible to the RPC.
 */
async function reconcileBroadcastTransaction(
  purchase: PendingPurchase,
) {
  if (!purchase.dngt_settlement_tx_hash) {
    return {
      resolved: false,
      confirmed: false,
    };
  }

  const publicClient = getPublicClient();

  const transactionHash =
    purchase.dngt_settlement_tx_hash as Hex;

  try {
    const receipt =
      await publicClient.getTransactionReceipt({
        hash: transactionHash,
      });

    if (receipt.status !== "success") {
      await markSettlementFailed(
        purchase.id,
        `Settlement transaction reverted: ${transactionHash}`,
      );

      return {
        resolved: true,
        confirmed: false,
      };
    }

    await markSettlementConfirmed(
      purchase.id,
      transactionHash,
    );

    return {
      resolved: true,
      confirmed: true,
    };
  } catch {
    /*
     * The transaction may still be pending.
     *
     * Do NOT create another transaction.
     */
    return {
      resolved: false,
      confirmed: false,
    };
  }
}

export async function processDngtSettlementQueue(
  limit = 10,
) {
  const recovered =
    await recoverStuckSettlements();

  /*
   * First reconcile transactions that were already
   * broadcast and whose hashes are stored.
   */
  const {
    data: submittingData,
    error: submittingError,
  } = await supabase
    .from("purchases")
    .select(
      "id,user_id,purchase_reference,wallet_address,token_amount,dngt_settlement_status,dngt_settlement_attempts,dngt_settlement_tx_hash",
    )
    .eq("dngt_settlement_status", "SUBMITTING")
    .eq("payment_status", "CONFIRMED")
    .eq("token_status", "LOCKED")
    .not(
      "dngt_settlement_tx_hash",
      "is",
      null,
    )
    .order("updated_at", {
      ascending: true,
    })
    .limit(limit);

  if (submittingError) {
    throw new Error(
      `Failed to load submitted settlements: ${submittingError.message}`,
    );
  }

  let reconciled = 0;
  let reconciledConfirmed = 0;

  for (const rawPurchase of submittingData ?? []) {
    const purchase =
      rawPurchase as PendingPurchase;

    const result =
      await reconcileBroadcastTransaction(
        purchase,
      );

    if (result.resolved) {
      reconciled += 1;

      if (result.confirmed) {
        reconciledConfirmed += 1;
      }
    }
  }

  /*
   * Recover database credits for settlements whose blockchain
   * transaction is already confirmed.
   *
   * This is deliberately idempotent and runs before new
   * settlement work so a temporary database failure cannot
   * permanently strand a confirmed purchase.
   */
  const creditReconciliation =
    await reconcileConfirmedCredits(20);

  /*
   * Load new settlement work.
   */
  const { data, error } = await supabase
    .from("purchases")
    .select(
      "id,user_id,purchase_reference,wallet_address,token_amount,dngt_settlement_status,dngt_settlement_attempts,dngt_settlement_tx_hash",
    )
    .in("dngt_settlement_status", [
      "PENDING",
      "FAILED",
    ])
    .eq("payment_status", "CONFIRMED")
    .eq("token_status", "LOCKED")
    .order("created_at", {
      ascending: true,
    })
    .limit(limit);

  if (error) {
    throw new Error(
      `Failed to load DNGT settlement queue: ${error.message}`,
    );
  }

  const purchases =
    (data ?? []) as PendingPurchase[];

  let confirmed = 0;
  let failed = 0;
  let processed = 0;

  for (const purchase of purchases) {
    /*
     * The lock is acquired BEFORE claiming the purchase.
     *
     * This prevents a worker from leaving a purchase
     * stuck in SUBMITTING simply because another worker
     * currently owns the settlement lock.
     */
    const lockOwner = randomUUID();

    const lockAcquired =
      await acquireSettlementLock(lockOwner);

    if (!lockAcquired) {
      continue;
    }

    try {
      const claimed =
        await claimPurchase(purchase);

      if (!claimed) {
        continue;
      }

      processed += 1;

      const purchaseId =
        purchaseIdToBytes32(purchase.id);

      const tokenAmount =
        dngtAmountToBaseUnits(
          purchase.token_amount,
        );

      /*
       * Read the pending nonce while holding the
       * global settlement lock.
       */
      const publicClient =
        getPublicClient();

      const settlementAddress =
        getSettlementAccountAddress();

      const nonce =
        await publicClient.getTransactionCount({
          address: settlementAddress,
          blockTag: "pending",
        });

      let broadcastTransactionHash:
        | Hex
        | null = null;

      try {
        const result =
          await settleDngtPurchase({
            purchaseId,
            buyer:
              purchase.wallet_address as `0x${string}`,
            tokenAmount,
            nonce,

            /*
             * This callback happens immediately after
             * writeContract() broadcasts the transaction.
             */
            onBroadcast: async (
              transactionHash,
            ) => {
              broadcastTransactionHash =
                transactionHash;

              await markSettlementBroadcast(
                purchase.id,
                transactionHash,
              );
            },
          });

        await markSettlementConfirmed(
          purchase.id,
          result.transactionHash,
        );

        confirmed += 1;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Unknown settlement error";

        /*
         * If a transaction was already broadcast,
         * NEVER mark the purchase FAILED.
         *
         * The transaction may simply still be mining.
         * Leaving it SUBMITTING allows the next worker
         * to reconcile it safely.
         */
        if (broadcastTransactionHash) {
          console.error(
            `[DNGT settlement] Broadcast transaction still requires reconciliation for purchase ${purchase.id}: ${message}`,
          );

          continue;
        }

        failed += 1;

        await markSettlementFailed(
          purchase.id,
          message,
        );
      }
    } finally {
      await releaseSettlementLock(
        lockOwner,
      );
    }
  }

  return {
    recovered,
    reconciled,
    reconciledConfirmed,
    creditReconciliation,
    processed,
    confirmed,
    failed,
  };
}

/**
 * Atomically claim a purchase.
 *
 * The UPDATE only succeeds while the purchase is still
 * PENDING or FAILED. This prevents two workers from
 * claiming the same purchase.
 */
async function claimPurchase(
  purchase: PendingPurchase,
) {
  const nextAttempts =
    purchase.dngt_settlement_attempts + 1;

  const { data, error } = await supabase
    .from("purchases")
    .update({
      dngt_settlement_status: "SUBMITTING",
      dngt_settlement_attempts: nextAttempts,
      dngt_settlement_tx_hash: null,
    })
    .eq("id", purchase.id)
    .in("dngt_settlement_status", [
      "PENDING",
      "FAILED",
    ])
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(
      `Failed to claim purchase ${purchase.id}: ${error.message}`,
    );
  }

  return Boolean(data);
}

/**
 * Persist the blockchain transaction hash immediately
 * after broadcast and BEFORE waiting for confirmation.
 */
async function markSettlementBroadcast(
  purchaseId: string,
  transactionHash: Hex,
) {
  const { error } = await supabase
    .from("purchases")
    .update({
      dngt_settlement_tx_hash:
        transactionHash,
      dngt_settlement_status:
        "SUBMITTING",
    })
    .eq("id", purchaseId)
    .eq("dngt_settlement_status", "SUBMITTING");

  if (error) {
    throw new Error(
      `Failed to save broadcast transaction for ${purchaseId}: ${error.message}`,
    );
  }
}

/**
 * Recover database credits for settlements that are already
 * CONFIRMED on-chain but whose database credit may have failed.
 *
 * The credit RPC is idempotent, so running this repeatedly is safe.
 */
async function reconcileConfirmedCredits(limit = 20) {
  const { data, error } = await supabase
    .from("purchases")
    .select(
      "id,user_id,dngt_settlement_tx_hash,dngt_settlement_status,payment_status,token_status",
    )
    .eq("dngt_settlement_status", "CONFIRMED")
    .eq("payment_status", "CONFIRMED")
    .eq("token_status", "LOCKED")
    .not("dngt_settlement_tx_hash", "is", null)
    .order("dngt_settled_at", {
      ascending: true,
    })
    .limit(limit);

  if (error) {
    throw new Error(
      `Failed to load confirmed settlements for credit reconciliation: ${error.message}`,
    );
  }

  let credited = 0;
  let failed = 0;

  for (const purchase of data ?? []) {
    if (!purchase.dngt_settlement_tx_hash) {
      continue;
    }

    try {
      const { data: creditData, error: creditError } =
        await supabase.rpc("credit_confirmed_dngt_settlement", {
          p_purchase_id: purchase.id,
          p_tx_hash: purchase.dngt_settlement_tx_hash,
        });

      if (creditError) {
        failed += 1;

        console.error(
          `[DNGT settlement] Confirmed credit reconciliation failed for ${purchase.id}: ${creditError.message}`,
        );

        continue;
      }

      credited += 1;

      console.log(
        `[DNGT settlement] Confirmed credit reconciled for ${purchase.id}:`,
        creditData,
      );
    } catch (error) {
      failed += 1;

      console.error(
        `[DNGT settlement] Confirmed credit reconciliation error for ${purchase.id}:`,
        error,
      );
    }
  }

  return {
    scanned: data?.length ?? 0,
    credited,
    failed,
  };
}

/**
 * Send the purchase confirmation email after the DNGT settlement
 * has been confirmed and the user's balance has been credited.
 *
 * This is intentionally best-effort: an email failure must NEVER
 * turn a successful blockchain settlement into a failed settlement.
 */
async function sendPurchaseConfirmationEmail(
  purchaseId: string,
  transactionHash: Hex | null,
) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.error(
      `[DNGT email] RESEND_API_KEY is not configured. Skipping purchase confirmation email for ${purchaseId}.`,
    );
    return false;
  }

  const {
    data: purchase,
    error: purchaseError,
  } = await supabase
    .from("purchases")
    .select(
      "id,user_id,purchase_reference,token_amount,wallet_address,dngt_settlement_tx_hash,purchase_confirmation_email_sent_at",
    )
    .eq("id", purchaseId)
    .maybeSingle();

  if (purchaseError) {
    throw new Error(
      `Failed to load purchase for confirmation email ${purchaseId}: ${purchaseError.message}`,
    );
  }

  if (!purchase) {
    throw new Error(
      `Purchase not found for confirmation email: ${purchaseId}`,
    );
  }

  if (purchase.purchase_confirmation_email_sent_at) {
    return true;
  }

  if (!purchase.user_id) {
    console.error(
      `[DNGT email] Purchase ${purchaseId} has no user_id. Skipping confirmation email.`,
    );
    return false;
  }

  const {
    data: authUser,
    error: authError,
  } = await supabase.auth.admin.getUserById(
    purchase.user_id,
  );

  if (authError) {
    throw new Error(
      `Failed to load purchaser email for ${purchaseId}: ${authError.message}`,
    );
  }

  const email = authUser.user?.email;

  if (!email) {
    console.error(
      `[DNGT email] Purchase ${purchaseId} has no purchaser email. Skipping confirmation email.`,
    );
    return false;
  }

  const fullName =
    typeof authUser.user.user_metadata?.full_name === "string"
      ? authUser.user.user_metadata.full_name.trim()
      : "";

  const displayName =
    fullName ||
    (typeof authUser.user.user_metadata?.username === "string"
      ? authUser.user.user_metadata.username.trim()
      : "") ||
    "Co-owner";

  const settledHash =
    transactionHash ||
    purchase.dngt_settlement_tx_hash ||
    "";

  const tokenAmount = String(
    purchase.token_amount,
  );

  const formattedTokenAmount = Number(
    tokenAmount,
  ).toLocaleString("en-US", {
    maximumFractionDigits: 18,
  });

  const walletAddress =
    String(purchase.wallet_address || "");

  const transactionUrl = settledHash
    ? `https://basescan.org/tx/${settledHash}`
    : "https://basescan.org";

  const html = `
<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>DNGT Purchase Confirmed</title>
</head>
<body style="margin:0;background:#F4F4F0;font-family:Arial,Helvetica,sans-serif;color:#071A2F;">
  <div style="padding:40px 16px;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid rgba(0,59,115,0.10);">
      <div style="background:#003B73;padding:30px 32px;text-align:center;">
        <img
          src="https://dngt.io/logo-1.png"
          alt="DNGT"
          width="140"
          style="display:block;width:140px;max-width:100%;height:auto;margin:0 auto;border:0;"
        />
        <div style="margin-top:12px;font-size:8px;line-height:1;font-weight:900;letter-spacing:2px;color:rgba(255,255,255,0.55);">
          THE MEME IPO
        </div>
      </div>

      <div style="padding:36px 32px;">
        <div style="font-size:9px;font-weight:900;letter-spacing:2px;color:rgba(0,59,115,0.40);">
          PURCHASE CONFIRMED
        </div>

        <h1 style="margin:10px 0 0;font-size:32px;line-height:1.05;letter-spacing:-1px;color:#003B73;">
          YOUR $DNGT IS IN.
        </h1>

        <p style="margin:18px 0 0;font-size:14px;line-height:1.7;color:rgba(7,26,47,0.62);">
          ${displayName.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")},
          your DNGT purchase has been confirmed and settled on Base.
        </p>

        <div style="margin-top:28px;border:1px solid rgba(0,59,115,0.10);">
          <div style="padding:20px;border-bottom:1px solid rgba(0,59,115,0.10);">
            <div style="font-size:8px;font-weight:900;letter-spacing:1.7px;color:rgba(0,59,115,0.38);">
              $DNGT RECEIVED
            </div>
            <div style="margin-top:7px;font-size:26px;font-weight:900;color:#003B73;">
              ${formattedTokenAmount} $DNGT
            </div>
          </div>

          <div style="padding:20px;border-bottom:1px solid rgba(0,59,115,0.10);">
            <div style="font-size:8px;font-weight:900;letter-spacing:1.7px;color:rgba(0,59,115,0.38);">
              PURCHASE REFERENCE
            </div>
            <div style="margin-top:7px;font-size:14px;font-weight:900;color:#003B73;">
              ${purchase.purchase_reference}
            </div>
          </div>

          <div style="padding:20px;">
            <div style="font-size:8px;font-weight:900;letter-spacing:1.7px;color:rgba(0,59,115,0.38);">
              WALLET
            </div>
            <div style="margin-top:7px;font-size:11px;line-height:1.5;word-break:break-all;color:#003B73;">
              ${walletAddress}
            </div>
          </div>
        </div>

        <div style="margin-top:28px;">
          <a
            href="${transactionUrl}"
            style="display:inline-block;background:#003B73;color:#ffffff;text-decoration:none;padding:16px 20px;font-size:9px;font-weight:900;letter-spacing:1.5px;"
          >
            VIEW SETTLEMENT ON BASESCAN →
          </a>
        </div>

        <div style="margin-top:28px;padding-top:22px;border-top:1px solid rgba(0,59,115,0.10);">
          <p style="margin:0;font-size:10px;line-height:1.7;color:rgba(7,26,47,0.40);">
            Your purchased $DNGT remains locked until October 13, 2026.
          </p>
        </div>

        <div style="margin-top:22px;padding-top:22px;border-top:1px solid rgba(0,59,115,0.10);">
          <p style="margin:0;font-size:10px;line-height:1.7;color:rgba(7,26,47,0.38);">
            $DNGT is an independent meme token inspired by the Dangote Refinery IPO
            and Nigerian internet culture. It is not issued by, sponsored by,
            endorsed by or affiliated with Dangote Industries.
          </p>
        </div>
      </div>

      <div style="background:#071A2F;padding:26px 32px;">
        <div style="font-size:8px;font-weight:900;letter-spacing:1.6px;color:rgba(255,255,255,0.45);">
          THE DNGT TEAM
        </div>
        <div style="margin-top:9px;font-size:8px;color:rgba(255,255,255,0.22);">
          MEMES. CULTURE. COMMUNITY.
        </div>
      </div>
    </div>
  </div>
</body>
</html>
`;

  const response = await fetch(
    "https://api.resend.com/emails",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "The DNGT Team <hello@dngt.io>",
        to: [email],
        subject: "YOUR $DNGT PURCHASE IS CONFIRMED.",
        html,
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      `[DNGT email] Purchase confirmation failed for ${purchaseId}:`,
      errorText,
    );

    return false;
  }

  const { error: markEmailError } =
    await supabase
      .from("purchases")
      .update({
        purchase_confirmation_email_sent_at:
          new Date().toISOString(),
      })
      .eq("id", purchaseId)
      .is(
        "purchase_confirmation_email_sent_at",
        null,
      );

  if (markEmailError) {
    console.error(
      `[DNGT email] Email sent but could not mark it as sent for ${purchaseId}: ${markEmailError.message}`,
    );
  }

  return true;
}

/**
 * Mark the purchase as fully settled.
 */
async function markSettlementConfirmed(
  purchaseId: string,
  transactionHash: Hex | null,
) {
  const { error } = await supabase
    .from("purchases")
    .update({
      dngt_settlement_status:
        "CONFIRMED",
      dngt_settlement_tx_hash:
        transactionHash,
      dngt_settled_at:
        new Date().toISOString(),
    })
    .eq("id", purchaseId);

  if (error) {
    throw new Error(
      `Failed to mark purchase ${purchaseId} as confirmed: ${error.message}`,
    );
  }

  // Only credit the user's DNGT balance AFTER the blockchain
  // settlement has been confirmed on-chain.
  const { data: creditData, error: creditError } =
    await supabase.rpc("credit_confirmed_dngt_settlement", {
      p_purchase_id: purchaseId,
      p_tx_hash: transactionHash,
    });

  if (creditError) {
    throw new Error(
      `Failed to credit confirmed DNGT settlement for ${purchaseId}: ${creditError.message}`,
    );
  }

  console.log(
    `[DNGT settlement] Database balance credited for ${purchaseId}:`,
    creditData,
  );

  try {
    const emailSent =
      await sendPurchaseConfirmationEmail(
        purchaseId,
        transactionHash,
      );

    console.log(
      `[DNGT settlement] Purchase confirmation email result for ${purchaseId}:`,
      emailSent ? "SENT" : "SKIPPED",
    );
  } catch (emailError) {
    console.error(
      `[DNGT settlement] Purchase confirmation email error for ${purchaseId}:`,
      emailError,
    );
  }
}

/**
 * Mark a settlement attempt as failed ONLY when
 * no transaction was successfully broadcast.
 */
async function markSettlementFailed(
  purchaseId: string,
  failureReason: string,
) {
  const { error } = await supabase
    .from("purchases")
    .update({
      dngt_settlement_status:
        "FAILED",
    })
    .eq("id", purchaseId)
    .in("dngt_settlement_status", [
      "SUBMITTING",
      "FAILED",
    ]);

  if (error) {
    throw new Error(
      `Failed to mark purchase ${purchaseId} as failed: ${error.message}`,
    );
  }

  console.error(
    `[DNGT settlement] Purchase ${purchaseId} failed: ${failureReason}`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  processDngtSettlementQueue()
    .then((result) => {
      console.log(
        "[DNGT settlement] Worker result:",
        result,
      );
      process.exit(0);
    })
    .catch((error) => {
      console.error(
        "[DNGT settlement] Worker failed:",
        error,
      );
      process.exit(1);
    });
}