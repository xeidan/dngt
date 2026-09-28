// src/components/site/site-header.tsx

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import {
  ArrowRight,
  ChevronDown,
  LogOut,
  Menu,
  Shirt,
  Wallet,
  X,
} from "lucide-react";
import { useDisconnect } from "wagmi";
import { useConnectModal } from "@rainbow-me/rainbowkit";

import { useDngtAccess } from "@/hooks/use-dngt-access";
import { createClient } from "@/lib/supabase/client";

type SiteHeaderProps = {
  active?: string;
};

type NavItem = {
  label: string;
  href: string;
  key: string;
};

const publicNav: NavItem[] = [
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
    href: "/application",
    key: "dngt",
  },
  {
    label: "COMMUNITY",
    href: "/#community",
    key: "community",
  },
];

const accountNav: NavItem[] = [
  {
    label: "DASHBOARD",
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

const socials = [
  {
    label: "X",
    href: "https://x.com/",
  },
  {
    label: "TG",
    href: "https://t.me/",
  },
  {
    label: "DC",
    href: "https://discord.com/",
  },
  {
    label: "YT",
    href: "https://youtube.com/",
  },
];

export default function SiteHeader({ active }: SiteHeaderProps) {
  const { openConnectModal } = useConnectModal();
  const {
    address,
    shortAddress,
    isAuthenticated,
    hasWallet,
    loading,
  } = useDngtAccess();

  const { disconnect } = useDisconnect();

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const supabase = createClient();

  const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

  // Keep wallet-dependent markup identical during SSR and hydration.
  const walletReady = mounted && hasWallet;

  /*
   * ------------------------------------------------------------
   * SCROLL STATE
   * ------------------------------------------------------------
   */

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  /*
   * ------------------------------------------------------------
   * CLOSE MENUS
   * ------------------------------------------------------------
   */

  useEffect(() => {
    const closeMenus = () => {
      setMenuOpen(false);
      setAccountOpen(false);
    };

    window.addEventListener("dngt:close-header", closeMenus);

    return () => {
      window.removeEventListener("dngt:close-header", closeMenus);
    };
  }, []);

  /*
   * ------------------------------------------------------------
   * WALLET
   * ------------------------------------------------------------
   */

  const connectWallet = () => {
    setAccountOpen(false);

    openConnectModal?.();
  };

 const handleWalletClick = () => {
  setAccountOpen(false);

  if (hasWallet) {
    disconnect();
    return;
  }

  connectWallet();
};

  /*
   * ------------------------------------------------------------
   * LOGOUT
   * ------------------------------------------------------------
   */

  const logout = async () => {
    await supabase.auth.signOut();

    disconnect();

    setAccountOpen(false);
    setMenuOpen(false);

    window.location.href = "/";
  };

  /*
   * ------------------------------------------------------------
   * CURRENT PATH
   * ------------------------------------------------------------
   */

  const getCurrentPath = () => {
    if (typeof window === "undefined") {
      return "/";
    }

    return `${window.location.pathname}${window.location.search}`;
  };

  /*
   * ------------------------------------------------------------
   * LOGIN
   * ------------------------------------------------------------
   */

  const getLoginHref = () => {
    if (typeof window === "undefined") {
      return "/login";
    }

    const pathname = window.location.pathname;

    if (
      pathname === "/login" ||
      pathname === "/signup"
    ) {
      return "/login";
    }

    return `/login?next=${encodeURIComponent(
      getCurrentPath(),
    )}`;
  };

  /*
   * ------------------------------------------------------------
   * SIGNUP
   * ------------------------------------------------------------
   */

  const getSignupHref = () => {
    if (typeof window === "undefined") {
      return "/signup";
    }

    const pathname = window.location.pathname;

    if (
      pathname === "/login" ||
      pathname === "/signup"
    ) {
      return "/signup";
    }

    return `/signup?next=${encodeURIComponent(
      getCurrentPath(),
    )}`;
  };

  /*
   * ------------------------------------------------------------
   * PROTECTED NAVIGATION
   * ------------------------------------------------------------
   */

  const handleProtectedNavigation = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (isAuthenticated) {
      return;
    }

    event.preventDefault();

    setMenuOpen(false);
    setAccountOpen(false);

    window.location.href =
      `/login?next=${encodeURIComponent(href)}`;
  };

  /*
   * ------------------------------------------------------------
   * ACTIVE STATE
   * ------------------------------------------------------------
   */

  const isActive = (key: string) => {
    if (!active) {
      return false;
    }

    if (active === key) {
      return true;
    }

    if (
      key === "dngt" &&
      active === "application"
    ) {
      return true;
    }

    if (
      key === "application" &&
      active === "dngt"
    ) {
      return true;
    }

    return false;
  };

  /*
   * ------------------------------------------------------------
   * CLOSE EVERYTHING
   * ------------------------------------------------------------
   */

  const closeMenus = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };

  /*
   * ------------------------------------------------------------
   * ACCOUNT DROPDOWN
   * ------------------------------------------------------------
   */

  const accountDropdown = (
    <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 border border-[#003B73]/10 bg-white p-2 shadow-xl">
      {!loading && !isAuthenticated && (
        <>
          <div className="border-b border-[#003B73]/10 px-3 py-3">
            <p className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
              ACCOUNT
            </p>

            <p className="mt-1 text-xs font-bold text-[#003B73]">
              Not signed in
            </p>
          </div>

          <Link
            href={getLoginHref()}
            onClick={closeMenus}
            className="mt-2 block bg-[#003B73] px-3 py-3 text-[10px] font-black tracking-[0.12em] text-white transition hover:bg-[#0057A8]"
          >
            LOGIN
          </Link>

          <Link
            href={getSignupHref()}
            onClick={closeMenus}
            className="mt-1 block px-3 py-3 text-[10px] font-black tracking-[0.12em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
          >
            CREATE ACCOUNT
          </Link>
        </>
      )}

      {!loading && isAuthenticated && (
        <>
          <div className="border-b border-[#003B73]/10 px-3 py-3">
            <p className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
              ACCOUNT
            </p>

            <p className="mt-1 truncate text-xs font-bold text-[#003B73]">
              ACCOUNT ACTIVE
            </p>

            {walletReady && address && (
              <p className="mt-1 font-mono text-[9px] text-[#003B73]/45">
                {shortAddress}
              </p>
            )}
          </div>

          {accountNav.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              onClick={(event) => {
                setAccountOpen(false);

                handleProtectedNavigation(
                  event,
                  item.href,
                );
              }}
              className={`block px-3 py-3 text-[10px] font-black tracking-[0.12em] transition ${
                isActive(item.key)
                  ? "bg-[#F5E900] text-[#003B73]"
                  : "text-[#003B73] hover:bg-[#003B73] hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          ))}

          <button
            type="button"
            onClick={logout}
            className="mt-1 flex w-full items-center gap-2 border-t border-[#003B73]/10 px-3 py-3 text-left text-[10px] font-black tracking-[0.12em] text-red-600 transition hover:bg-red-600 hover:text-white"
          >
            <LogOut size={14} />
            LOG OUT
          </button>
        </>
      )}
    </div>
  );

  /*
   * ------------------------------------------------------------
   * RENDER
   * ------------------------------------------------------------
   */

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-[#003B73]/10 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-xl"
          : "bg-white"
      }`}
    >
      <div
        className={`mx-auto flex max-w-[1500px] items-center justify-between px-5 transition-[height] duration-300 md:px-8 ${
          scrolled
            ? "h-[72px]"
            : "h-[88px]"
        }`}
      >
        {/* ============================================================
            BRAND
        ============================================================ */}

        <Link
          href="/"
          aria-label="DNGT home"
          className="flex shrink-0 items-center"
          onClick={closeMenus}
        >
          <Image
            src="/logo-h.png"
            alt="DNGT"
            width={150}
            height={150}
            priority
            className={`h-auto object-contain transition-all duration-300 ${
              scrolled
                ? "w-[85px]"
                : "w-[120px]"
            }`}
          />
        </Link>

        {/* ============================================================
            DESKTOP NAV
        ============================================================ */}

        <nav className="hidden items-center gap-8 lg:flex">
          {publicNav.map((item) => {
            const itemActive = isActive(item.key);

            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={closeMenus}
                className="group relative py-3 text-[9px] font-black tracking-[0.16em] text-[#003B73]"
              >
                {item.label}

                <span
                  className={`absolute bottom-0 left-0 h-[3px] bg-[#F5E900] transition-all duration-300 ease-out ${
                    itemActive
                      ? "w-full"
                      : "w-0 group-hover:w-full"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* ============================================================
            DESKTOP ACTIONS

            ACCOUNT ▾ | WALLET | MERCH
        ============================================================ */}

        <div className="hidden items-center gap-2 lg:flex">

          {/* ACCOUNT */}

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setAccountOpen((value) => !value);
                setMenuOpen(false);
              }}
              aria-label="Account"
              aria-expanded={accountOpen}
              className={`flex h-10 items-center gap-2 border border-[#003B73]/15 px-4 text-[9px] font-black tracking-[0.14em] text-[#003B73] transition ${
                accountOpen
                  ? "bg-[#F5E900]"
                  : "bg-white hover:bg-[#F5E900]"
              }`}
            >
              ACCOUNT

              <ChevronDown
                size={12}
                className={`transition-transform duration-200 ${
                  accountOpen
                    ? "rotate-180"
                    : ""
                }`}
              />
            </button>

            {accountOpen && accountDropdown}
          </div>

          {/* WALLET */}

         <button
            type="button"
            onClick={handleWalletClick}
            aria-label={
                walletReady
                ? "Disconnect wallet"
                : "Connect wallet"
            }
            title={
                walletReady
                ? `Disconnect ${shortAddress ?? "wallet"}`
                : "Connect wallet"
            }
            className={`relative flex h-10 w-10 items-center justify-center border transition ${
                walletReady
                ? "border-[#003B73] bg-[#003B73] text-white hover:bg-[#0057A8]"
                : "border-[#003B73]/15 bg-white text-[#003B73] hover:bg-[#F5E900]"
            }`}
            >
            <Wallet size={18} />

            {walletReady && (
                <span
                className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F5E900]"
                aria-hidden="true"
                />
            )}
            </button>

          {/* MERCH */}

          <Link
            href="/merch"
            aria-label="Merch"
            title="Merch"
            onClick={closeMenus}
            className={`group flex h-10 w-10 items-center justify-center border border-[#003B73]/15 text-[#003B73] transition hover:bg-[#F5E900] ${
              isActive("merch")
                ? "bg-[#F5E900]"
                : "bg-white"
            }`}
          >
            <Shirt
              size={18}
              className="transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-110"
            />
          </Link>
        </div>

        {/* ============================================================
            MOBILE ACTIONS

            WALLET | MERCH | MENU
        ============================================================ */}

        <div className="flex items-center gap-2 lg:hidden">

          {/* WALLET */}

          <button
            type="button"
            onClick={handleWalletClick}
            aria-label={
              walletReady
                ? "Disconnect wallet"
                : "Connect wallet"
            }
            title={
              walletReady
                ? `Disconnect ${shortAddress ?? "wallet"}`
                : "Connect wallet"
            }
            className={`relative flex h-10 w-10 items-center justify-center border transition ${
              walletReady
                ? "border-[#003B73] bg-[#003B73] text-white hover:bg-[#0057A8]"
                : "border-[#003B73]/15 bg-white text-[#003B73] hover:bg-[#F5E900]"
            }`}
          >
            <Wallet size={18} />

            {walletReady && (
              <span
                className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F5E900]"
                aria-hidden="true"
              />
            )}
          </button>

          {/* MERCH */}

          <Link
            href="/merch"
            aria-label="Merch"
            title="Merch"
            onClick={closeMenus}
            className={`flex h-10 w-10 items-center justify-center border border-[#003B73]/15 text-[#003B73] transition hover:bg-[#F5E900] ${
              isActive("merch")
                ? "bg-[#F5E900]"
                : "bg-white"
            }`}
          >
            <Shirt size={18} />
          </Link>

          {/* HAMBURGER */}

          <button
            type="button"
            onClick={() => {
              setMenuOpen((value) => !value);
              setAccountOpen(false);
            }}
            className="flex h-10 w-10 items-center justify-center border border-[#003B73]/15 text-[#003B73] transition hover:bg-[#F5E900]"
            aria-label={
              menuOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <X size={18} />
            ) : (
              <Menu size={18} />
            )}
          </button>
        </div>
      </div>

      {/* ==============================================================
          MOBILE MENU
      ============================================================== */}

      {menuOpen && (
        <div className="max-h-[calc(100dvh-88px)] overflow-y-auto border-t border-[#003B73]/10 bg-white px-5 py-7 lg:hidden">
          <nav className="flex flex-col">

            {/* PUBLIC NAVIGATION */}

            {publicNav.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                onClick={closeMenus}
                className="group flex items-center justify-between border-b border-[#003B73]/10 py-5 text-lg font-black tracking-[-0.03em] text-[#003B73]"
              >
                <span>{item.label}</span>

                <ArrowRight
                  size={17}
                  className={`transition-all duration-200 ${
                    isActive(item.key)
                      ? "text-[#003B73]"
                      : "text-[#003B73]/30 group-hover:translate-x-1"
                  }`}
                />
              </Link>
            ))}

            {/* MERCH */}

            <Link
              href="/merch"
              onClick={closeMenus}
              className="group flex items-center justify-between border-b border-[#003B73]/10 py-5 text-lg font-black tracking-[-0.03em] text-[#003B73]"
            >
              <span>MERCH</span>

              <div className="flex h-9 w-9 items-center justify-center bg-[#F5E900]">
                <Shirt
                  size={17}
                  className="transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-110"
                />
              </div>
            </Link>

            {/* ACCOUNT */}

            <div className="mb-1 mt-7 text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
              ACCOUNT
            </div>

            {!loading && !isAuthenticated && (
              <>
                <Link
                  href={getLoginHref()}
                  onClick={closeMenus}
                  className="group mt-2 flex items-center justify-between border border-[#003B73] px-5 py-5 text-sm font-black text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                >
                  <span>LOGIN</span>

                  <ArrowRight
                    size={17}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href={getSignupHref()}
                  onClick={closeMenus}
                  className="group mt-3 flex items-center justify-between bg-[#003B73] px-5 py-5 text-sm font-black text-white transition hover:bg-[#0057A8]"
                >
                  <span>CREATE ACCOUNT</span>

                  <ArrowRight
                    size={17}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>
              </>
            )}

            {!loading && isAuthenticated && (
              <>
                {accountNav.map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={(event) => {
                      setMenuOpen(false);

                      handleProtectedNavigation(
                        event,
                        item.href,
                      );
                    }}
                    className={`group flex items-center justify-between border-b border-[#003B73]/10 py-5 text-lg font-black tracking-[-0.03em] text-[#003B73] ${
                      isActive(item.key)
                        ? "bg-[#F5E900]"
                        : ""
                    }`}
                  >
                    <span>{item.label}</span>

                    <ArrowRight
                      size={17}
                      className="text-[#003B73]/30 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                ))}

                <button
                  type="button"
                  onClick={logout}
                  className="group mt-5 flex w-full items-center justify-between border border-red-200 px-5 py-5 text-sm font-black text-red-600 transition hover:bg-red-600 hover:text-white"
                >
                  <span className="flex items-center gap-3">
                    <LogOut size={17} />
                    LOG OUT
                  </span>

                  <ArrowRight
                    size={17}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </button>
              </>
            )}

            {/* WALLET STATUS */}

            <div className="mt-7 border-t border-[#003B73]/10 pt-7">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                    WALLET
                  </div>

                  <div className="mt-2 font-mono text-[11px] font-bold text-[#003B73]">
                    {walletReady
                      ? shortAddress
                      : "Not connected"}
                  </div>
                </div>

                <Wallet
                  size={18}
                  className={
                    walletReady
                      ? "text-[#003B73]"
                      : "text-[#003B73]/30"
                  }
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  if (hasWallet) {
                    disconnect();
                  } else {
                    connectWallet();
                  }

                  setMenuOpen(false);
                }}
                className={`mt-4 flex w-full items-center justify-between px-5 py-4 text-sm font-black transition ${
                  walletReady
                    ? "border border-red-200 text-red-600 hover:bg-red-600 hover:text-white"
                    : "bg-[#003B73] text-white hover:bg-[#0057A8]"
                }`}
              >
                <span>
                  {walletReady
                    ? "DISCONNECT WALLET"
                    : "CONNECT WALLET"}
                </span>

                <Wallet size={17} />
              </button>
            </div>

            {/* SOCIALS */}

            <div className="mt-8 border-t border-[#003B73]/10 pt-7">
              <div className="mb-4 text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                FIND US
              </div>

              <div className="grid grid-cols-4 gap-2">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center border border-[#003B73]/15 py-4 text-[9px] font-black tracking-[0.08em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
