// src/components/site/site-header.tsx

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  Wallet,
  X,
} from "lucide-react";
import { useDisconnect } from "wagmi";

import { useDngtAccess } from "@/hooks/use-dngt-access";
import { appKit } from "@/lib/web3/appkit";
import { createClient } from "@/lib/supabase/client";

type SiteHeaderProps = {
  variant?: "landing" | "app";
  active?: string;
};

const publicNav = [
  {
    label: "WHAT IS THIS?",
    href: "/#what-is-this",
    key: "what-is-this",
  },
  {
    label: "HOW IT WORKS",
    href: "/#how-it-works",
    key: "how-it-works",
  },
  {
    label: "$DNGT",
    href: "/#dngt",
    key: "dngt",
  },
  {
    label: "COMMUNITY",
    href: "/#community",
    key: "community",
  },
];

const appNav = [
  {
    label: "OVERVIEW",
    href: "/dashboard",
    key: "dashboard",
  },
  {
    label: "GET $DNGT",
    href: "/application",
    key: "application",
  },
  {
    label: "TOKENOMICS",
    href: "/tokenomics",
    key: "tokenomics",
  },
  {
    label: "AIRDROP",
    href: "/dashboard/airdrop",
    key: "airdrop",
  },
];

export default function SiteHeader({
  variant = "landing",
  active,
}: SiteHeaderProps) {
  const {
    address,
    shortAddress,
    isAuthenticated,
    hasWallet,
    loading,
  } = useDngtAccess();

  const { disconnect } = useDisconnect();

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [accountOpen, setAccountOpen] =
    useState(false);

  const supabase = createClient();

  const isLanding = variant === "landing";

  const navItems = isLanding
    ? publicNav
    : appNav;

  const connectWallet = () => {
    setAccountOpen(false);

    window.dispatchEvent(
      new CustomEvent(
        "dngt:connect-wallet",
      ),
    );
  };

  const logout = async () => {
    await supabase.auth.signOut();

    disconnect();

    setAccountOpen(false);
    setMenuOpen(false);

    window.location.href = "/";
  };

  const getLoginHref = () => {
    if (typeof window === "undefined") {
      return "/login";
    }

    const pathname =
      window.location.pathname;

    if (
      pathname === "/login" ||
      pathname === "/signup"
    ) {
      return "/login";
    }

    return `/login?next=${encodeURIComponent(
      pathname,
    )}`;
  };

  const handleProtectedNavigation = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (isAuthenticated) return;

    event.preventDefault();

    window.location.href =
      `/login?next=${encodeURIComponent(href)}`;
  };

  useEffect(() => {
    const closeMenus = () => {
      setMenuOpen(false);
      setAccountOpen(false);
    };

    window.addEventListener(
      "dngt:close-header",
      closeMenus,
    );

    return () => {
      window.removeEventListener(
        "dngt:close-header",
        closeMenus,
      );
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-white/95 backdrop-blur-xl">
      <div
        className={
          isLanding
            ? "mx-auto flex h-[72px] w-full max-w-[1500px] items-center px-5 md:px-8"
            : "mx-auto flex h-[72px] w-full max-w-[1280px] items-center px-5 md:px-8"
        }
      >
        {/* DNGT LOGO */}
        <Link
          href="/"
          aria-label="DNGT home"
          className="flex shrink-0 items-center"
          onClick={() => {
            setMenuOpen(false);
            setAccountOpen(false);
          }}
        >
          <Image
            src="/dngt-logo.png"
            alt="DNGT"
            width={108}
            height={32}
            priority
            className="h-auto w-[82px] object-contain"
          />
        </Link>

        {/* DESKTOP NAV */}
        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 lg:flex">
          {navItems.map((item) => {
            const protectedRoute =
              !isLanding;

            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={(event) => {
                  if (protectedRoute) {
                    handleProtectedNavigation(
                      event,
                      item.href,
                    );
                  }
                }}
                className={`relative whitespace-nowrap text-[11px] font-bold tracking-[0.12em] transition ${
                  active === item.key
                    ? "text-[#003B73]"
                    : "text-black/50 hover:text-black"
                }`}
              >
                {item.label}

                {active === item.key && (
                  <span className="absolute -bottom-[26px] left-0 right-0 h-[2px] bg-[#003B73]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <Link
            href="/merch"
            aria-label="Merch"
            className={`flex h-10 w-10 items-center justify-center border border-black/10 transition ${
              active === "merch"
                ? "bg-[#003B73] text-white"
                : "bg-white hover:bg-black hover:text-white"
            }`}
          >
            <ShoppingBag size={17} />
          </Link>

          {!loading &&
            !isAuthenticated &&
            !hasWallet && (
              <Link
                href={getLoginHref()}
                className="flex h-10 items-center border border-black/10 px-4 text-[10px] font-bold tracking-[0.14em] transition hover:bg-black hover:text-white"
              >
                LOGIN
              </Link>
            )}

          {!loading &&
            !isAuthenticated &&
            !hasWallet && (
              <button
                type="button"
                onClick={connectWallet}
                className="flex h-10 items-center gap-2 bg-[#003B73] px-5 text-[10px] font-bold tracking-[0.12em] text-white transition hover:bg-[#002c56]"
              >
                <Wallet size={14} />
                CONNECT WALLET
              </button>
            )}

          {!loading &&
            !isAuthenticated &&
            hasWallet && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setAccountOpen(
                      (value) => !value,
                    )
                  }
                  className="flex h-10 items-center gap-2 bg-[#003B73] px-4 text-[10px] font-bold tracking-[0.1em] text-white"
                >
                  <Wallet size={14} />

                  {shortAddress}

                  <ChevronDown
                    size={12}
                    className={
                      accountOpen
                        ? "rotate-180 transition"
                        : "transition"
                    }
                  />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 top-[calc(100%+8px)] w-64 border border-black/10 bg-white p-2 shadow-xl">
                    <div className="border-b border-black/10 px-3 py-3">
                      <p className="text-[9px] font-bold tracking-[0.15em] text-black/40">
                        WALLET CONNECTED
                      </p>

                      <p className="mt-1 text-xs font-bold">
                        {shortAddress}
                      </p>
                    </div>

                    <Link
                      href="/signup"
                      className="mt-2 block bg-[#003B73] px-3 py-3 text-[10px] font-bold tracking-[0.12em] text-white"
                      onClick={() =>
                        setAccountOpen(false)
                      }
                    >
                      CREATE ACCOUNT
                    </Link>

                    <Link
                      href="/login"
                      className="mt-1 block px-3 py-3 text-[10px] font-bold tracking-[0.12em] hover:bg-black hover:text-white"
                      onClick={() =>
                        setAccountOpen(false)
                      }
                    >
                      LOGIN
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        disconnect();
                        setAccountOpen(false);
                      }}
                      className="mt-1 flex w-full items-center gap-2 border-t border-black/10 px-3 py-3 text-left text-[10px] font-bold tracking-[0.12em] text-red-600"
                    >
                      <LogOut size={14} />
                      DISCONNECT
                    </button>
                  </div>
                )}
              </div>
            )}

          {!loading && isAuthenticated && (
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setAccountOpen(
                    (value) => !value,
                  )
                }
                className="flex h-10 items-center gap-2 border border-black/10 px-4 text-[10px] font-bold tracking-[0.12em]"
              >
                <LayoutDashboard
                  size={14}
                />

                ACCOUNT

                <ChevronDown
                  size={12}
                  className={
                    accountOpen
                      ? "rotate-180 transition"
                      : "transition"
                  }
                />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] w-56 border border-black/10 bg-white p-2 shadow-xl">
                  <div className="border-b border-black/10 px-3 py-3">
                    <p className="text-[9px] font-bold tracking-[0.15em] text-black/40">
                      ACCOUNT
                    </p>

                    <p className="mt-1 truncate text-xs font-bold">
                      {address
                        ? shortAddress
                        : "Wallet not connected"}
                    </p>
                  </div>

                  <Link
                    href="/dashboard"
                    className="block px-3 py-3 text-[10px] font-bold tracking-[0.12em] hover:bg-black hover:text-white"
                    onClick={() =>
                      setAccountOpen(false)
                    }
                  >
                    DASHBOARD
                  </Link>

                  <Link
                    href="/application"
                    className="block px-3 py-3 text-[10px] font-bold tracking-[0.12em] hover:bg-black hover:text-white"
                    onClick={() =>
                      setAccountOpen(false)
                    }
                  >
                    GET $DNGT
                  </Link>

                  <Link
                    href="/tokenomics"
                    className="block px-3 py-3 text-[10px] font-bold tracking-[0.12em] hover:bg-black hover:text-white"
                    onClick={() =>
                      setAccountOpen(false)
                    }
                  >
                    TOKENOMICS
                  </Link>

                  {!hasWallet && (
                    <button
                      type="button"
                      onClick={connectWallet}
                      className="flex w-full items-center gap-2 px-3 py-3 text-left text-[10px] font-bold tracking-[0.12em] hover:bg-black hover:text-white"
                    >
                      <Wallet size={14} />
                      CONNECT WALLET
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-2 border-t border-black/10 px-3 py-3 text-left text-[10px] font-bold tracking-[0.12em] text-red-600 hover:bg-red-600 hover:text-white"
                  >
                    <LogOut size={14} />
                    LOG OUT
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* MOBILE */}
        <div className="ml-auto flex items-center gap-2 lg:hidden">
          {!loading &&
            isAuthenticated && (
              <Link
                href="/dashboard"
                aria-label="Dashboard"
                className="flex h-10 w-10 items-center justify-center border border-black/10"
              >
                <LayoutDashboard
                  size={17}
                />
              </Link>
            )}

          {!loading &&
            !isAuthenticated && (
              <button
                type="button"
                aria-label="Connect wallet"
                onClick={connectWallet}
                className="flex h-10 w-10 items-center justify-center bg-[#003B73] text-white"
              >
                <Wallet size={17} />
              </button>
            )}

          <button
            type="button"
            aria-label="Open menu"
            onClick={() =>
              setMenuOpen(
                (value) => !value,
              )
            }
            className="flex h-10 w-10 items-center justify-center border border-black/10"
          >
            {menuOpen ? (
              <X size={19} />
            ) : (
              <Menu size={19} />
            )}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className="border-t border-black/10 bg-white lg:hidden">
          <div className="mx-auto w-full max-w-[1280px] px-5 py-4">
            <nav className="flex flex-col">
              {navItems.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={(event) => {
                    setMenuOpen(false);

                    if (!isLanding) {
                      handleProtectedNavigation(
                        event,
                        item.href,
                      );
                    }
                  }}
                  className={`border-b border-black/10 py-4 text-[11px] font-bold tracking-[0.14em] ${
                    active === item.key
                      ? "text-[#003B73]"
                      : ""
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              <Link
                href="/merch"
                onClick={() =>
                  setMenuOpen(false)
                }
                className={`border-b border-black/10 py-4 text-[11px] font-bold tracking-[0.14em] ${
                  active === "merch"
                    ? "text-[#003B73]"
                    : ""
                }`}
              >
                MERCH
              </Link>

              {!loading &&
                !isAuthenticated && (
                  <>
                    <Link
                      href={getLoginHref()}
                      onClick={() =>
                        setMenuOpen(false)
                      }
                      className="border-b border-black/10 py-4 text-[11px] font-bold tracking-[0.14em]"
                    >
                      LOGIN
                    </Link>

                    <Link
                      href="/signup"
                      onClick={() =>
                        setMenuOpen(false)
                      }
                      className="mt-4 flex h-12 items-center justify-center bg-[#003B73] text-[10px] font-bold tracking-[0.15em] text-white"
                    >
                      CREATE ACCOUNT
                    </Link>
                  </>
                )}

              {!loading &&
                isAuthenticated && (
                  <>
                    {!hasWallet && (
                      <button
                        type="button"
                        onClick={
                          connectWallet
                        }
                        className="mt-4 flex h-12 items-center justify-center gap-2 bg-[#003B73] text-[10px] font-bold tracking-[0.15em] text-white"
                      >
                        <Wallet
                          size={15}
                        />
                        CONNECT WALLET
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={logout}
                      className="mt-2 flex h-12 items-center justify-center gap-2 border border-red-200 text-[10px] font-bold tracking-[0.15em] text-red-600"
                    >
                      <LogOut
                        size={15}
                      />
                      LOG OUT
                    </button>
                  </>
                )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}