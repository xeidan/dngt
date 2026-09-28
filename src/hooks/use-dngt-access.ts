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

type DngtUser = {
  id: string;
  email?: string | null;
  emailConfirmedAt?: string | null;
};

export function useDngtAccess() {
  const supabase = useMemo(() => createClient(), []);

  const {
    address,
    isConnected,
    chainId,
  } = useAccount();

  const [authLoading, setAuthLoading] =
    useState(true);

  const [user, setUser] =
    useState<DngtUser | null>(null);

  /*
   * ------------------------------------------------------------
   * AUTHENTICATION
   * ------------------------------------------------------------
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
              emailConfirmedAt:
                user.email_confirmed_at,
            }
          : null,
      );

      setAuthLoading(false);
    }

    void loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;

        const sessionUser = session?.user;

        setUser(
          sessionUser
            ? {
                id: sessionUser.id,
                email: sessionUser.email,
                emailConfirmedAt:
                  sessionUser.email_confirmed_at,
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

  const isAuthenticated = !!user;

  const isEmailVerified =
    !!user?.emailConfirmedAt;

  /*
   * ------------------------------------------------------------
   * WALLET STATE
   * ------------------------------------------------------------
   */

  const hasWallet =
    isConnected &&
    !!address &&
    chainId === dngtChain.id;

  /*
   * ------------------------------------------------------------
   * WALLET PERSISTENCE
   * ------------------------------------------------------------
   *
   * One account = one wallet.
   * One wallet = one account.
   *
   * Only persist after:
   *
   * 1. Supabase auth has loaded
   * 2. User exists
   * 3. Email is verified
   * 4. Wallet is connected
   * 5. Wallet is on Base
   */

  useEffect(() => {
    if (
      authLoading ||
      !user ||
      !isEmailVerified ||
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

        /*
         * Check whether wallet belongs to another account.
         */
        const {
          data: existingWallet,
          error: existingWalletError,
        } = await supabase
          .from("wallets")
          .select(
            "id, user_id, address, network, is_primary",
          )
          .ilike(
            "address",
            normalizedAddress,
          )
          .maybeSingle();

        if (
          cancelled ||
          existingWalletError
        ) {
          return;
        }

        /*
         * Never silently claim another user's wallet.
         */
        if (
          existingWallet &&
          existingWallet.user_id !==
            currentUser.id
        ) {
          console.error(
            "[DNGT] Connected wallet belongs to another account.",
          );

          return;
        }

        /*
         * Check whether this account already
         * has a wallet.
         */
        const {
          data: userWallet,
          error: userWalletError,
        } = await supabase
          .from("wallets")
          .select(
            "id, address, network, is_primary",
          )
          .eq(
            "user_id",
            currentUser.id,
          )
          .maybeSingle();

        if (
          cancelled ||
          userWalletError
        ) {
          return;
        }

        /*
         * Same wallet already attached.
         */
        if (userWallet) {
          if (
            userWallet.address.toLowerCase() ===
            normalizedAddress
          ) {
            return;
          }

          /*
           * Never silently replace an existing wallet.
           */
          console.error(
            "[DNGT] Account already has a different wallet.",
          );

          return;
        }

        if (cancelled) return;

        await supabase
          .from("wallets")
          .insert({
            user_id: currentUser.id,
            address: normalizedAddress,
            network: "BASE",
            is_primary: true,
          });
      } catch (error) {
        console.error(
          "[DNGT] Wallet persistence failed:",
          error,
        );
      }
    }

    void persistWallet();

    return () => {
      cancelled = true;
    };
  }, [
    address,
    authLoading,
    chainId,
    isConnected,
    isEmailVerified,
    supabase,
    user,
  ]);

  /*
   * ------------------------------------------------------------
   * ACCESS STATE
   * ------------------------------------------------------------
   */

  const state: DngtAccessState =
    authLoading
      ? "loading"
      : isAuthenticated &&
          isEmailVerified &&
          hasWallet
      ? "ready"
      : isAuthenticated
      ? "account"
      : hasWallet
      ? "wallet"
      : "visitor";

  const shortAddress = address
    ? `${address.slice(
        0,
        6,
      )}...${address.slice(-4)}`
    : null;

  return {
    user,

    address: address ?? null,

    shortAddress,

    isAuthenticated,

    isEmailVerified,

    hasWallet,

    isReady:
      state === "ready",

    state,

    loading: authLoading,
  };
}