"use client";

import { useEffect, useMemo, useState } from "react";
import { useAccount } from "wagmi";
import { createClient } from "@/lib/supabase/client";
import { dngtChain } from "@/lib/web3/config";

export type DngtAccessState =
  | "loading"
  | "visitor"
  | "account"
  | "wallet"
  | "ready";

export function useDngtAccess() {
  const supabase = useMemo(() => createClient(), []);

  const {
    address,
    isConnected,
    chainId,
  } = useAccount();

  const [authLoading, setAuthLoading] = useState(true);

  const [user, setUser] = useState<{
    id: string;
    email?: string | null;
  } | null>(null);

  /*
   * ============================================================
   * LOAD AUTHENTICATED USER
   * ============================================================
   */

  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!mounted) return;

      setUser(
        user
          ? {
              id: user.id,
              email: user.email,
            }
          : null,
      );

      setAuthLoading(false);
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;

        setUser(
          session?.user
            ? {
                id: session.user.id,
                email: session.user.email,
              }
            : null,
        );

        setAuthLoading(false);
      },
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  /*
   * ============================================================
   * PERSIST CONNECTED WALLET
   * ============================================================
   */

useEffect(() => {
    console.log("[DNGT] Wallet effect:", {
      authLoading,
      hasUser: !!user,
      isConnected,
      hasAddress: !!address,
      chainId,
      expectedChainId: dngtChain.id,
    });

    if (
      authLoading ||
      !user ||
      !isConnected ||
      !address ||
      chainId !== dngtChain.id
    ) {
      return;
    }

    const currentUser = user;
    const connectedAddress = address;

    let cancelled = false;

    async function persistWallet() {
      try {
        const normalizedAddress =
          connectedAddress.toLowerCase();

          const {
  data: { session },
} = await supabase.auth.getSession();

console.log("[DNGT] Wallet persistence auth:", {
  currentUserId: currentUser.id,
  sessionUserId: session?.user?.id ?? null,
  hasSession: !!session,
});

        /*
         * --------------------------------------------------------
         * 1. Check whether this wallet already belongs
         *    to another account.
         * --------------------------------------------------------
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
          existingWallet.user_id !== currentUser.id
        ) {
          console.error(
            "[DNGT] Wallet already belongs to another account.",
          );

          return;
        }

        /*
         * --------------------------------------------------------
         * 2. Check whether this account already has a wallet.
         * --------------------------------------------------------
         */

        const {
          data: userWallet,
          error: userWalletError,
        } = await supabase
          .from("wallets")
          .select(
            "id, address, network, is_primary",
          )
          .eq("user_id", currentUser.id)
          .maybeSingle();

        if (userWalletError) {
          throw userWalletError;
        }

        /*
         * --------------------------------------------------------
         * 3. Already correctly connected.
         * --------------------------------------------------------
         */

        if (userWallet) {
          if (
            userWallet.address.toLowerCase() ===
            normalizedAddress
          ) {
            return;
          }

          /*
           * Account already has another wallet.
           * Do not silently replace it.
           */
          console.error(
            "[DNGT] Account already has a different wallet.",
          );

          return;
        }

        /*
         * --------------------------------------------------------
         * 4. First wallet for this account.
         * --------------------------------------------------------
         */

        const {
          error: insertError,
        } = await supabase
          .from("wallets")
          .insert({
            user_id: currentUser.id,
            address: normalizedAddress,
            network:
              process.env.NEXT_PUBLIC_DNGT_CHAIN === "base-mainnet"
                ? "base"
                : "base-sepolia",
            is_primary: true,
          });

        if (insertError) {
          throw insertError;
        }

        if (!cancelled) {
          console.log(
            "[DNGT] Wallet saved:",
            normalizedAddress,
          );
        }
      } catch (error) {
        if (cancelled) return;

        console.error(
  "[DNGT] Failed to persist wallet:",
  JSON.stringify(error, null, 2),
);
      }
    }

    persistWallet();

    return () => {
      cancelled = true;
    };
  }, [
    address,
    authLoading,
    chainId,
    isConnected,
    supabase,
    user,
  ]);

  /*
   * ============================================================
   * ACCESS STATE
   * ============================================================
   */

  const isAuthenticated = !!user;

  const hasWallet =
    isConnected &&
    !!address;

  const state: DngtAccessState =
    authLoading
      ? "loading"
      : isAuthenticated && hasWallet
        ? "ready"
        : isAuthenticated
          ? "account"
          : hasWallet
            ? "wallet"
            : "visitor";

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : null;

  return {
    user,

    address: address ?? null,

    shortAddress,

    isAuthenticated,

    hasWallet,

    isReady:
      state === "ready",

    state,

    loading:
      authLoading,
  };
}
