import { StandardMerkleTree } from "@openzeppelin/merkle-tree";
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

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

const CAMPAIGN_ID =
  "0f6a5902-b1a0-4ef5-86e9-b82faf3a461e";

async function main() {
  console.log("Loading finalized airdrop allocations...");

  const { data: campaign, error: campaignError } =
    await supabase
      .from("airdrop_campaigns")
      .select(
        "id, name, status, allocation_pool, merkle_root"
      )
      .eq("id", CAMPAIGN_ID)
      .single();

  if (campaignError) {
    throw campaignError;
  }

  if (!campaign) {
    throw new Error("Campaign not found");
  }

  if (campaign.status !== "FINALIZED") {
    throw new Error(
      `Campaign must be FINALIZED. Current status: ${campaign.status}`
    );
  }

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
        claim_status
        `
      )
      .eq("campaign_id", CAMPAIGN_ID)
      .eq("eligibility_status", "ELIGIBLE")
      .order("id", { ascending: true });

  if (allocationError) {
    throw allocationError;
  }

  if (!allocations || allocations.length === 0) {
    throw new Error("No eligible allocations found");
  }

  console.log(
    `Found ${allocations.length} eligible allocations.`
  );

  /*
   * Solidity leaf:
   *
   * keccak256(
   *   bytes.concat(
   *     keccak256(
   *       abi.encode(index, account, amount)
   *     )
   *   )
   * )
   *
   * StandardMerkleTree.of() with ["uint256", "address", "uint256"]
   * produces the OpenZeppelin-compatible leaf structure.
   */

  const values = allocations.map((allocation, index) => [
    index,
    allocation.wallet_address,
    allocation.token_amount.toString(),
  ]);

  const tree = StandardMerkleTree.of(
    values,
    ["uint256", "address", "uint256"]
  );

  console.log("\nMerkle root:");
  console.log(tree.root);

  /*
   * Store proofs and indexes.
   */

  for (const [index, value] of tree.entries()) {
    const allocation = allocations[index];

    const proof = tree.getProof(index);

    const { error } = await supabase
      .from("airdrop_allocations")
      .update({
        merkle_index: index,
        merkle_proof: proof,
      })
      .eq("id", allocation.id);

    if (error) {
      throw error;
    }
  }

  /*
   * Save campaign-level Merkle metadata.
   */

  const { error: campaignUpdateError } =
    await supabase
      .from("airdrop_campaigns")
      .update({
        merkle_root: tree.root,
        merkle_generated_at: new Date().toISOString(),
      })
      .eq("id", CAMPAIGN_ID);

  if (campaignUpdateError) {
    throw campaignUpdateError;
  }

  /*
   * Write a local backup of the tree.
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
        merkleRoot: tree.root,
        allocationCount: allocations.length,
        generatedAt: new Date().toISOString(),
        tree: tree.dump(),
      },
      null,
      2
    )
  );

  console.log("\nMerkle generation complete.");
  console.log(
    `Recipients: ${allocations.length}`
  );
  console.log(
    `Root: ${tree.root}`
  );
  console.log(
    `Backup: ${outputFile}`
  );
}

main().catch((error) => {
  console.error("\nMerkle generation failed:");
  console.error(error);
  process.exit(1);
});