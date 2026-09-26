import { base, baseSepolia } from "wagmi/chains";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";

export const useMainnet =
  process.env.NEXT_PUBLIC_DNGT_CHAIN === "base-mainnet";

export const dngtChain = useMainnet
  ? base
  : baseSepolia;

export const USDC_ADDRESS = (
  useMainnet
    ? process.env.NEXT_PUBLIC_USDC_BASE_MAINNET
    : process.env.NEXT_PUBLIC_USDC_BASE_SEPOLIA
) as `0x${string}`;

export const DNGT_AIRDROP_ADDRESS = process.env
  .NEXT_PUBLIC_DNGT_AIRDROP_ADDRESS as `0x${string}`;

const projectId =
  process.env.NEXT_PUBLIC_REOWN_PROJECT_ID;

if (!projectId) {
  throw new Error(
    "Missing NEXT_PUBLIC_REOWN_PROJECT_ID",
  );
}

export const REOWN_PROJECT_ID = projectId;

export const wagmiAdapter = new WagmiAdapter({
  networks: [dngtChain],
  projectId,
});