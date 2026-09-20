import { createConfig, http } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";
import { injected } from "wagmi/connectors";

const useMainnet =
  process.env.NEXT_PUBLIC_DNGT_CHAIN === "base";

export const dngtChain = useMainnet
  ? base
  : baseSepolia;

export const wagmiConfig = createConfig({
  chains: useMainnet
    ? [base]
    : [baseSepolia],

  connectors: [
    injected(),
  ],

  transports: {
    [base.id]: http(),
    [baseSepolia.id]: http(),
  },
});

export const USDC_ADDRESS = (
  useMainnet
    ? process.env.NEXT_PUBLIC_USDC_BASE_MAINNET
    : process.env.NEXT_PUBLIC_USDC_BASE_SEPOLIA
) as `0x${string}`;