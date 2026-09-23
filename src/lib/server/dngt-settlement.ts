import "server-only";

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
  "function releaseTokens(bytes32 purchaseId, address buyer, uint256 amount)",
  "function settledPurchases(bytes32 purchaseId) view returns (bool)",
  "event TokensReleased(bytes32 indexed purchaseId, address indexed buyer, uint256 amount, address indexed settlementExecutor)",
]);

function getChain() {
  const chainName = process.env.NEXT_PUBLIC_DNGT_CHAIN;

  if (chainName === "base") {
    return base;
  }

  if (chainName === "base-sepolia") {
    return baseSepolia;
  }

  throw new Error(`Unsupported DNGT chain: ${chainName}`);
}

function getRpcUrl() {
  const chainName = process.env.NEXT_PUBLIC_DNGT_CHAIN;

  if (chainName === "base") {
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
   * First check the contract itself.
   *
   * This makes settlement idempotent even if our database state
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
        name: "TokensReleased",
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
            name: "amount",
            type: "uint256",
          },
          {
            indexed: true,
            name: "settlementExecutor",
            type: "address",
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

  const { request } = await publicClient.simulateContract({
    address: saleAddress,
    abi: DNGT_SALE_ABI,
    functionName: "releaseTokens",
    account,
    args: [purchaseIdBytes32, buyer, tokenAmount],
    ...(nonce !== undefined ? { nonce } : {}),
  });

  /*
   * BROADCAST
   *
   * The important change is that the transaction hash is obtained
   * and persisted immediately before we wait for mining.
   */
  const transactionHash = await walletClient.writeContract(request);

  if (onBroadcast) {
    await onBroadcast(transactionHash);
  }

  /*
   * Only after the hash has been persisted do we wait for mining.
   */
  const receipt = await publicClient.waitForTransactionReceipt({
    hash: transactionHash,
  });

  if (receipt.status !== "success") {
    throw new Error(
      `DNGT settlement transaction failed: ${transactionHash}`,
    );
  }

  return {
    alreadySettled: false,
    transactionHash,
  };
}
