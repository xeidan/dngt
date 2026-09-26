import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs";

dotenv.config({
  path: path.resolve(process.cwd(), ".env.local"),
});

import { StandardMerkleTree } from "@openzeppelin/merkle-tree";
import { createClient } from "@supabase/supabase-js";


const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
  );
}

const supabase = createClient(
  supabaseUrl,
  supabaseServiceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

/*
 * IMPORTANT:
 * This is the NEW corrected Genesis test campaign.
 *
 * DO NOT replace this with Campaign 0.
 */
const CAMPAIGN_ID =
  "bd5fb4d3-05d3-406c-a79f-08d21f8826c3";

const TOKEN_DECIMALS = 18;
const TOKEN_SCALE = BigInt(10) ** BigInt(18);

/**
 * Convert a database numeric value such as:
 *
 * 220
 * 220.5
 * 220.123456
 *
 * into exact ERC-20 base units without using
 * JavaScript floating-point arithmetic.
 */
function toTokenUnits(value: string | number): string {
  const raw = String(value).trim();

  if (!/^\d+(\.\d+)?$/.test(raw)) {
    throw new Error(
      `Invalid token amount: ${raw}`
    );
  }

  const [wholePart, fractionPart = ""] = raw.split(".");

  if (fractionPart.length > TOKEN_DECIMALS) {
    throw new Error(
      `Token amount has more than ${TOKEN_DECIMALS} decimal places: ${raw}`
    );
  }

  const paddedFraction =
    fractionPart.padEnd(TOKEN_DECIMALS, "0");

  const wholeUnits =
    BigInt(wholePart) * TOKEN_SCALE;

  const fractionalUnits =
    BigInt(paddedFraction);

  return (
    wholeUnits + fractionalUnits
  ).toString();
}

function fromTokenUnits(value: bigint): string {
  const whole = value / TOKEN_SCALE;
  const fraction = value % TOKEN_SCALE;

  if (fraction === BigInt(0)) {
    return whole.toString();
  }

  const fractionString =
    fraction
      .toString()
      .padStart(TOKEN_DECIMALS, "0")
      .replace(/0+$/, "");

  return `${whole}.${fractionString}`;
}

async function main() {
  console.log("========================================");
  console.log("DNGT MERKLE DISTRIBUTION GENERATOR");
  console.log("========================================\n");

  console.log(`Campaign ID: ${CAMPAIGN_ID}`);

  /*
   * Load campaign
   */
  const { data: campaign, error: campaignError } =
    await supabase
      .from("airdrop_campaigns")
      .select(
        `
        id,
        name,
        status,
        allocation_pool,
        merkle_root
        `
      )
      .eq("id", CAMPAIGN_ID)
      .single();

  if (campaignError) {
    throw campaignError;
  }

  if (!campaign) {
    throw new Error("Campaign not found");
  }

  console.log(`Campaign: ${campaign.name}`);
  console.log(`Status: ${campaign.status}`);
  console.log(`Pool: ${campaign.allocation_pool} DNGT`);

  /*
   * Safety checks
   */

  if (campaign.status !== "FINALIZED") {
    throw new Error(
      `Campaign must be FINALIZED. Current status: ${campaign.status}`
    );
  }

  if (campaign.merkle_root) {
    throw new Error(
      `This campaign already has a Merkle root:\n${campaign.merkle_root}\n\nRefusing to overwrite it.`
    );
  }

  /*
   * Load finalized allocations.
   */
  console.log("\nLoading finalized allocations...");

  const { data: allocations, error: allocationError } =
    await supabase
      .from("airdrop_allocations")
      .select(
        `
        id,
        user_id,
        wallet_address,
        token_amount,
        eligibility_status,
        claim_status,
        chairs_snapshot
        `
      )
      .eq("campaign_id", CAMPAIGN_ID)
      .eq("eligibility_status", "ELIGIBLE")
      .order("id", { ascending: true });

  if (allocationError) {
    throw allocationError;
  }

  if (!allocations || allocations.length === 0) {
    throw new Error(
      "No eligible allocations found."
    );
  }

  console.log(
    `Found ${allocations.length} eligible allocation(s).`
  );

  /*
   * Validate every allocation before generating
   * the tree.
   */

  const seenWallets = new Set<string>();

  for (const allocation of allocations) {
    if (!allocation.wallet_address) {
      throw new Error(
        `Allocation ${allocation.id} has no wallet address.`
      );
    }

    const wallet =
      String(allocation.wallet_address).toLowerCase();

    if (seenWallets.has(wallet)) {
      throw new Error(
        `Duplicate wallet detected: ${allocation.wallet_address}`
      );
    }

    seenWallets.add(wallet);

    if (
      allocation.token_amount === null ||
      allocation.token_amount === undefined
    ) {
      throw new Error(
        `Allocation ${allocation.id} has no token amount.`
      );
    }

    if (
      Number(allocation.token_amount) <= 0
    ) {
      throw new Error(
        `Allocation ${allocation.id} has invalid token amount: ${allocation.token_amount}`
      );
    }
  }

  /*
   * Convert allocations to exact ERC-20 units.
   *
   * IMPORTANT:
   * The index stored inside the Merkle leaf is the
   * ORIGINAL allocation index.
   */
  const values = allocations.map(
    (allocation, index) => [
      index,
      allocation.wallet_address,
      toTokenUnits(allocation.token_amount),
    ]
  );

  /*
   * Calculate total allocation independently.
   */
  let totalAllocationUnits = BigInt(0);

  for (const allocation of allocations) {
    totalAllocationUnits += BigInt(
      toTokenUnits(allocation.token_amount)
    );
  }

  const poolUnits = BigInt(
    toTokenUnits(campaign.allocation_pool)
  );

  console.log(
    `\nTotal allocation: ${fromTokenUnits(
      totalAllocationUnits
    )} DNGT`
  );

  console.log(
    `Campaign pool: ${fromTokenUnits(poolUnits)} DNGT`
  );

  if (totalAllocationUnits <= BigInt(0)) {
    throw new Error(
      "Total allocation is zero."
    );
  }

  if (totalAllocationUnits > poolUnits) {
    throw new Error(
      `Total allocation exceeds campaign pool.\n` +
        `Allocation: ${fromTokenUnits(
          totalAllocationUnits
        )} DNGT\n` +
        `Pool: ${fromTokenUnits(poolUnits)} DNGT`
    );
  }

  /*
   * Generate OpenZeppelin Standard Merkle Tree.
   *
   * Solidity expects:
   *
   * keccak256(
   *   bytes.concat(
   *     keccak256(
   *       abi.encode(
   *         index,
   *         account,
   *         amount
   *       )
   *     )
   *   )
   * )
   */
  console.log("\nGenerating Merkle tree...");

  const tree = StandardMerkleTree.of(
    values,
    ["uint256", "address", "uint256"]
  );

  console.log("\n========================================");
  console.log("MERKLE ROOT");
  console.log("========================================");
  console.log(tree.root);

  /*
   * Store proofs.
   *
   * IMPORTANT:
   *
   * `treeIndex` is the position inside the sorted Merkle tree.
   *
   * `value[0]` is the ORIGINAL allocation index that
   * is actually encoded into the Solidity leaf.
   *
   * We must use value[0] to find the correct DB row.
   */
  console.log("\nSaving Merkle proofs...");

  let proofCount = 0;

  for (const [treeIndex, value] of tree.entries()) {
    const originalAllocationIndex =
      Number(value[0]);

    const allocation =
      allocations[originalAllocationIndex];

    if (!allocation) {
      throw new Error(
        `Could not map Merkle entry ${treeIndex} back to allocation.`
      );
    }

    const proof =
      tree.getProof(treeIndex);

    const { error } =
      await supabase
        .from("airdrop_allocations")
        .update({
          merkle_index:
            originalAllocationIndex,
          merkle_proof: proof,
        })
        .eq("id", allocation.id);

    if (error) {
      throw error;
    }

    proofCount++;

    console.log(
      `  ${proofCount}/${allocations.length} ` +
        `${allocation.wallet_address} → ` +
        `${allocation.token_amount} DNGT`
    );
  }

  /*
   * Save campaign-level Merkle metadata.
   */
  console.log("\nSaving Merkle root to database...");

  const generatedAt =
    new Date().toISOString();

  const {
    error: campaignUpdateError,
  } = await supabase
    .from("airdrop_campaigns")
    .update({
      merkle_root: tree.root,
      merkle_generated_at: generatedAt,
    })
    .eq("id", CAMPAIGN_ID)
    .is("merkle_root", null);

  if (campaignUpdateError) {
    throw campaignUpdateError;
  }

  /*
   * Write local backup.
   */
  const outputDir = path.join(
    process.cwd(),
    "airdrop-output"
  );

  fs.mkdirSync(outputDir, {
    recursive: true,
  });

  const outputFile = path.join(
    outputDir,
    "dngt-genesis-airdrop-merkle.json"
  );

  fs.writeFileSync(
    outputFile,
    JSON.stringify(
      {
        campaignId: CAMPAIGN_ID,
        campaignName: campaign.name,
        status: campaign.status,
        allocationPool: String(
          campaign.allocation_pool
        ),
        totalAllocation: fromTokenUnits(
          totalAllocationUnits
        ),
        allocationCount:
          allocations.length,
        merkleRoot: tree.root,
        generatedAt,
        tokenDecimals: TOKEN_DECIMALS,
        tree: tree.dump(),
      },
      null,
      2
    )
  );

  /*
   * Final output.
   */
  console.log("\n========================================");
  console.log("MERKLE GENERATION COMPLETE");
  console.log("========================================");

  console.log(
    `Campaign: ${campaign.name}`
  );

  console.log(
    `Recipients: ${allocations.length}`
  );

  console.log(
    `Total allocation: ${fromTokenUnits(
      totalAllocationUnits
    )} DNGT`
  );

  console.log(
    `Pool: ${fromTokenUnits(poolUnits)} DNGT`
  );

  console.log(
    `Unallocated pool: ${fromTokenUnits(
      poolUnits - totalAllocationUnits
    )} DNGT`
  );

  console.log(
    `Merkle root: ${tree.root}`
  );

  console.log(
    `Backup: ${outputFile}`
  );

  console.log("\nIMPORTANT:");
  console.log(
    "No tokens were transferred."
  );
  console.log(
    "No Safe transaction was created."
  );
  console.log(
    "The Airdrop contract was NOT funded."
  );
  console.log(
    "The Merkle root was NOT published on-chain."
  );
}

main().catch((error) => {
  console.error(
    "\nMerkle generation failed:"
  );
  console.error(error);
  process.exit(1);
});