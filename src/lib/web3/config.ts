import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { base } from "wagmi/chains";

export const dngtChain = base;

export const USDC_ADDRESS = process.env
  .NEXT_PUBLIC_USDC_BASE_MAINNET as `0x${string}`;

export const DNGT_AIRDROP_ADDRESS = process.env
  .NEXT_PUBLIC_DNGT_AIRDROP_ADDRESS as `0x${string}`;

const projectId = process.env.NEXT_PUBLIC_REOWN_PROJECT_ID;

if (!projectId) {
  throw new Error("Missing NEXT_PUBLIC_REOWN_PROJECT_ID");
}

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:3001"
    : "https://dngt.io");

export const wagmiConfig = getDefaultConfig({
  appName: "DNGT",
  appDescription: "The DNGT Meme IPO",
  appUrl,
  appIcon: "https://dngt.io/dngt-icon.png",
  projectId,
  chains: [dngtChain],
  ssr: true,
});