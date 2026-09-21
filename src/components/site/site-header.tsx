// src/components/site/site-header.tsx

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import {
  ArrowRight,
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
import { createClient } from "@/lib/supabase/client";

type SiteHeaderProps = {
  /**
   * Controls only the active navigation state.
   * It does NOT change the header design.
   */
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

export default function SiteHeader({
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

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const supabase = createClient();

  /*
   * ------------------------------------------------------------
   * SCROLL STATE
   *
   * Matches the landing-page header:
   *
   * Top:
   * 88px header
   * 120px logo
   *
   * Scrolled:
   * 72px header
   * 85px logo
   * white/95 + backdrop blur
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
   * CLOSE HEADER MENUS
   * ------------------------------------------------------------
   */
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

  /*
   * ------------------------------------------------------------
   * WALLET CONNECTION
   *
   * Uses the existing DNGT wallet connection event.
   * Reown/AppKit is responsible for opening the wallet modal.
   * ------------------------------------------------------------
   */
  const connectWallet = () => {
    setAccountOpen(false);

    window.dispatchEvent(
      new CustomEvent("dngt:connect-wallet"),
    );
  };

  /*
   * ------------------------------------------------------------
   * LOGOUT
   *
   * Clears Supabase session AND disconnects wallet.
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
   *
   * Used to preserve where the user was going when sending
   * them to login/signup.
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
   * LOGIN REDIRECT
   *
   * Example:
   *
   * /tokenomics
   *      ↓
   * /login?next=%2Ftokenomics
   *
   * After successful authentication the existing callback can
   * return the user to the page they originally wanted.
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
   * SIGNUP REDIRECT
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
   *
   * Used whenever a navigation item requires an account.
   *
   * Authenticated:
   *   allow navigation.
   *
   * Not authenticated:
   *   stop navigation and send user to login with `next`.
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
   *
   * The visual design never changes between pages.
   * Only the yellow underline changes.
   * ------------------------------------------------------------
   */
  const isActive = (key: string) => {
    if (!active) {
      return false;
    }

    if (active === key) {
      return true;
    }

    /*
     * `$DNGT` is the public navigation label for the
     * application/purchase page.
     */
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
            src="/dngt-header-logo.png"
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

            SAME DESIGN ON EVERY PAGE.

            Only the active underline changes.
        ============================================================ */}

        <nav className="hidden items-center gap-8 lg:flex">
          {publicNav.map((item) => {
            const itemActive = isActive(item.key);

            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => {
                  setMenuOpen(false);
                  setAccountOpen(false);
                }}
                className="group relative py-3 text-[9px] font-black tracking-[0.16em] text-[#003B73]"
              >
                {item.label}

                {/* ACTIVE / HOVER UNDERLINE */}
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
            RIGHT SIDE
        ============================================================ */}

        <div className="flex items-center gap-2 sm:gap-3">
          {/* ==========================================================
              DESKTOP MERCH
          ========================================================== */}

          <Link
            href="/merch"
            aria-label="Merch"
            title="Merch"
            className={`group hidden h-10 w-10 items-center justify-center text-[#003B73] transition hover:bg-[#F5E900] sm:flex ${
              isActive("merch")
                ? "bg-[#F5E900]"
                : ""
            }`}
          >
            <ShoppingBag
              size={18}
              className="transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-110"
            />
          </Link>

          {/* ==========================================================
              VISITOR — LOGIN
          ========================================================== */}

          {!loading &&
            !isAuthenticated &&
            !hasWallet && (
              <Link
                href={getLoginHref()}
                className="hidden px-3 py-3 text-[9px] font-black tracking-[0.14em] text-[#003B73]/65 transition hover:text-[#003B73] sm:block"
              >
                LOGIN
              </Link>
            )}

          {/* ==========================================================
              VISITOR — CONNECT WALLET
          ========================================================== */}

          {!loading &&
            !isAuthenticated &&
            !hasWallet && (
              <button
                type="button"
                onClick={connectWallet}
                className="hidden h-10 items-center gap-2 bg-[#003B73] px-4 text-[8px] font-black tracking-[0.14em] text-white transition hover:bg-[#0057A8] sm:flex"
              >
                <Wallet size={13} />

                CONNECT WALLET
              </button>
            )}

          {/* ==========================================================
              WALLET-ONLY USER

              Connected wallet but no DNGT account.

              Account dropdown:
              - Create Account
              - Login
              - Disconnect
          ========================================================== */}

          {!loading &&
            !isAuthenticated &&
            hasWallet && (
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() =>
                    setAccountOpen(
                      (value) => !value,
                    )
                  }
                  aria-expanded={accountOpen}
                  className="flex h-10 items-center gap-2 bg-[#003B73] px-4 text-[8px] font-black tracking-[0.10em] text-white transition hover:bg-[#0057A8]"
                >
                  <Wallet size={13} />

                  {shortAddress}

                  <ChevronDown
                    size={12}
                    className={
                      accountOpen
                        ? "rotate-180 transition-transform"
                        : "transition-transform"
                    }
                  />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 top-[calc(100%+8px)] w-64 border border-[#003B73]/10 bg-white p-2 shadow-xl">
                    <div className="border-b border-[#003B73]/10 px-3 py-3">
                      <p className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                        WALLET CONNECTED
                      </p>

                      <p className="mt-1 truncate text-xs font-bold text-[#003B73]">
                        {shortAddress}
                      </p>
                    </div>

                    <Link
                      href={getSignupHref()}
                      className="mt-2 block bg-[#003B73] px-3 py-3 text-[10px] font-black tracking-[0.12em] text-white transition hover:bg-[#0057A8]"
                      onClick={closeMenus}
                    >
                      CREATE ACCOUNT
                    </Link>

                    <Link
                      href={getLoginHref()}
                      className="mt-1 block px-3 py-3 text-[10px] font-black tracking-[0.12em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                      onClick={closeMenus}
                    >
                      LOGIN
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        disconnect();
                        setAccountOpen(false);
                      }}
                      className="mt-1 flex w-full items-center gap-2 border-t border-[#003B73]/10 px-3 py-3 text-left text-[10px] font-black tracking-[0.12em] text-red-600 transition hover:bg-red-600 hover:text-white"
                    >
                      <LogOut size={14} />

                      DISCONNECT
                    </button>
                  </div>
                )}
              </div>
            )}

          {/* ==========================================================
              AUTHENTICATED USER

              Account dropdown:
              - Dashboard
              - Get $DNGT
              - Tokenomics
              - Airdrop
              - Connect Wallet if missing
              - Log out
          ========================================================== */}

          {!loading &&
            isAuthenticated && (
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() =>
                    setAccountOpen(
                      (value) => !value,
                    )
                  }
                  aria-expanded={accountOpen}
                  className="flex h-10 items-center gap-2 border border-[#003B73]/15 px-4 text-[9px] font-black tracking-[0.14em] text-[#003B73] transition hover:bg-[#F5E900]"
                >
                  <LayoutDashboard size={14} />

                  ACCOUNT

                  <ChevronDown
                    size={12}
                    className={
                      accountOpen
                        ? "rotate-180 transition-transform"
                        : "transition-transform"
                    }
                  />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 top-[calc(100%+8px)] w-56 border border-[#003B73]/10 bg-white p-2 shadow-xl">
                    <div className="border-b border-[#003B73]/10 px-3 py-3">
                      <p className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                        ACCOUNT
                      </p>

                      <p className="mt-1 truncate text-xs font-bold text-[#003B73]">
                        {address
                          ? shortAddress
                          : "Wallet not connected"}
                      </p>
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

                    {!hasWallet && (
                      <button
                        type="button"
                        onClick={connectWallet}
                        className="flex w-full items-center gap-2 px-3 py-3 text-left text-[10px] font-black tracking-[0.12em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                      >
                        <Wallet size={14} />

                        CONNECT WALLET
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2 border-t border-[#003B73]/10 px-3 py-3 text-left text-[10px] font-black tracking-[0.12em] text-red-600 transition hover:bg-red-600 hover:text-white"
                    >
                      <LogOut size={14} />

                      LOG OUT
                    </button>
                  </div>
                )}
              </div>
            )}

         {/* ==========================================================
    MOBILE WALLET / ACCOUNT BUTTON
========================================================== */}

{!loading && isAuthenticated && (
  <Link
    href="/dashboard"
    aria-label="Dashboard"
    title="Dashboard"
    className="relative flex h-10 w-10 items-center justify-center border border-[#003B73]/15 bg-white text-[#003B73] transition hover:bg-[#F5E900] lg:hidden"
  >
    <LayoutDashboard size={18} />

    {/* WALLET CONNECTED INDICATOR */}
    {hasWallet && (
      <span
        className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F5E900]"
        aria-label="Wallet connected"
      />
    )}
  </Link>
)}

{!loading && !isAuthenticated && (
  <button
    type="button"
    aria-label={
      hasWallet
        ? `Wallet connected: ${shortAddress}`
        : "Connect wallet"
    }
    title={
      hasWallet
        ? `Wallet connected: ${shortAddress}`
        : "Connect wallet"
    }
    onClick={() => {
      if (hasWallet) {
        setMenuOpen(true);
      } else {
        connectWallet();
      }
    }}
    className={`relative flex h-10 w-10 items-center justify-center border border-[#003B73]/15 transition hover:bg-[#F5E900] lg:hidden ${
      hasWallet
        ? "bg-[#003B73] text-white hover:bg-[#0057A8]"
        : "bg-white text-[#003B73]"
    }`}
  >
    <Wallet
      size={18}
      className="transition-transform duration-200"
    />

    {/* WALLET CONNECTED INDICATOR */}
    {hasWallet && (
      <span
        className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F5E900]"
        aria-hidden="true"
      />
    )}
  </button>
)}

