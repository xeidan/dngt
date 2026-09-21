"use client";

import { createAppKit } from "@reown/appkit";

import {
  dngtChain,
  REOWN_PROJECT_ID,
  wagmiAdapter,
} from "@/lib/web3/config";

export const appKit = createAppKit({
  adapters: [wagmiAdapter],
  projectId: REOWN_PROJECT_ID,
  networks: [dngtChain],
  defaultNetwork: dngtChain,

  metadata: {
    name: "DNGT",
    description: "The DNGT Meme IPO",
    url: "https://dngt.io",
    icons: ["https://dngt.io/dngt-icon.png"],
  },

  themeMode: "light",

  themeVariables: {
    "--w3m-accent": "#003B73",
    "--w3m-border-radius-master": "12px",
  },

  allWallets: "SHOW",

  enableCoinbase: false,

  features: {
    analytics: false,
    email: false,
    socials: false,
    onramp: false,
  },
});

if (typeof window !== "undefined") {
  const handleConnectWallet = () => {
    appKit.open();
  };

  window.addEventListener(
    "dngt:connect-wallet",
    handleConnectWallet,
  );
}