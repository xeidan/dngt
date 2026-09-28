"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Wallet } from "lucide-react";

import { useDngtAccess } from "@/hooks/use-dngt-access";
import { dngtChain } from "@/lib/web3/config";

type DngtWalletButtonProps = {
  compact?: boolean;
  className?: string;
};

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function DngtWalletButton({
  compact = false,
  className = "",
}: DngtWalletButtonProps) {
  const {
    isAuthenticated,
    isEmailVerified,
    loading,
  } = useDngtAccess();

  if (loading) {
    return null;
  }

  if (!isAuthenticated || !isEmailVerified) {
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
              className={`inline-flex items-center justify-center gap-2 bg-[#003B73] px-5 py-3.5 text-[10px] font-black uppercase tracking-[0.16em] text-white transition hover:bg-[#002c56] active:scale-[0.98] ${className}`}
            >
              <Wallet size={15} />

              {compact
                ? "CONNECT"
                : "CONNECT WALLET"}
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
              className={`inline-flex items-center justify-center gap-2 bg-[#F5E900] px-5 py-3.5 text-[10px] font-black uppercase tracking-[0.16em] text-[#003B73] transition hover:bg-[#e6da00] active:scale-[0.98] ${className}`}
            >
              <Wallet size={15} />
              SWITCH TO BASE
            </button>
          );
        }

        return (
          <button
            type="button"
            onClick={openAccountModal}
            className={`inline-flex items-center justify-center gap-2 border border-[#003B73]/15 bg-white px-4 py-3.5 text-[10px] font-black uppercase tracking-[0.12em] text-[#003B73] transition hover:border-[#003B73]/30 hover:bg-[#F7F7F3] active:scale-[0.98] ${className}`}
            title={`Connected wallet ${shortenAddress(
              account.address,
            )}`}
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-green-500" />

            <span className="font-mono tracking-normal">
              {account.displayName ||
                shortenAddress(account.address)}
            </span>
          </button>
        );
      }}
    </ConnectButton.Custom>
  );
}
