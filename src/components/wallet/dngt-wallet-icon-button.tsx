"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Wallet } from "lucide-react";

import { useDngtAccess } from "@/hooks/use-dngt-access";
import { dngtChain } from "@/lib/web3/config";

type DngtWalletIconButtonProps = {
  className?: string;
};

export function DngtWalletIconButton({
  className = "",
}: DngtWalletIconButtonProps) {
  const {
    isAuthenticated,
    isEmailVerified,
    loading,
  } = useDngtAccess();

  if (loading || !isAuthenticated || !isEmailVerified) {
    return null;
  }

  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        mounted,
        openAccountModal,
        openChainModal,
        openConnectModal,
      }) => {
        const connected =
          mounted &&
          !!account &&
          !!chain;

        if (!connected) {
          return (
            <button
              type="button"
              onClick={openConnectModal}
              aria-label="Connect wallet"
              title="Connect wallet"
              className={`relative flex h-10 w-10 items-center justify-center border border-[#003B73]/15 bg-white text-[#003B73] transition hover:bg-[#F5E900] active:scale-[0.97] ${className}`}
            >
              <Wallet size={18} />
            </button>
          );
        }

        if (
          chain.unsupported ||
          chain.id !== dngtChain.id
        ) {
          return (
            <button
              type="button"
              onClick={openChainModal}
              aria-label="Switch to Base"
              title="Switch to Base"
              className={`relative flex h-10 w-10 items-center justify-center border border-[#F5E900] bg-[#F5E900] text-[#003B73] transition hover:bg-[#e6da00] active:scale-[0.97] ${className}`}
            >
              <Wallet size={18} />

              <span
                className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500"
                aria-hidden="true"
              />
            </button>
          );
        }

        return (
          <button
            type="button"
            onClick={openAccountModal}
            aria-label="Open wallet account"
            title="Wallet account"
            className={`relative flex h-10 w-10 items-center justify-center border border-[#003B73] bg-[#003B73] text-white transition hover:bg-[#0057A8] active:scale-[0.97] ${className}`}
          >
            <Wallet size={18} />

            <span
              className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F5E900]"
              aria-hidden="true"
            />
          </button>
        );
      }}
    </ConnectButton.Custom>
  );
}
