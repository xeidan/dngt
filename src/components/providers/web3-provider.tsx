"use client";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { WagmiProvider } from "wagmi";

import { wagmiAdapter } from "@/lib/web3/config";
import { appKit } from "@/lib/web3/appkit";

export function Web3Provider({
  children,
}: {
  children: ReactNode;
}) {
  const [queryClient] = useState(
    () => new QueryClient(),
  );

  useEffect(() => {
    const handleConnectWallet = () => {
      appKit.open();
    };

    window.addEventListener(
      "dngt:connect-wallet",
      handleConnectWallet,
    );

    return () => {
      window.removeEventListener(
        "dngt:connect-wallet",
        handleConnectWallet,
      );
    };
  }, []);

  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  );
}