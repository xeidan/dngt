"use client";

import { useEffect, useState } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";

import { dngtChain } from "@/lib/web3/config";

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function ConnectWallet() {
  const [isMobile, setIsMobile] = useState(false);

  const {
    address,
    isConnected,
    chainId,
  } = useAccount();

  const {
    connectors,
    connect,
    isPending,
  } = useConnect();

  const { disconnect } = useDisconnect();

  const {
    switchChain,
    isPending: switchingChain,
  } = useSwitchChain();

  useEffect(() => {
    const mobile =
      /Android|iPhone|iPad|iPod|Mobile/i.test(
        navigator.userAgent,
      );

    setIsMobile(mobile);
  }, []);

  const wrongNetwork =
    isConnected &&
    chainId !== dngtChain.id;

  if (isConnected && wrongNetwork) {
    return (
      <button
        type="button"
        disabled={switchingChain}
        onClick={() =>
          switchChain({
            chainId: dngtChain.id,
          })
        }
        className="w-full bg-[#F5E900] px-5 py-4 text-sm font-black uppercase text-[#003B73] disabled:opacity-50"
      >
        {switchingChain
          ? "SWITCHING..."
          : `SWITCH TO ${dngtChain.name}`}
      </button>
    );
  }

  if (isConnected && address) {
    return (
      <div className="space-y-3">
        <div className="border border-[#003B73]/15 bg-[#F4F4F0] p-4">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#003B73]/50">
            CONNECTED WALLET
          </p>

          <p className="mt-1 font-mono text-sm font-bold text-[#003B73]">
            {shortenAddress(address)}
          </p>

          <p className="mt-1 text-[10px] font-bold uppercase text-[#003B73]/50">
            {dngtChain.name}
          </p>
        </div>

        <button
          type="button"
          onClick={() => disconnect()}
          className="w-full border-2 border-[#003B73] px-5 py-3 text-xs font-black uppercase text-[#003B73]"
        >
          DISCONNECT
        </button>
      </div>
    );
  }

  const injectedConnector = connectors.find(
    (connector) =>
      connector.id === "injected",
  );

  const walletConnectConnector = connectors.find(
    (connector) =>
      connector.id === "walletConnect",
  );

  const selectedConnector = isMobile
    ? walletConnectConnector
    : injectedConnector;

  if (!selectedConnector) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          disabled
          className="w-full bg-[#003B73] px-5 py-4 text-sm font-black uppercase text-white opacity-50"
        >
          WALLET UNAVAILABLE
        </button>

        <p className="text-center text-[10px] font-bold uppercase tracking-[0.12em] text-[#003B73]/40">
          {isMobile
            ? "Mobile wallet connection unavailable"
            : "Browser wallet unavailable"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          connect({
            connector: selectedConnector,
          })
        }
        className="w-full bg-[#003B73] px-5 py-4 text-sm font-black uppercase text-white transition-opacity disabled:opacity-50"
      >
        {isPending
          ? "CONNECTING..."
          : "CONNECT WALLET"}
      </button>

      <p className="text-center text-[9px] font-bold uppercase tracking-[0.12em] text-[#003B73]/35">
        {isMobile
          ? "Connect with your mobile wallet"
          : "Connect your browser wallet"}
      </p>
    </div>
  );
}