{/* ==========================================================
    MOBILE MENU BUTTON
========================================================== */}

<button
  type="button"
  onClick={() => setMenuOpen((value) => !value)}
  className="flex h-10 w-10 items-center justify-center border border-[#003B73]/15 text-[#003B73] transition hover:bg-[#F5E900] lg:hidden"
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
================================================================ */}

{menuOpen && (
  <div className="max-h-[calc(100dvh-88px)] overflow-y-auto border-t border-[#003B73]/10 bg-white px-5 py-7 lg:hidden">
    <nav className="flex flex-col">

      {/* ========================================================
          PUBLIC NAVIGATION
      ======================================================== */}

      {publicNav.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          onClick={() => {
            setMenuOpen(false);
            setAccountOpen(false);
          }}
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

      {/* ========================================================
          MERCH
      ======================================================== */}

      <Link
        href="/merch"
        onClick={() => {
          setMenuOpen(false);
          setAccountOpen(false);
        }}
        className="group flex items-center justify-between border-b border-[#003B73]/10 py-5 text-lg font-black tracking-[-0.03em] text-[#003B73]"
      >
        <span>MERCH</span>

        <div className="flex h-9 w-9 items-center justify-center bg-[#F5E900]">
          <ShoppingBag
            size={17}
            className="transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-110"
          />
        </div>
      </Link>

      {/* ========================================================
          WALLET STATUS

          IMPORTANT:
          This is based ONLY on hasWallet.
          It appears whether or not the user is logged in.
      ======================================================== */}

      {!loading && hasWallet && (
        <div className="border-b border-[#003B73]/10 py-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                WALLET CONNECTED
              </div>

              <div className="mt-2 flex items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-[#F5E900]"
                  aria-hidden="true"
                />

                <span className="font-mono text-[11px] font-bold text-[#003B73]">
                  {shortAddress}
                </span>
              </div>
            </div>

            <Wallet
              size={17}
              className="shrink-0 text-[#003B73]/40"
            />
          </div>
        </div>
      )}

      {/* ========================================================
          AUTHENTICATED PRODUCT NAVIGATION
      ======================================================== */}

      {!loading && isAuthenticated && (
        <>
          <div className="mb-1 mt-7 text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
            ACCOUNT
          </div>

          {accountNav.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              onClick={(event) => {
                setMenuOpen(false);
                setAccountOpen(false);

                handleProtectedNavigation(
                  event,
                  item.href,
                );
              }}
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
        </>
      )}

      {/* ========================================================
          VISITOR / WALLET-ONLY ACTIONS

          Not logged in:
          - LOGIN always
          - CREATE ACCOUNT only with wallet
          - CONNECT WALLET only without wallet
          - DISCONNECT WALLET only with wallet
      ======================================================== */}

      {!loading && !isAuthenticated && (
        <>
          {/* LOGIN */}

          <Link
            href={getLoginHref()}
            onClick={() => {
              setMenuOpen(false);
              setAccountOpen(false);
            }}
            className="group mt-7 flex items-center justify-between border border-[#003B73] px-5 py-5 text-sm font-black text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
          >
            <span>LOGIN</span>

            <ArrowRight
              size={17}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>

          {/* CREATE ACCOUNT — WALLET ONLY */}

          {hasWallet && (
            <Link
              href={getSignupHref()}
              onClick={() => {
                setMenuOpen(false);
                setAccountOpen(false);
              }}
              className="group mt-3 flex items-center justify-between border border-[#003B73] px-5 py-5 text-sm font-black text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
            >
              <span>CREATE ACCOUNT</span>

              <ArrowRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          )}

          {/* CONNECT WALLET — NO WALLET */}

          {!hasWallet && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setAccountOpen(false);
                connectWallet();
              }}
              className="group mt-3 flex w-full items-center justify-between bg-[#003B73] px-5 py-5 text-sm font-black text-white transition hover:bg-[#0057A8]"
            >
              <span className="flex items-center gap-3">
                <Wallet size={17} />
                CONNECT WALLET
              </span>

              <ArrowRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
          )}

          {/* DISCONNECT WALLET — WALLET ONLY */}

          {hasWallet && (
            <button
              type="button"
              onClick={() => {
                disconnect();
                setMenuOpen(false);
                setAccountOpen(false);
              }}
              className="group mt-3 flex w-full items-center justify-between border border-red-200 px-5 py-5 text-sm font-black text-red-600 transition hover:bg-red-600 hover:text-white"
            >
              <span className="flex items-center gap-3">
                <LogOut size={17} />
                DISCONNECT WALLET
              </span>

              <ArrowRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
          )}
        </>
      )}

      {/* ========================================================
          AUTHENTICATED ACTIONS
      ======================================================== */}

      {!loading && isAuthenticated && (
        <>
          {/* CONNECT WALLET — ACCOUNT WITHOUT WALLET */}

          {!hasWallet && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setAccountOpen(false);
                connectWallet();
              }}
              className="group mt-7 flex w-full items-center justify-between bg-[#003B73] px-5 py-5 text-sm font-black text-white transition hover:bg-[#0057A8]"
            >
              <span className="flex items-center gap-3">
                <Wallet size={17} />
                CONNECT WALLET
              </span>

              <ArrowRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
          )}

          {/* LOG OUT */}

          <button
            type="button"
            onClick={logout}
            className="group mt-3 flex w-full items-center justify-between border border-red-200 px-5 py-5 text-sm font-black text-red-600 transition hover:bg-red-600 hover:text-white"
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

      {/* ========================================================
          SOCIALS — ALWAYS LAST
      ======================================================== */}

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