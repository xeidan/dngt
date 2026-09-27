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

  const [authLoading, setAuthLoading] = useState(true);

  const [user, setUser] = useState<DngtUser | null>(null);

  /*
   * ------------------------------------------------------------
   * AUTHENTICATION
   * ------------------------------------------------------------
   *
   * Keep Supabase as the source of truth for the account.
   *
   * A user may exist without being verified.
   * Wallet access is only considered valid for a verified user.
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

    loadUser();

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

  /*
   * ------------------------------------------------------------
   * AUTH STATE
   * ------------------------------------------------------------
   */

  const isAuthenticated = !!user;

  const isEmailVerified =
    !!user?.emailConfirmedAt;

  /*
   * ------------------------------------------------------------
   * WALLET STATE
   * ------------------------------------------------------------
   *
   * Wallet must be connected on Base Mainnet.
   *
   * A wallet being connected by Wagmi does NOT automatically
   * mean the user is allowed to use it for DNGT.
   *
   * DNGT requires:
   *
   * verified account + connected Base wallet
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
   *
   * One wallet = one account.
   *
   * Only persist the wallet when:
   *
   * 1. Supabase authentication has loaded
   * 2. A user exists
   * 3. Email is verified
   * 4. Wallet is connected
   * 5. Wallet is on Base Mainnet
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

        if (cancelled || existingWalletError) {
          return;
        }

        if (
          existingWallet &&
          existingWallet.user_id !== currentUser.id
        ) {
          return;
        }

        /*
         * Check whether this account already has
         * a wallet.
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

        if (cancelled || userWalletError) {
          return;
        }

        /*
         * Same wallet is already attached.
         */
        if (userWallet) {
          if (
            userWallet.address.toLowerCase() ===
            normalizedAddress
          ) {
            return;
          }

          /*
           * Another wallet is already attached
           * to this account.
           *
           * Do not silently replace it.
           */
          return;
        }

        if (cancelled) return;

        /*
         * First wallet for this account.
         */
        await supabase
          .from("wallets")
          .insert({
            user_id: currentUser.id,
            address: normalizedAddress,
            network: "base",
            is_primary: true,
          });
      } catch {
        /*
         * Wallet persistence failure should not crash
         * the application.
         */
        return;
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
    isEmailVerified,
    supabase,
    user,
  ]);

  /*
   * ------------------------------------------------------------
   * ACCESS STATE
   * ------------------------------------------------------------
   *
   * visitor
   *   No account.
   *
   * account
   *   Account exists, but wallet is not ready.
   *
   * wallet
   *   Wallet exists/connected, but account requirements
   *   are not satisfied.
   *
   * ready
   *   Verified account + Base wallet connected.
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

  /*
   * ------------------------------------------------------------
   * DISPLAY
   * ------------------------------------------------------------
   */

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : null;

  /*
   * ------------------------------------------------------------
   * RETURN
   * ------------------------------------------------------------
   */

  return {
    user,

    address: address ?? null,

    shortAddress,

    isAuthenticated,

    isEmailVerified,

    hasWallet,

    isReady: state === "ready",

    state,

    loading: authLoading,
  };
}