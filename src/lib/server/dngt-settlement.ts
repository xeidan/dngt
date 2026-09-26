import {
  createPublicClient,
  createWalletClient,
  http,
  parseAbi,
  type Address,
  type Hex,
} from "viem";
import { base, baseSepolia } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

const DNGT_SALE_ABI = parseAbi([
  "function settle(bytes32 purchaseId, address buyer, uint256 dngtAmount)",
  "function settledPurchases(bytes32 purchaseId) view returns (bool)",
  "event TokensPurchased(bytes32 indexed purchaseId, address indexed buyer, uint256 dngtAmount, uint256 usdcAmount, uint256 liquidityUSDC, uint256 treasuryUSDC)",
]);

function getChain() {
  const chainName = process.env.NEXT_PUBLIC_DNGT_CHAIN;

  if (chainName === "base-mainnet") {
    return base;
  }

  if (chainName === "base-sepolia") {
    return baseSepolia;
  }

  throw new Error(`Unsupported DNGT chain: ${chainName}`);
}

function getRpcUrl() {
  const chainName = process.env.NEXT_PUBLIC_DNGT_CHAIN;

  if (chainName === "base-mainnet") {
    const url = process.env.BASE_MAINNET_RPC_URL;

    if (!url) {
      throw new Error("BASE_MAINNET_RPC_URL is not configured");
    }

    return url;
  }

  if (chainName === "base-sepolia") {
    const url = process.env.BASE_SEPOLIA_RPC_URL;

    if (!url) {
      throw new Error("BASE_SEPOLIA_RPC_URL is not configured");
    }

    return url;
  }

  throw new Error(`Unsupported DNGT chain: ${chainName}`);
}

function getSaleAddress(): Address {
  const address = process.env.NEXT_PUBLIC_DNGT_SALE_ADDRESS;

  if (!address) {
    throw new Error("NEXT_PUBLIC_DNGT_SALE_ADDRESS is not configured");
  }

  return address as Address;
}

function getSettlementAccount() {
  const privateKey = process.env.DNGT_SETTLEMENT_PRIVATE_KEY;

  if (!privateKey) {
    throw new Error("DNGT_SETTLEMENT_PRIVATE_KEY is not configured");
  }

  if (!/^0x[a-fA-F0-9]{64}$/.test(privateKey)) {
    throw new Error(
      "DNGT_SETTLEMENT_PRIVATE_KEY must be 0x followed by 64 hexadecimal characters",
    );
  }

  return privateKeyToAccount(privateKey as Hex);
}

export type SettleDngtPurchaseParams = {
  purchaseId: string;
  buyer: Address;
  tokenAmount: bigint;

  /**
   * Called immediately after the transaction is broadcast.
   *
   * This is intentionally BEFORE waitForTransactionReceipt().
   */
  onBroadcast?: (transactionHash: Hex) => Promise<void>;

  nonce?: number;
};

export async function settleDngtPurchase({
  purchaseId,
  buyer,
  tokenAmount,
  onBroadcast,
  nonce,
}: SettleDngtPurchaseParams) {
  if (!/^0x[a-fA-F0-9]{64}$/.test(purchaseId)) {
    throw new Error("purchaseId must be a 32-byte hex value");
  }

  if (tokenAmount <= BigInt(0)) {
    throw new Error("tokenAmount must be greater than zero");
  }

  const chain = getChain();
  const rpcUrl = getRpcUrl();
  const saleAddress = getSaleAddress();
  const account = getSettlementAccount();

  const publicClient = createPublicClient({
    chain,
    transport: http(rpcUrl),
  });

  const walletClient = createWalletClient({
    account,
    chain,
    transport: http(rpcUrl),
  });

  const purchaseIdBytes32 = purchaseId as Hex;

  /*
   * Check the sale contract first.
   *
   * This makes settlement idempotent even if the database state
   * temporarily disagrees with the blockchain.
   */
  const alreadySettled = await publicClient.readContract({
    address: saleAddress,
    abi: DNGT_SALE_ABI,
    functionName: "settledPurchases",
    args: [purchaseIdBytes32],
  });

  if (alreadySettled) {
    const logs = await publicClient.getLogs({
      address: saleAddress,
      event: {
        type: "event",
        name: "TokensPurchased",
        inputs: [
          {
            indexed: true,
            name: "purchaseId",
            type: "bytes32",
          },
          {
            indexed: true,
            name: "buyer",
            type: "address",
          },
          {
            indexed: false,
            name: "dngtAmount",
            type: "uint256",
          },
          {
            indexed: false,
            name: "usdcAmount",
            type: "uint256",
          },
          {
            indexed: false,
            name: "liquidityUSDC",
            type: "uint256",
          },
          {
            indexed: false,
            name: "treasuryUSDC",
            type: "uint256",
          },
        ],
      },
      args: {
        purchaseId: purchaseIdBytes32,
      },
      fromBlock: BigInt(0),
    });

    const latestLog = logs.at(-1);

    return {
      alreadySettled: true,
      transactionHash: latestLog?.transactionHash ?? null,
    };
  }

  /*
   * Simulate the DNGTSale.settle() call before broadcasting.
   *
   * The settlement signer calls the sale contract.
   *
   * The sale contract itself:
   *
   * 1. Validates the purchase ID.
   * 2. Prevents duplicate settlement.
   * 3. Checks the 2.05B sale allocation.
   * 4. Calculates the USDC amount.
   * 5. Pulls 50% of USDC from the payment wallet
   *    into the Liquidity Manager.
   * 6. Pulls 50% of USDC from the payment wallet
   *    into the Treasury Safe.
   * 7. Releases DNGT to the buyer.
   */
  const { request } = await publicClient.simulateContract({
    address: saleAddress,
    abi: DNGT_SALE_ABI,
    functionName: "settle",
    account,
    args: [purchaseIdBytes32, buyer, tokenAmount],
    ...(nonce !== undefined ? { nonce } : {}),
  });

  /*
   * BROADCAST
   *
   * Persist the transaction hash immediately after broadcast.
   */
  const transactionHash = await walletClient.writeContract(request);

  if (onBroadcast) {
    await onBroadcast(transactionHash);
  }

  /*
   * Only wait for confirmation after the hash has been persisted.
   */
  const receipt = await publicClient.waitForTransactionReceipt({
    hash: transactionHash,
  });

  if (receipt.status !== "success") {
    throw new Error(
      `DNGT sale transaction failed: ${transactionHash}`,
    );
  }

  return {
    alreadySettled: false,
    transactionHash,
  };
}