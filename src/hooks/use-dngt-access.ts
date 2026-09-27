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

useEffect(() => {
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

    if (userWallet) {
      if (
        userWallet.address.toLowerCase() ===
        normalizedAddress
      ) {
        return;
      }

      return;
    }

    if (cancelled) return;

    await supabase
      .from("wallets")
      .insert({
        user_id: currentUser.id,
        address: normalizedAddress,
        network: "base",
        is_primary: true,
      });
  } catch {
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
supabase,
user,
]);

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
