"use client";

import { useEffect, useState } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";

import { createClient } from "@/lib/supabase/client";
import { dngtChain } from "@/lib/web3/config";

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function ConnectWallet() {
  const [isMobile, setIsMobile] = useState(false);
  const [savingWallet, setSavingWallet] = useState(false);
  const [walletError, setWalletError] = useState("");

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

  /*
   * Persist the connected wallet for the
   * currently authenticated DNGT user.
   *
   * This runs whenever Wagmi reports a connected
   * wallet on the correct DNGT chain.
   */
  useEffect(() => {
    if (
      !isConnected ||
      !address ||
      chainId !== dngtChain.id
    ) {
      return;
    }

    let cancelled = false;

    async function saveWallet() {
      setSavingWallet(true);
      setWalletError("");

      try {
        const supabase = createClient();

        const {
          data: {
            user,
          },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user) {
          /*
           * Wallet connection is allowed for visitors,
           * but there is no account to associate it with yet.
           */
          return;
        }

        const {
  data: { session },
} = await supabase.auth.getSession();

console.log("[DNGT] Wallet save auth:", {
  userId: user.id,
  sessionUserId: session?.user?.id ?? null,
  hasSession: !!session,
});

        if (!address) {
          return;
        }

        const normalizedAddress =
          address.toLowerCase();

        /*
         * Check whether this wallet already belongs
         * to another account.
         */
        const {
          data: existingWallet,
          error: existingWalletError,
        } = await supabase
          .from("wallets")
          .select(
            "id, user_id, address, network, is_primary",
          )
          .ilike("address", normalizedAddress)
          .maybeSingle();

        if (existingWalletError) {
          throw existingWalletError;
        }

        if (
          existingWallet &&
          existingWallet.user_id !== user.id
        ) {
          throw new Error(
            "This wallet is already linked to another DNGT account.",
          );
        }

        /*
         * Your current database rule is:
         *
         * one account = one wallet
         * one wallet = one account
         *
         * Check the user's existing wallet.
         */
        const {
          data: userWallet,
          error: userWalletError,
        } = await supabase
          .from("wallets")
          .select(
            "id, address, network, is_primary",
          )
          .eq("user_id", user.id)
          .maybeSingle();

        if (userWalletError) {
          throw userWalletError;
        }

        if (userWallet) {
          /*
           * Same wallet already saved.
           * Nothing else to do.
           */
          if (
            userWallet.address.toLowerCase() ===
            normalizedAddress
          ) {
            return;
          }

          /*
           * A different wallet is already attached
           * to this account.
           */
          throw new Error(
            "Your DNGT account already has a wallet connected. Disconnect it before connecting another wallet.",
          );
        }

        /*
         * First wallet for this account.
         */
        const {
          error: insertError,
        } = await supabase
          .from("wallets")
          .insert({
            user_id: user.id,
            address: normalizedAddress,
            network: "base",
            is_primary: true,
          });

        if (insertError) {
          throw insertError;
        }
      } catch (error) {
        if (cancelled) return;

        console.error(
          "[DNGT] Failed to save wallet:",
          error,
        );

        setWalletError(
          error instanceof Error
            ? error.message
            : "Unable to save wallet.",
        );
      } finally {
        if (!cancelled) {
          setSavingWallet(false);
        }
      }
    }

    saveWallet();

    return () => {
      cancelled = true;
    };
  }, [
    address,
    chainId,
    isConnected,
  ]);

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

          {savingWallet && (
            <p className="mt-2 text-[9px] font-black uppercase tracking-[0.12em] text-[#003B73]/50">
              SAVING WALLET...
            </p>
          )}

          {walletError && (
            <p className="mt-2 text-[10px] font-bold text-red-600">
              {walletError}
            </p>
          )}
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