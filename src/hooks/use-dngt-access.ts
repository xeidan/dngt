"use client";

import { useEffect, useMemo, useState } from "react";
import { useAccount } from "wagmi";
import { createClient } from "@/lib/supabase/client";

export type DngtAccessState =
  | "loading"
  | "visitor"
  | "account"
  | "wallet"
  | "ready";

export function useDngtAccess() {
  const supabase = useMemo(() => createClient(), []);

  const { address, isConnected } = useAccount();

  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<{
    id: string;
    email?: string | null;
  } | null>(null);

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

  const isAuthenticated = !!user;
  const hasWallet = isConnected && !!address;

  const state: DngtAccessState = authLoading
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

    isReady: state === "ready",

    state,
    loading: authLoading,
  };
}