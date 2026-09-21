"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import CookieConsent from "@/components/cookie-consent";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  Clock3,
  Menu,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";

/*
 * ============================================================
 * DNGT
 * ============================================================
 */

const TOTAL_SUPPLY = 4_100_000_000;

const PRIMARY_SALE = 2_050_000_000; // 50%
const LIQUIDITY = 615_000_000; // 15%
const COMMUNITY = 410_000_000; // 10%
const TREASURY = 615_000_000; // 15%
const TEAM = 410_000_000; // 10%

const PRIMARY_PRICE = 5.25;

const PRIMARY_SALE_VALUE =
  PRIMARY_SALE * PRIMARY_PRICE;

/*
 * ============================================================
 * TICKER
 * ============================================================
 */

const tickerItems = [
  "$DNGT",
  "THE INTERNET GOES PUBLIC",
  "4.1B TOKENS",
  "₦5.25 PRIMARY PRICE",
  "2.05B PRIMARY SALE",
  "LOCKED UNTIL OCTOBER 13",
  "TRADING OPENS OCTOBER 13",
  "NIGERIA",
  "INTERNET-NATIVE",
];

/*
 * ============================================================
 * TOKEN ALLOCATION
 * ============================================================
 */

const tokenAllocation = [
  ["50%", "PRIMARY SALE"],
  ["15%", "LIQUIDITY"],
  ["15%", "TREASURY"],
  ["10%", "COMMUNITY / AIRDROP"],
  ["10%", "TEAM"],
];

/*
 * ============================================================
 * HELPERS
 * ============================================================
 */

function Label({ children }: { children: ReactNode }) {
  return (
    <div className="mb-6 flex items-center gap-3 text-[10px] font-black tracking-[0.25em] text-[#0057A8]">
      <span className="h-[2px] w-8 bg-[#F5E900]" />
      {children}
    </div>
  );
}

function YellowButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className="group inline-flex items-center gap-3 bg-[#F5E900] px-6 py-4 text-[10px] font-black tracking-[0.12em] text-[#003B73] transition duration-200 hover:-translate-y-1 hover:bg-[#fff500]"
    >
      {children}

      <ArrowRight
        size={15}
        className="transition-transform group-hover:translate-x-1"
      />
    </a>
  );
}

function BlueButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className="inline-flex items-center gap-3 border-2 border-[#003B73] px-6 py-4 text-[10px] font-black tracking-[0.12em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
    >
      {children}

      <ArrowDownRight size={15} />
    </a>
  );
}

function Metric({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div
      data-reveal
      className="border-t-2 border-[#003B73] pt-5"
    >
      <div className="text-[clamp(3rem,7vw,7rem)] font-black leading-[0.8] tracking-[-0.08em] text-[#003B73]">
        {value}
      </div>

      <div className="mt-5 text-[9px] font-black tracking-[0.18em] text-black/45">
        {label}
      </div>
    </div>
  );
}

function NumberCard({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      data-reveal
      className="group border-b border-white/20 p-7 transition hover:bg-[#0057A8] md:border-b-0 md:border-r md:p-10 md:last:border-r-0"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-black text-[#F5E900]">
          {number}
        </span>

        <ArrowUpRight
          size={20}
          className="text-white/40 transition group-hover:text-[#F5E900]"
        />
      </div>

      <h3 className="mt-24 text-3xl font-black tracking-[-0.05em] md:text-4xl">
        {title}
      </h3>

      <p className="mt-5 text-sm leading-6 text-white/55">
        {children}
      </p>
    </div>
  );
}

function TerminalBox({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div
      data-reveal
      className="border border-[#003B73]/15 bg-white p-5 transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
        {label}
      </div>

      <div className="mt-3 text-2xl font-black tracking-[-0.04em] text-[#003B73]">
        {value}
      </div>
    </div>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [showTopButton, setShowTopButton] = useState(false);

  const [activeSection, setActiveSection] =
    useState("how");

  const [animatedNumber, setAnimatedNumber] =
    useState(0);

  /*
   * ============================================================
   * COUNTDOWN
   * October 13, 2026 — Trading Opens
   * ============================================================
   */

  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    ended: false,
  });

  useEffect(() => {
    const targetDate = new Date(
      "2026-10-13T23:59:59+01:00"
    ).getTime();

    const updateCountdown = () => {
      const distance = targetDate - Date.now();

      if (distance <= 0) {
        setCountdown({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          ended: true,
        });

        return;
      }

      setCountdown({
        days: Math.floor(
          distance / (1000 * 60 * 60 * 24)
        ),

        hours: Math.floor(
          (distance / (1000 * 60 * 60)) % 24
        ),

        minutes: Math.floor(
          (distance / (1000 * 60)) % 60
        ),

        seconds: Math.floor(
          (distance / 1000) % 60
        ),

        ended: false,
      });
    };

    updateCountdown();

    const timer = window.setInterval(
      updateCountdown,
      1000
    );

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  /*
   * ============================================================
   * SCROLL / NAVIGATION
   * ============================================================
   */

  useEffect(() => {
    const handleScroll = () => {
      setShowTopButton(window.scrollY > 500);
      setScrolled(window.scrollY > 40);
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /*
   * ============================================================
   * SCROLL REVEALS
   * ============================================================
   */

  useEffect(() => {
    const revealItems = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-reveal]"
      )
    );

    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => {
        item.classList.add("is-visible");
      });

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(
              "is-visible"
            );

            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealItems.forEach((item) => {
      observer.observe(item);
    });

    return () => observer.disconnect();
  }, []);

/*
 * ============================================================
 * ACTIVE NAVIGATION
 * ============================================================
 */

useEffect(() => {
  const sectionIds = [
    "what-is-this",
    "how-it-works",
    "dngt",
    "community",
  ];

  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean) as HTMLElement[];

  if (!("IntersectionObserver" in window)) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const visibleSections = entries
        .filter((entry) => entry.isIntersecting)
        .sort(
          (a, b) =>
            a.boundingClientRect.top -
            b.boundingClientRect.top
        );

      if (visibleSections.length > 0) {
        setActiveSection(
          visibleSections[0].target.id
        );
      }
    },
    {
      rootMargin: "-30% 0px -55% 0px",
      threshold: 0,
    }
  );

  sections.forEach((section) => {
    observer.observe(section);
  });

  return () => observer.disconnect();
}, []);

  /*
   * ============================================================
   * ANIMATED 4.1B NUMBER
   * ============================================================
   */

  useEffect(() => {
    const target = 4.1;
    const start = performance.now();
    const duration = 900;

    let frame = 0;

    const animate = (now: number) => {
      const progress = Math.min(
        (now - start) / duration,
        1
      );

      const eased =
        1 - Math.pow(1 - progress, 3);

      setAnimatedNumber(
        Number(
          (target * eased).toFixed(1)
        )
      );

      if (progress < 1) {
        frame =
          requestAnimationFrame(
            animate
          );
      }
    };

    frame =
      requestAnimationFrame(animate);

    return () =>
      cancelAnimationFrame(frame);
  }, []);
  return (
    <main className="min-h-screen overflow-x-hidden bg-white text-[#071A2F]">

        {/* ============================================================
            NAVIGATION
        ============================================================ */}

        <header
        className={`fixed inset-x-0 top-0 z-50 border-b border-[#003B73]/10 transition-all duration-300 ${
            scrolled
            ? "bg-white/95 backdrop-blur-xl"
            : "bg-white"
        }`}
        >
        <div
            className={`mx-auto flex max-w-[1500px] items-center justify-between px-5 transition-[height] duration-300 md:px-8 ${
            scrolled ? "h-[72px]" : "h-[88px]"
            }`}
        >

            {/* ==========================================================
                BRAND
            ========================================================== */}

            <a
            href="/"
            className="flex shrink-0 items-center"
            onClick={() => setMenuOpen(false)}
            >
            <Image
                src="/dngt-header-logo.png"
                alt="DNGT"
                width={150}
                height={150}
                className={`h-auto object-contain transition-all duration-300 ${
                scrolled ? "w-[85px]" : "w-[120px]"
                }`}
            />
            </a>


            {/* ==========================================================
                DESKTOP NAV
            ========================================================== */}

            <nav className="hidden items-center gap-8 lg:flex">

            {[
                ["WHAT IS THIS?", "what-is-this"],
                ["HOW IT WORKS", "how-it-works"],
                ["$DNGT", "dngt"],
                ["COMMUNITY", "community"],
            ].map(([label, id]) => (

                <a
                key={id}
                href={`#${id}`}
                onClick={() => setMenuOpen(false)}
                className="group relative py-3 text-[9px] font-black tracking-[0.16em] text-[#003B73]"
                >
                {label}

                {/* ACTIVE / HOVER UNDERLINE */}

                <span
                    className={`absolute bottom-0 left-0 h-[3px] bg-[#F5E900] transition-all duration-300 ease-out ${
                    activeSection === id
                        ? "w-full"
                        : "w-0 group-hover:w-full"
                    }`}
                />

                </a>

            ))}

            </nav>


            {/* ==========================================================
                RIGHT SIDE
            ========================================================== */}

            <div className="flex items-center gap-2 sm:gap-3">


            {/* ========================================================
                DESKTOP MERCH ICON
                Hidden on mobile.
            ======================================================== */}

            <a
                href="/merch"
                aria-label="Merch"
                title="Merch"
                className="group hidden h-10 w-10 items-center justify-center text-[#003B73] transition hover:bg-[#F5E900] sm:flex"
            >
                <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-[18px] w-[18px] transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-110"
                >
                <path d="M20.5 7.5 16 4l-4 3-4-3-4.5 3.5L5 12l2-1v9h10v-9l2 1 1.5-4.5Z" />
                <path d="M9 4c0 1.7 1.3 3 3 3s3-1.3 3-3" />
                </svg>
            </a>


            {/* ========================================================
                DESKTOP LOGIN
            ======================================================== */}

            <a
                href="/login"
                className="hidden px-3 py-3 text-[9px] font-black tracking-[0.14em] text-[#003B73]/65 transition hover:text-[#003B73] sm:block"
            >
                LOGIN
            </a>


            {/* ========================================================
                DESKTOP CONNECT WALLET
            ======================================================== */}

            <button
                type="button"
                onClick={() => {
                window.dispatchEvent(
                    new CustomEvent("dngt:connect-wallet")
                );
                }}
                className="hidden h-10 items-center gap-2 bg-[#003B73] px-4 text-[8px] font-black tracking-[0.14em] text-white transition hover:bg-[#0057A8] sm:flex"
            >
                <Wallet size={13} />

                CONNECT WALLET
            </button>


            {/* ========================================================
                MOBILE CONNECT WALLET ICON

                THIS IS THE ICON BESIDE THE HAMBURGER.

                Merch is NOT here on mobile.
                Merch remains inside the mobile menu.
            ======================================================== */}

            <button
                type="button"
                onClick={() => {
                window.dispatchEvent(
                    new CustomEvent("dngt:connect-wallet")
                );
                }}
                aria-label="Connect wallet"
                title="Connect wallet"
                className="flex h-10 w-10 items-center justify-center border border-[#003B73]/15 bg-white text-[#003B73] transition hover:bg-[#F5E900] sm:hidden"
            >
                <Wallet
                size={18}
                className="transition-transform duration-200 hover:scale-110"
                />
            </button>


            {/* ========================================================
                MOBILE MENU BUTTON
            ======================================================== */}

            <button
                type="button"
                onClick={() =>
                setMenuOpen((value) => !value)
                }
                className="flex h-10 w-10 items-center justify-center border border-[#003B73]/15 text-[#003B73] lg:hidden"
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


        {/* ============================================================
            MOBILE MENU
        ============================================================ */}

        {menuOpen && (

            <div className="border-t border-[#003B73]/10 bg-white px-5 py-7 lg:hidden">

            <nav className="flex flex-col">


                {/* ========================================================
                    WHAT IS THIS
                ======================================================== */}

                <a
                href="#what-is-this"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between border-b border-[#003B73]/10 py-5 text-lg font-black tracking-[-0.03em] text-[#003B73]"
                >
                <span>WHAT IS THIS?</span>

                <ArrowRight
                    size={17}
                    className="text-[#003B73]/30"
                />
                </a>


                {/* ========================================================
                    HOW IT WORKS
                ======================================================== */}

                <a
                href="#how-it-works"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between border-b border-[#003B73]/10 py-5 text-lg font-black tracking-[-0.03em] text-[#003B73]"
                >
                <span>HOW IT WORKS</span>

                <ArrowRight
                    size={17}
                    className="text-[#003B73]/30"
                />
                </a>


                {/* ========================================================
                    DNGT
                ======================================================== */}

                <a
                href="#dngt"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between border-b border-[#003B73]/10 py-5 text-lg font-black tracking-[-0.03em] text-[#003B73]"
                >
                <span>$DNGT</span>

                <ArrowRight
                    size={17}
                    className="text-[#003B73]/30"
                />
                </a>


                {/* ========================================================
                    COMMUNITY
                ======================================================== */}

                <a
                href="#community"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between border-b border-[#003B73]/10 py-5 text-lg font-black tracking-[-0.03em] text-[#003B73]"
                >
                <span>COMMUNITY</span>

                <ArrowRight
                    size={17}
                    className="text-[#003B73]/30"
                />
                </a>


                {/* ========================================================
                    MERCH

                    Merch remains available inside the mobile menu.
                ======================================================== */}

                <a
                href="/merch"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between border-b border-[#003B73]/10 py-5 text-lg font-black tracking-[-0.03em] text-[#003B73]"
                >
                <span>MERCH</span>

                <div className="flex h-9 w-9 items-center justify-center bg-[#F5E900]">

                    <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-[17px] w-[17px]"
                    >
                    <path d="M20.5 7.5 16 4l-4 3-4-3-4.5 3.5L5 12l2-1v9h10v-9l2 1 1.5-4.5Z" />
                    <path d="M9 4c0 1.7 1.3 3 3 3s3-1.3 3-3" />
                    </svg>

                </div>

                </a>


                {/* ========================================================
                    SOCIALS
                ======================================================== */}

                <div className="mt-7 border-b border-[#003B73]/10 pb-7">

                <div className="mb-4 text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                    FIND US
                </div>

                <div className="grid grid-cols-4 gap-2">

                    <a
                    href="https://x.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center border border-[#003B73]/15 py-4 text-[9px] font-black tracking-[0.08em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                    >
                    X
                    </a>

                    <a
                    href="https://t.me/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center border border-[#003B73]/15 py-4 text-[9px] font-black tracking-[0.08em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                    >
                    TG
                    </a>

                    <a
                    href="https://discord.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center border border-[#003B73]/15 py-4 text-[9px] font-black tracking-[0.08em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                    >
                    DC
                    </a>

                    <a
                    href="https://youtube.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center border border-[#003B73]/15 py-4 text-[9px] font-black tracking-[0.08em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                    >
                    YT
                    </a>

                </div>

                </div>


                {/* ========================================================
                    LOGIN
                ======================================================== */}

                <a
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="mt-6 flex items-center justify-between border border-[#003B73] px-5 py-5 text-sm font-black text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                >
                LOGIN

                <ArrowRight size={17} />
                </a>


                {/* ========================================================
                    CONNECT WALLET
                ======================================================== */}

                <button
                type="button"
                onClick={() => {
                    setMenuOpen(false);

                    window.dispatchEvent(
                    new CustomEvent("dngt:connect-wallet")
                    );
                }}
                className="mt-3 flex w-full items-center justify-between bg-[#003B73] px-5 py-5 text-sm font-black text-white transition hover:bg-[#0057A8]"
                >
                <span className="flex items-center gap-3">

                    <Wallet size={17} />

                    CONNECT WALLET

                </span>

                <ArrowRight size={17} />

                </button>

            </nav>

            </div>

        )}

        </header>

        {/* ============================================================
            HERO
        ============================================================ */}

        <section className="relative overflow-hidden bg-[#003B73] pt-[88px] text-white">

        {/* ==========================================================
            DESKTOP HERO
        ========================================================== */}

        <div className="relative hidden min-h-[calc(100vh-88px)] lg:block">

            <Image
            src="/dngt-hero-desktop.png"
            alt="DNGT — The Meme IPO"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
            />

            <div className="absolute inset-0 bg-[#003B73]/[0.04]" />

            <div className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] max-w-[1500px] flex-col justify-center px-8 py-20">

            <div className="max-w-[720px]">

                {/* EYEBROW */}

                <div className="mb-7 flex items-center gap-3 text-[9px] font-black tracking-[0.28em] text-[#F5E900]">

                <span className="h-2 w-2 bg-[#F5E900]" />

                NOT AFFILIATED WITH DANGOTE INDUSTRIES.

                <span className="text-white/70">
                    just vibes.
                </span>

                </div>

                {/* HEADLINE */}

                <h1 className="text-[clamp(4.5rem,8vw,9rem)] font-black uppercase leading-[0.76] tracking-[-0.09em]">

                DANGOTE
                <br />

                IS GOING
                <br />

                <span className="text-[#F5E900]">
                    PUBLIC.
                </span>

                </h1>

                <h2
                data-reveal
                className="mt-6 text-[clamp(2.5rem,4.5vw,5rem)] font-black uppercase leading-[0.8] tracking-[-0.08em] text-white"
                >

                WE&apos;RE
                <br />

                <span className="text-[#F5E900]">
                    GOING MEME.
                </span>

                </h2>

                {/* KEY FACTS */}

                <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-[9px] font-black uppercase tracking-[0.18em] text-[#F5E900]">

                <span>
                    4.1B TOKENS
                </span>

                <span className="text-white/40">
                    |
                </span>

                <span>
                    ₦5.25 EACH
                </span>

                <span className="text-white/40">
                    |
                </span>

                <span>
                    TRADING OCT 13
                </span>

                </div>

                {/* STATUS */}

                <div className="mt-7 flex flex-wrap items-center gap-3 text-[9px] font-black uppercase tracking-[0.18em] text-white">

                <span className="h-2 w-2 animate-pulse bg-[#F5E900]" />

                $DNGT AVAILABLE NOW

                <span className="text-white/40">
                    /
                </span>

                HURRY BEFORE YOU HEAR SOLD!

                </div>



                {/* BUTTONS */}

                <div className="mt-7 flex flex-wrap gap-3">

                <YellowButton href="/application">
                    GET $DNGT
                </YellowButton>

                <a
                    href="#what-is-this"
                    className="inline-flex items-center gap-3 border border-white/40 px-6 py-4 text-[10px] font-black tracking-[0.12em] text-white transition hover:bg-white hover:text-[#003B73]"
                >
                    EXPLORE

                    <ArrowDownRight
                    size={15}
                    />

                </a>

                </div>

            </div>

            {/* ========================================================
                DESKTOP METRICS
            ======================================================== */}

            <div className="absolute bottom-0 right-8 z-20 grid grid-cols-2 border-l border-t border-white/20 bg-[#003B73]/20 backdrop-blur-sm">

                <div className="border-r border-white/20 px-8 py-6">

                <div className="text-[8px] font-black tracking-[0.2em] text-white/50">
                    PRIMARY PRICE
                </div>

                <div className="mt-2 text-3xl font-black text-[#F5E900]">
                    ₦5.25
                </div>

                </div>

                <div className="px-8 py-6">

                <div className="text-[8px] font-black tracking-[0.2em] text-white/50">
                    TOTAL SUPPLY
                </div>

                <div className="mt-2 text-3xl font-black">
                    4.1B
                </div>

                </div>

            </div>

            </div>

        </div>


        {/* ==========================================================
            MOBILE HERO
        ========================================================== */}

        <div className="border-b border-[#003B73]/10 bg-[#003B73] px-5 py-3 lg:hidden">

            <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.16em] text-[#F5E900]">

            <span className="h-1.5 w-1.5 shrink-0 bg-[#F5E900]" />

            <span>

                NOT AFFILIATED WITH DANGOTE INDUSTRIES.{" "}

                <span className="normal-case tracking-[0.1em] text-white/70">
                just vibes.
                </span>

            </span>

            </div>

        </div>


        <div className="relative min-h-[calc(100svh-88px)] lg:hidden">

            <Image
            src="/dngt-hero-mobile.png"
            alt="DNGT — The Meme IPO"
            fill
            priority
            sizes="100vw"
            className="object-cover object-top"
            />

            <div className="absolute inset-0 bg-[#003B73]/[0.03]" />

            <div className="relative z-10 flex min-h-[calc(100svh-88px)] flex-col justify-end px-5 pb-8 pt-16">

            <div className="max-w-[420px]">

                {/* HEADLINE */}

                <h1 className="text-[clamp(3.8rem,17vw,6rem)] font-black uppercase leading-[0.75] tracking-[-0.09em]">

                DANGOTE
                <br />

                IS GOING
                <br />

                <span className="text-[#F5E900]">
                    PUBLIC.
                </span>

                </h1>

                <h2
                data-reveal
                className="mt-5 text-[clamp(2.3rem,10vw,4rem)] font-black uppercase leading-[0.78] tracking-[-0.08em] text-white"
                >

                WE&apos;RE
                <br />

                <span className="text-[#F5E900]">
                    GOING MEME.
                </span>

                </h2>

                {/* KEY FACTS */}

                <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[8px] font-black uppercase tracking-[0.18em] text-[#F5E900]">

                <span>
                    4.1B TOKENS
                </span>

                <span className="text-white/40">
                    |
                </span>

                <span>
                    ₦5.25 EACH
                </span>

                <span className="text-white/40">
                    |
                </span>

                <span>
                    OCT 13
                </span>

                </p>

                {/* STATUS */}

                <div className="mt-5 flex flex-wrap items-center gap-2 text-[8px] font-black uppercase tracking-[0.16em] text-white">

                <span className="h-1.5 w-1.5 animate-pulse bg-[#F5E900]" />

                $DNGT AVAILABLE NOW

                <span className="text-white/40">
                    /
                </span>

                LOCKED UNTIL OCT 13

                </div>

                {/* SIMPLE EXPLANATION */}

                <p className="mt-4 max-w-[390px] text-[12px] font-medium leading-5 text-white/55">

                Buy at ₦5.25. Get your tokens immediately.
                Trading opens October 13.

                </p>

                {/* BUTTONS */}

                <div className="mt-6 flex flex-wrap gap-2">

                <YellowButton href="/application">
                    GET $DNGT
                </YellowButton>

                <a
                    href="#how-it-works"
                    className="inline-flex items-center gap-2 border border-white/40 px-5 py-4 text-[9px] font-black tracking-[0.1em] text-white transition hover:bg-white hover:text-[#003B73]"
                >

                    EXPLORE

                    <ArrowDownRight
                    size={14}
                    />

                </a>

                </div>

                {/* MOBILE METRICS */}

                <div className="mt-7 grid grid-cols-2 border-t border-white/20">

                <div className="border-r border-white/20 py-4 pr-5">

                    <div className="text-[7px] font-black tracking-[0.18em] text-white/40">
                    PRIMARY PRICE
                    </div>

                    <div className="mt-1 text-2xl font-black text-[#F5E900]">
                    ₦5.25
                    </div>

                </div>

                <div className="py-4 pl-5">

                    <div className="text-[7px] font-black tracking-[0.18em] text-white/40">
                    TOTAL SUPPLY
                    </div>

                    <div className="mt-1 text-2xl font-black">
                    4.1B
                    </div>

                </div>

                </div>

            </div>

            </div>

        </div>

        </section>

        {/* ============================================================
            TICKER
        ============================================================ */}

        <div className="overflow-hidden bg-[#F5E900] text-[#003B73]">

        <div
            className="flex w-max"
            style={{
            animation: "dngt-marquee 24s linear infinite",
            }}
        >
            {[...tickerItems, ...tickerItems].map((item, index) => (
            <div
                key={`${item}-${index}`}
                className="flex shrink-0 items-center gap-2 border-r border-[#003B73]/15 px-4 py-3 sm:gap-3 sm:px-5 sm:py-3.5 md:gap-5 md:px-7 md:py-4"
            >
                <Sparkles
                size={10}
                className="shrink-0 sm:h-3 sm:w-3"
                />

                <span className="whitespace-nowrap text-[7px] font-black tracking-[0.14em] sm:text-[8px] sm:tracking-[0.17em] md:text-[9px] md:tracking-[0.2em]">
                {item}
                </span>
            </div>
            ))}
        </div>

        </div>


        {/* ============================================================
            OCTOBER 13 COUNTDOWN
        ============================================================ */}

        <section className="bg-[#F5E900] text-[#003B73]">

        <div className="mx-auto max-w-[1500px] px-5 py-8 sm:py-10 md:px-8 md:py-12">

            <div className="grid gap-7 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-8">

            {/* ========================================================
                LEFT
            ======================================================== */}

            <div>

                <div className="flex items-center gap-2.5 text-[8px] font-black tracking-[0.18em] sm:gap-3 sm:text-[9px] sm:tracking-[0.2em]">
                <Clock3 size={14} />

                TRADING OPENS
                </div>

                <h2 className="mt-2.5 text-3xl font-black uppercase leading-[0.9] tracking-[-0.05em] sm:mt-3 sm:text-4xl md:text-5xl">

                OCTOBER
                <br className="sm:hidden" />
                {" "}
                13.

                </h2>

                <p className="mt-3 max-w-md text-[11px] font-bold leading-5 text-[#003B73]/55 sm:text-xs sm:leading-6">

                $DNGT tokens are issued when you buy.
                They remain locked until October 13, when
                transferability and trading open.

                </p>

            </div>


            {/* ========================================================
                COUNTDOWN
            ======================================================== */}

            <div className="border-2 border-[#003B73] bg-white p-4 sm:p-5 md:p-7">

                <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">

                <span className="text-[7px] font-black tracking-[0.16em] text-[#003B73]/45 sm:text-[8px] sm:tracking-[0.2em]">
                    TRADING OPENS IN
                </span>

                <span className="whitespace-nowrap text-[7px] font-black tracking-[0.12em] text-[#003B73]/40 sm:text-[8px] sm:tracking-[0.16em]">
                    13 OCT 2026
                </span>

                </div>

                <div className="grid grid-cols-4">

                {[
                    ["DAYS", countdown.days],
                    ["HOURS", countdown.hours],
                    ["MINUTES", countdown.minutes],
                    ["SECONDS", countdown.seconds],
                ].map(([label, value]) => (

                    <div
                    key={String(label)}
                    className="border-l border-[#003B73]/10 pl-2.5 first:border-l-0 first:pl-0 sm:pl-4 md:pl-5"
                    >

                    <div className="text-[clamp(1.65rem,9vw,4rem)] font-black leading-none tracking-[-0.08em] sm:text-[clamp(2rem,6vw,4rem)]">
                        {String(value).padStart(2, "0")}
                    </div>

                    <div className="mt-1.5 text-[6px] font-black tracking-[0.12em] text-[#003B73]/40 sm:mt-2 sm:text-[7px] sm:tracking-[0.16em]">
                        {label}
                    </div>

                    </div>

                ))}

                </div>

                <div className="mt-5 h-1 overflow-hidden bg-[#003B73]/10 sm:mt-6">

                <div className="h-full w-full origin-left bg-[#003B73]" />

                </div>

            </div>

            </div>

        </div>

        </section>


{/* ============================================================
    WHAT IS THIS?
============================================================ */}

<section
  id="what-is-this"
  className="bg-white text-[#003B73]"
>
  <div className="mx-auto max-w-[1500px] px-5 py-20 sm:py-24 md:px-8 lg:py-32">

    {/* ==========================================================
        SECTION LABEL
    ========================================================== */}

    <Label>01 / WHAT IS THIS?</Label>


    {/* ==========================================================
        MAIN CONTENT
    ========================================================== */}

    <div className="mt-8 grid gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:items-center lg:gap-14">


      {/* ========================================================
          LEFT — EXPLANATION
      ======================================================== */}

      <div>

        <h2
          data-reveal
          className="text-[clamp(3.5rem,8vw,7rem)] font-black uppercase leading-[0.8] tracking-[-0.08em]"
        >
          THE
          <br />
          INTERNET
          <br />
          <span className="text-[#0057A8]">
            GOES PUBLIC.
          </span>
        </h2>


        {/* ======================================================
            EXPLANATION
        ====================================================== */}

        <div
          data-reveal
          className="mt-7 max-w-xl sm:mt-8"
        >

          <p className="text-xl font-black leading-[1.05] tracking-[-0.03em] sm:text-2xl">
            The IPO is real.
            <br />
            The internet reaction is real.
            <br />
            So we made a token out of it.
          </p>

          <p className="mt-5 text-sm font-medium leading-6 text-black/50 sm:text-base sm:leading-7">
            $DNGT is an independent meme token inspired by
            the energy, conversation and culture surrounding
            the Dangote Refinery IPO.
          </p>

        </div>


        {/* ======================================================
            IDEA BOX
        ====================================================== */}

        <div
          data-reveal
          className="mt-7 border-l-4 border-[#F5E900] bg-[#F4F4F0] p-5 sm:mt-8 sm:p-7"
        >

          <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
            THE IDEA
          </div>

          <p className="mt-3 text-sm font-black uppercase leading-6 tracking-[-0.02em] sm:text-base">
            TAKE THE MOMENT.
            <br />
            TURN IT INTO INTERNET CULTURE.
            <br />
            LET PEOPLE PARTICIPATE.
          </p>

        </div>


        {/* ======================================================
            DISCLAIMER
        ====================================================== */}

        <div
          data-reveal
          className="mt-6 flex items-start gap-3 text-[8px] font-black uppercase leading-5 tracking-[0.12em] text-[#003B73]/35 sm:mt-7"
        >

          <span className="mt-[5px] h-2 w-2 shrink-0 bg-[#F5E900]" />

          <span>
            INDEPENDENT PROJECT.
            <br />
            NOT ISSUED BY DANGOTE.
          </span>

        </div>


        {/* ======================================================
            CTA
        ====================================================== */}

        <div
          data-reveal
          className="mt-7 sm:mt-8"
        >
          <a
            href="#how-it-works"
            className="group inline-flex items-center gap-3 border-2 border-[#003B73] px-5 py-3.5 text-[9px] font-black tracking-[0.14em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white sm:px-6 sm:py-4"
          >
            HOW IT WORKS

            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
            />
          </a>
        </div>

      </div>


      {/* ========================================================
          RIGHT — SCATTERED SOCIAL COLLAGE
      ======================================================== */}

      <div
        data-reveal
        className="relative min-h-[540px] overflow-hidden sm:min-h-[650px] md:min-h-[760px] lg:min-h-[820px]"
      >

        {/* ======================================================
            LITTLE DOODLES
        ====================================================== */}

        <div
          className="absolute left-[4%] top-[12%] z-30 rotate-[-12deg] text-3xl font-black text-[#003B73] sm:text-4xl md:text-5xl"
          aria-hidden="true"
        >
          ↗
        </div>

        <div
          className="absolute right-[6%] top-[6%] z-30 rotate-[8deg] text-3xl font-black text-[#0057A8] sm:text-4xl md:text-5xl"
          aria-hidden="true"
        >
          ✦
        </div>

        <div
          className="absolute bottom-[10%] left-[5%] z-40 rotate-[-8deg] bg-[#003B73] px-3 py-2.5 text-[7px] font-black tracking-[0.15em] text-[#F5E900] shadow-lg sm:px-4 sm:py-3 sm:text-[8px] md:text-[9px]"
        >
          THE INTERNET
          <br />
          HAS OPINIONS.
        </div>


        {/* ======================================================
            TWEET 02 — BACK / TOP RIGHT
        ====================================================== */}

        <div
          className="
            absolute
            right-[-4%]
            top-[3%]
            z-10
            w-[48%]
            rotate-[9deg]
            shadow-[0_25px_60px_rgba(0,0,0,0.18)]
            transition-all
            duration-500
            hover:z-50
            hover:rotate-[5deg]
            hover:scale-[1.04]
          "
        >

          <div className="overflow-hidden border-2 border-[#003B73]/10 bg-white p-1">

            <Image
              src="/tweet-call.png"
              alt="DNGT community post"
              width={1000}
              height={1250}
              className="h-auto w-full"
            />

          </div>

        </div>


        {/* ======================================================
            TWEET 01 — HERO / CENTER
        ====================================================== */}

        <div
          className="
            absolute
            left-[7%]
            top-[9%]
            z-30
            w-[59%]
            rotate-[-6deg]
            shadow-[0_30px_70px_rgba(0,0,0,0.25)]
            transition-all
            duration-500
            hover:z-50
            hover:rotate-[-2deg]
            hover:scale-[1.04]
          "
        >

          <div className="overflow-hidden border-2 border-[#003B73]/15 bg-white p-1">

            <Image
              src="/tweet-business-partner.png"
              alt="DNGT community post"
              width={1000}
              height={1250}
              className="h-auto w-full"
            />

          </div>

        </div>


        {/* ======================================================
            TWEET 03 — BOTTOM LEFT
        ====================================================== */}

        <div
          className="
            absolute
            bottom-[4%]
            left-[1%]
            z-40
            w-[50%]
            rotate-[5deg]
            shadow-[0_30px_70px_rgba(0,0,0,0.22)]
            transition-all
            duration-500
            hover:z-50
            hover:rotate-[1deg]
            hover:scale-[1.04]
          "
        >

          <div className="overflow-hidden border-2 border-[#003B73]/15 bg-white p-1">

            <Image
              src="/tweet-wrong-generation.png"
              alt="DNGT community post"
              width={1000}
              height={1250}
              className="h-auto w-full"
            />

          </div>

        </div>


        {/* ======================================================
            TWEET 04 — BOTTOM RIGHT
        ====================================================== */}

        <div
          className="
            absolute
            bottom-[1%]
            right-[-1%]
            z-30
            w-[51%]
            rotate-[-7deg]
            shadow-[0_30px_70px_rgba(0,0,0,0.25)]
            transition-all
            duration-500
            hover:z-50
            hover:rotate-[-3deg]
            hover:scale-[1.04]
          "
        >

          <div className="overflow-hidden border-2 border-[#003B73]/15 bg-white p-1">

            <Image
              src="/tweet-salt.png"
              alt="DNGT community post"
              width={1000}
              height={1250}
              className="h-auto w-full"
            />

          </div>

        </div>

      </div>

    </div>


    {/* ==========================================================
        BOTTOM STATEMENT
    ========================================================== */}

    <div
      data-reveal
      className="mt-14 border-t-2 border-[#003B73] pt-7 sm:mt-16 sm:pt-8"
    >

      <div className="grid gap-7 md:grid-cols-[1fr_auto] md:items-end md:gap-8">

        <div>

          <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
            IN ONE SENTENCE
          </div>

          <p className="mt-3 max-w-5xl text-2xl font-black uppercase leading-[0.95] tracking-[-0.05em] sm:text-3xl md:text-4xl">
            $DNGT IS THE INTERNET&apos;S MEME
            <br className="hidden md:block" />
            VERSION OF THE IPO MOMENT.
          </p>

        </div>


        <div className="text-[8px] font-black leading-5 tracking-[0.12em] text-[#003B73]/30 md:text-right">
          INDEPENDENT PROJECT
          <br />
          NOT DANGOTE
          <br />
          JUST INTERNET CULTURE
        </div>

      </div>

    </div>

  </div>
</section>


{/* ============================================================
    HOW IT WORKS
============================================================ */}

<section
  id="how-it-works"
  className="bg-[#0057A8] text-white"
>
  <div className="mx-auto max-w-[1500px] px-5 py-20 md:px-8 md:py-28 lg:py-32">

    {/* ==========================================================
        HEADER
    ========================================================== */}

    <div className="max-w-3xl">

      <Label>
        <span className="text-[#F5E900]">
          02 / HOW IT WORKS
        </span>
      </Label>

      <h2
        data-reveal
        className="mt-6 text-[clamp(3.8rem,8vw,8rem)] font-black uppercase leading-[0.78] tracking-[-0.09em]"
      >
        BUY.
        <br />
        GET.
        <br />
        <span className="text-[#F5E900]">
          WAIT.
        </span>
      </h2>

      <p
        data-reveal
        className="mt-7 max-w-xl text-base font-medium leading-7 text-white/60 md:text-lg"
      >
        Simple.
        <br />
        Buy $DNGT. Get your tokens. Wait until October 13.
      </p>

    </div>


    {/* ==========================================================
        THREE STEPS
    ========================================================== */}

    <div
      data-reveal
      className="mt-12 grid gap-px border border-white/20 bg-white/20 md:mt-16 md:grid-cols-3"
    >

      {/* ========================================================
          STEP 01
      ======================================================== */}

      <div className="bg-[#003B73] p-7 md:p-10">

        <div className="flex items-center justify-between">

          <span className="text-[9px] font-black tracking-[0.2em] text-[#F5E900]">
            01
          </span>

          <ArrowRight
            size={18}
            className="text-white/25"
          />

        </div>

        <div className="mt-14 md:mt-20">

          <div className="text-[8px] font-black tracking-[0.2em] text-white/30">
            BUY
          </div>

          <h3 className="mt-3 text-4xl font-black uppercase tracking-[-0.06em]">
            BUY
          </h3>

          <p className="mt-4 max-w-sm text-sm leading-6 text-white/55">
            Buy $DNGT at the fixed primary price of
            ₦5.25 per token.
          </p>

        </div>

        <div className="mt-10 border-t border-white/10 pt-5">

          <div className="text-[7px] font-black tracking-[0.18em] text-white/30">
            PRIMARY PRICE
          </div>

          <div className="mt-2 text-3xl font-black text-[#F5E900]">
            ₦5.25
          </div>

        </div>

      </div>


      {/* ========================================================
          STEP 02
      ======================================================== */}

      <div className="bg-white p-7 text-[#003B73] md:p-10">

        <div className="flex items-center justify-between">

          <span className="text-[9px] font-black tracking-[0.2em] text-[#0057A8]">
            02
          </span>

          <ArrowRight
            size={18}
            className="text-[#003B73]/25"
          />

        </div>

        <div className="mt-14 md:mt-20">

          <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/30">
            GET
          </div>

          <h3 className="mt-3 text-4xl font-black uppercase tracking-[-0.06em]">
            GET
          </h3>

          <p className="mt-4 max-w-sm text-sm leading-6 text-black/50">
            Your $DNGT is issued to your wallet
            immediately after purchase.
          </p>

        </div>

        <div className="mt-10 border-t border-[#003B73]/10 pt-5">

          <div className="text-[7px] font-black tracking-[0.18em] text-[#003B73]/30">
            TOKEN SUPPLY
          </div>

          <div className="mt-2 text-3xl font-black">
            4.1B
          </div>

        </div>

      </div>


      {/* ========================================================
          STEP 03
      ======================================================== */}

      <div className="bg-[#F5E900] p-7 text-[#003B73] md:p-10">

        <div className="flex items-center justify-between">

          <span className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/45">
            03
          </span>

          <Clock3
            size={18}
            className="text-[#003B73]/40"
          />

        </div>

        <div className="mt-14 md:mt-20">

          <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
            WAIT
          </div>

          <h3 className="mt-3 text-4xl font-black uppercase tracking-[-0.06em]">
            WAIT
          </h3>

          <p className="mt-4 max-w-sm text-sm leading-6 text-[#003B73]/60">
            Your tokens remain locked until October 13.
            Then transferability and trading open.
          </p>

        </div>

        <div className="mt-10 border-t border-[#003B73]/15 pt-5">

          <div className="text-[7px] font-black tracking-[0.18em] text-[#003B73]/40">
            TRADING OPENS
          </div>

          <div className="mt-2 text-3xl font-black">
            OCT 13
          </div>

        </div>

      </div>

    </div>


    {/* ==========================================================
        THE WHOLE THING
    ========================================================== */}

    <div
      data-reveal
      className="mt-8 border border-white/20 bg-[#003B73] p-6 md:mt-10 md:p-10"
    >

      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

        <div>

          <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
            THAT&apos;S IT.
          </div>

          <div className="mt-4 text-xl font-black uppercase leading-tight tracking-[-0.04em] sm:text-2xl md:text-4xl">

            <span>PAY.</span>

            <span className="mx-2 text-white/20 md:mx-3">
              →
            </span>

            <span>GET $DNGT.</span>

            <span className="mx-2 text-white/20 md:mx-3">
              →
            </span>

            <span className="text-[#F5E900]">
              WAIT.
            </span>

          </div>

          <div className="mt-3 text-[8px] font-black tracking-[0.16em] text-white/30">
            TRADING OPENS OCTOBER 13
          </div>

        </div>


        {/* CTA */}

        <a
          href="/application"
          className="group inline-flex shrink-0 items-center justify-center gap-3 bg-[#F5E900] px-6 py-4 text-[9px] font-black tracking-[0.14em] text-[#003B73] transition hover:-translate-y-1 hover:bg-[#fff500]"
        >
          GET $DNGT

          <ArrowRight
            size={14}
            className="transition-transform group-hover:translate-x-1"
          />
        </a>

      </div>

    </div>

  </div>
</section>


{/* ============================================================
    $DNGT
============================================================ */}

<section
  id="dngt"
  className="bg-[#003B73] text-white"
>
  <div className="mx-auto max-w-[1500px] px-5 py-20 sm:py-24 md:px-8 lg:py-32">

    {/* ==========================================================
        HEADER
    ========================================================== */}

    <Label>
      <span className="text-[#F5E900]">
        03 / $DNGT
      </span>
    </Label>

    <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:items-start lg:gap-14">


      {/* ========================================================
          LEFT
      ======================================================== */}

      <div>

        <h2
          data-reveal
          className="text-[clamp(3.8rem,8vw,8rem)] font-black uppercase leading-[0.78] tracking-[-0.09em]"
        >
          ONE
          <br />
          TOKEN.
          <br />
          <span className="text-[#F5E900]">
            4.1B.
          </span>
        </h2>

        <p
          data-reveal
          className="mt-7 max-w-md text-sm font-medium leading-6 text-white/55 sm:text-base sm:leading-7"
        >
          $DNGT is the meme token behind the
          DNGT Meme IPO. The total supply is fixed
          at 4.1 billion tokens.
        </p>


        {/* FIXED SUPPLY */}

        <div
          data-reveal
          className="mt-7 border-l-2 border-[#F5E900] pl-5 sm:mt-8"
        >

          <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
            TOTAL SUPPLY
          </div>

          <div className="mt-2 text-2xl font-black sm:text-3xl">
            4,100,000,000
          </div>

          <div className="mt-1 text-[8px] font-black tracking-[0.14em] text-white/30">
            $DNGT
          </div>

        </div>

      </div>


      {/* ========================================================
          RIGHT — TOKEN DETAILS
      ======================================================== */}

      <div
        data-reveal
        className="bg-white p-5 text-[#003B73] sm:p-7 md:p-10"
      >

        {/* ======================================================
            HEADER
        ====================================================== */}

        <div className="flex items-start justify-between gap-4 border-b border-[#003B73]/10 pb-5 sm:pb-6">

          <div>

            <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
              TOKEN DETAILS
            </div>

            <div className="mt-2 text-3xl font-black tracking-[-0.05em]">
              $DNGT
            </div>

          </div>

          <div className="shrink-0 border border-[#003B73]/10 px-2.5 py-2 text-[7px] font-black tracking-[0.14em] sm:px-3 sm:text-[8px]">
            FIXED SUPPLY
          </div>

        </div>


        {/* ======================================================
            KEY NUMBERS
        ====================================================== */}

        <div className="mt-6 grid gap-px border border-[#003B73]/10 bg-[#003B73]/10 sm:mt-8 sm:grid-cols-2">

          <div className="bg-white p-5">

            <div className="text-[7px] font-black tracking-[0.18em] text-[#003B73]/35">
              PRIMARY PRICE
            </div>

            <div className="mt-2 text-3xl font-black">
              ₦5.25
            </div>

          </div>


          <div className="bg-white p-5">

            <div className="text-[7px] font-black tracking-[0.18em] text-[#003B73]/35">
              PRIMARY SALE
            </div>

            <div className="mt-2 text-3xl font-black">
              2.05B
            </div>

          </div>

        </div>


        {/* ======================================================
            ALLOCATION
        ====================================================== */}

        <div className="mt-8 sm:mt-10">

          <div className="flex items-end justify-between gap-4 border-b border-[#003B73]/10 pb-5">

            <div>

              <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                TOKEN ALLOCATION
              </div>

              <div className="mt-2 text-xl font-black tracking-[-0.04em] sm:text-2xl">
                100% OF SUPPLY
              </div>

            </div>

            <div className="shrink-0 text-[7px] font-black tracking-[0.15em] text-[#003B73]/30 sm:text-[8px]">
              4.1B TOTAL
            </div>

          </div>


          <div className="mt-6 space-y-5 sm:mt-7 sm:space-y-6">

            {tokenAllocation.map(
              ([percentage, label], index) => (

                <div
                  key={label}
                  data-reveal
                >

                  <div className="flex items-end justify-between gap-4">

                    <div className="flex min-w-0 items-center gap-3 sm:gap-4">

                      <span className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/25">
                        0{index + 1}
                      </span>

                      <span className="text-[11px] font-black tracking-[-0.02em] sm:text-sm">
                        {label}
                      </span>

                    </div>

                    <span className="shrink-0 text-xl font-black tracking-[-0.06em] sm:text-2xl">
                      {percentage}
                    </span>

                  </div>


                  <div className="mt-2.5 h-2.5 overflow-hidden bg-[#003B73]/10 sm:mt-3 sm:h-3">

                    <div
                      className="h-full origin-left bg-[#003B73]"
                      style={{
                        width: percentage,
                      }}
                    />

                  </div>

                </div>

              )
            )}

          </div>

        </div>


        {/* ======================================================
            PRIMARY SALE
        ====================================================== */}

        <div className="mt-8 border-t border-[#003B73]/10 pt-5 sm:mt-10 sm:pt-6">

          <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
            PRIMARY SALE
          </div>

          <p className="mt-3 text-sm font-medium leading-6 text-black/45">
            2.05B $DNGT is available through the
            primary sale at ₦5.25 per token.
          </p>

        </div>

      </div>

    </div>


    {/* ==========================================================
        CTA / ACCOUNT-GATED TOKENOMICS
    ========================================================== */}

    <div
      data-reveal
      className="mt-8 border border-white/20 bg-[#0057A8] p-6 sm:mt-10 sm:p-7 md:p-10"
    >

      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

        <div>

          <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
            FIXED SUPPLY
          </div>

          <p className="mt-3 max-w-2xl text-xl font-black uppercase leading-tight tracking-[-0.05em] sm:text-2xl md:text-3xl">
            4.1B IS THE LIMIT.
            <br />
            <span className="text-[#F5E900]">
              NO MORE TOKENS.
            </span>
          </p>

        </div>


        <a
          href="/tokenomics"
          className="group inline-flex shrink-0 items-center justify-center gap-3 border-2 border-[#F5E900] px-5 py-4 text-[9px] font-black tracking-[0.14em] text-[#F5E900] transition hover:bg-[#F5E900] hover:text-[#003B73]"
        >
          VIEW FULL TOKENOMICS

          <ArrowRight
            size={14}
            className="transition-transform group-hover:translate-x-1"
          />
        </a>

      </div>

    </div>

  </div>
</section>


{/* ============================================================
    COMMUNITY / AIRDROP / MERCH
============================================================ */}

<section
  id="community"
  className="bg-[#F5E900] text-[#003B73]"
>
  <div className="mx-auto max-w-[1500px] px-5 py-20 sm:py-24 md:px-8 lg:py-32">

    {/* ==========================================================
        HEADER
    ========================================================== */}

    <Label>04 / COMMUNITY</Label>

    <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">

      <div>

        <h2
          data-reveal
          className="text-[clamp(3.8rem,8vw,8rem)] font-black uppercase leading-[0.78] tracking-[-0.09em]"
        >
          COME
          <br />
          FOR THE
          <br />
          <span className="text-[#0057A8]">
            MEMES.
          </span>
        </h2>

      </div>

      <div
        data-reveal
        className="max-w-md lg:pb-2"
      >

        <p className="text-xl font-black leading-tight tracking-[-0.03em] sm:text-2xl">
          Stay for the community.
        </p>

        <p className="mt-4 text-sm font-medium leading-6 text-[#003B73]/55 sm:text-base sm:leading-7">
          Join the people building the culture around
          $DNGT. Participate in the airdrop. Get the merch.
        </p>

      </div>

    </div>


    {/* ==========================================================
        THREE WAYS TO PARTICIPATE
    ========================================================== */}

    <div
      data-reveal
      className="mt-12 grid gap-px border border-[#003B73]/20 bg-[#003B73]/20 md:grid-cols-3"
    >

      {/* ========================================================
          COMMUNITY
      ======================================================== */}

      <div className="bg-[#003B73] p-7 text-white md:p-9">

        <div className="flex items-center justify-between">

          <span className="text-[9px] font-black tracking-[0.2em] text-[#F5E900]">
            01
          </span>

          <ArrowUpRight
            size={18}
            className="text-white/30"
          />

        </div>

        <div className="mt-14 md:mt-20">

          <div className="text-[8px] font-black tracking-[0.2em] text-white/35">
            COMMUNITY
          </div>

          <h3 className="mt-3 text-3xl font-black uppercase tracking-[-0.06em] sm:text-4xl">
            JOIN
          </h3>

          <p className="mt-4 text-sm leading-6 text-white/55">
            Follow the conversation, memes and
            everything happening around $DNGT.
          </p>

        </div>

        <div className="mt-8 flex flex-wrap gap-2">

          <a
            href="https://t.me/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-[#F5E900] px-4 py-3 text-[8px] font-black tracking-[0.14em] text-[#003B73] transition hover:bg-white"
          >
            TELEGRAM
            <ArrowUpRight size={13} />
          </a>

          <a
            href="https://x.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 border border-white/25 px-4 py-3 text-[8px] font-black tracking-[0.14em] text-white transition hover:bg-white hover:text-[#003B73]"
          >
            X
            <ArrowUpRight size={13} />
          </a>

        </div>

      </div>


      {/* ========================================================
          AIRDROP
      ======================================================== */}

      <div className="bg-white p-7 text-[#003B73] md:p-9">

        <div className="flex items-center justify-between">

          <span className="text-[9px] font-black tracking-[0.2em] text-[#0057A8]">
            02
          </span>

          <Sparkles
            size={18}
            className="text-[#0057A8]"
          />

        </div>

        <div className="mt-14 md:mt-20">

          <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/35">
            COMMUNITY / AIRDROP
          </div>

          <h3 className="mt-3 text-3xl font-black uppercase tracking-[-0.06em] sm:text-4xl">
            PARTICIPATE
          </h3>

          <p className="mt-4 text-sm leading-6 text-black/50">
            Community rewards are part of the DNGT
            ecosystem. Eligibility and claim details
            will be announced through official channels.
          </p>

        </div>

        <div className="mt-8">

          <a
            href="/dashboard/airdrop"
            className="group inline-flex items-center gap-3 border-2 border-[#003B73] px-4 py-3 text-[8px] font-black tracking-[0.14em] text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
          >
            VIEW AIRDROP

            <ArrowRight
              size={13}
              className="transition-transform group-hover:translate-x-1"
            />

          </a>

        </div>

      </div>


      {/* ========================================================
          MERCH
      ======================================================== */}

      <div className="bg-[#0057A8] p-7 text-white md:p-9">

        <div className="flex items-center justify-between">

          <span className="text-[9px] font-black tracking-[0.2em] text-[#F5E900]">
            03
          </span>

          <ArrowUpRight
            size={18}
            className="text-white/30"
          />

        </div>

        <div className="mt-14 md:mt-20">

          <div className="text-[8px] font-black tracking-[0.2em] text-white/35">
            DNGT MERCH
          </div>

          <h3 className="mt-3 text-3xl font-black uppercase tracking-[-0.06em] sm:text-4xl">
            WEAR IT.
          </h3>

          <p className="mt-4 text-sm leading-6 text-white/55">
            T-shirts, hoodies, caps and more.
            The meme doesn't have to stay online.
          </p>

        </div>

        <div className="mt-8">

          <a
            href="/merch"
            className="group inline-flex items-center gap-3 bg-[#F5E900] px-4 py-3 text-[8px] font-black tracking-[0.14em] text-[#003B73] transition hover:bg-white"
          >
            SHOP MERCH

            <ArrowRight
              size={13}
              className="transition-transform group-hover:translate-x-1"
            />

          </a>

        </div>

      </div>

    </div>


    {/* ==========================================================
        BOTTOM LINE
    ========================================================== */}

    <div
      data-reveal
      className="mt-10 border-t-2 border-[#003B73] pt-7"
    >

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

        <p className="text-xl font-black uppercase leading-tight tracking-[-0.04em] sm:text-2xl">
          MEMES.
          <span className="mx-2 text-[#003B73]/20">+</span>
          COMMUNITY.
          <span className="mx-2 text-[#003B73]/20">+</span>
          $DNGT.
        </p>

        <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.16em]">

          <span className="h-2 w-2 bg-[#0057A8]" />

          INTERNET-NATIVE

        </div>

      </div>

    </div>

  </div>
</section>


        {/* ============================================================
    FINAL CTA
============================================================ */}

<section className="bg-[#0057A8] text-white">
  <div className="mx-auto max-w-[1500px] px-5 py-20 sm:py-24 md:px-8 lg:py-32">

    <div className="grid gap-10 lg:grid-cols-[1fr_0.7fr] lg:items-end">

      <div>
        <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
          READY?
        </div>

        <h2
          data-reveal
          className="mt-5 text-[clamp(4rem,10vw,10rem)] font-black uppercase leading-[0.76] tracking-[-0.1em]"
        >
          GET
          <br />
          <span className="text-[#F5E900]">
            $DNGT.
          </span>
        </h2>
      </div>

      <div
        data-reveal
        className="max-w-md lg:pb-3"
      >
        <p className="text-xl font-black leading-tight tracking-[-0.03em] sm:text-2xl">
          Connect your wallet. Buy at ₦5.25. Get your tokens.
        </p>

        <p className="mt-4 text-sm leading-6 text-white/55 sm:text-base sm:leading-7">
          Your $DNGT is issued immediately after purchase and
          remains locked until October 13, 2026, when transferability
          and trading open.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">

          <a
            href="/application"
            className="group inline-flex items-center justify-center gap-3 bg-[#F5E900] px-6 py-4 text-[9px] font-black tracking-[0.16em] text-[#003B73] transition hover:bg-white"
          >
            GET $DNGT
            <ArrowRight
              size={15}
              className="transition-transform group-hover:translate-x-1"
            />
          </a>

          <a
            href="#how-it-works"
            className="inline-flex items-center justify-center gap-3 border border-white/30 px-6 py-4 text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-white hover:text-[#003B73]"
          >
            HOW IT WORKS
          </a>

        </div>
      </div>

    </div>

    <div className="mt-14 border-t border-white/15 pt-6">
      <p className="max-w-3xl text-[8px] font-black uppercase leading-5 tracking-[0.12em] text-white/30">
        $DNGT is an independent meme token inspired by the Dangote
        Refinery IPO. It is not a Dangote Refinery share and is not
        issued by Dangote.
      </p>
    </div>

  </div>
</section>


{/* ============================================================
    LEGAL / DISCLOSURE
============================================================ */}

<section
  id="legal"
  className="border-t border-[#003B73]/10 bg-[#F4F4F0] text-[#003B73]"
>
  <div className="mx-auto max-w-[1500px] px-5 py-20 md:px-8 lg:py-24">

    <div className="grid gap-10 lg:grid-cols-[0.55fr_1.45fr]">

      {/* LEFT */}

      <div>
        <Label>LEGAL / DISCLOSURE</Label>

        <h2
          data-reveal
          className="mt-6 text-5xl font-black uppercase leading-[0.82] tracking-[-0.08em] md:text-7xl"
        >
          KNOW
          <br />
          WHAT
          <br />
          <span className="text-[#0057A8]">
            YOU BUY.
          </span>
        </h2>
      </div>


      {/* RIGHT */}

      <div
        data-reveal
        className="max-w-3xl"
      >

        <div className="border-2 border-[#003B73] bg-white p-7 md:p-9">

          {/* MAIN DISCLOSURE */}

          <div className="flex items-start gap-4">

            <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center bg-[#F5E900] text-sm font-black">
              !
            </div>

            <div>

              <h3 className="text-lg font-black uppercase tracking-[-0.03em]">
                $DNGT IS NOT DANGOTE.
              </h3>

              <p className="mt-3 text-sm font-medium leading-6 text-black/50">
                $DNGT is an independent meme token inspired by the
                Dangote Refinery IPO and Nigerian internet culture.
                It is not issued by, sponsored by, endorsed by or
                affiliated with Dangote Industries.
              </p>

            </div>

          </div>


          {/* DISCLOSURES */}

          <div className="mt-8 space-y-5 border-t border-[#003B73]/10 pt-7">

            <p className="text-sm font-medium leading-6 text-black/50">
              $DNGT is not a Dangote Refinery share and does not
              represent ownership of Dangote Industries or the
              Dangote Refinery.
            </p>

            <p className="text-sm font-medium leading-6 text-black/50">
              The ₦5.25 primary price, 4.1 billion token supply,
              token allocation and treasury structure shown on this
              website describe the current DNGT project structure.
            </p>

            <p className="text-sm font-medium leading-6 text-black/50">
              Primary-sale tokens are issued to purchasers after
              payment and remain non-transferable until October 13,
              2026. Trading and secondary-market pricing are separate
              from the primary sale.
            </p>

            <p className="text-sm font-medium leading-6 text-black/50">
              Any future offering, sale, custody, trading arrangement
              or other activity will be subject to the final structure
              of the project and applicable legal and regulatory
              requirements.
            </p>

            <p className="text-sm font-medium leading-6 text-black/50">
              Nothing on this website should be understood as a
              guarantee of profit, future value, liquidity or trading
              performance. The value of a token can rise or fall.
            </p>

          </div>


          {/* LINKS */}

          <div className="mt-8 grid gap-3 sm:grid-cols-2">

            <a
              href="/tokenomics"
              className="group flex w-full items-center justify-between border border-[#003B73]/15 px-5 py-4 text-[8px] font-black tracking-[0.12em] transition hover:bg-[#003B73] hover:text-white"
            >
              TOKENOMICS

              <ArrowUpRight
                size={13}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </a>

            <a
              href="/application"
              className="group flex w-full items-center justify-between border border-[#003B73] bg-[#003B73] px-5 py-4 text-[8px] font-black tracking-[0.12em] text-white transition hover:bg-[#0057A8]"
            >
              GET $DNGT

              <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-1"
              />
            </a>

          </div>

        </div>


        {/* SMALL NOTE */}

        <div className="mt-5 text-[7px] font-black uppercase leading-5 tracking-[0.12em] text-[#003B73]/30">
          INDEPENDENT PROJECT · INTERNET-NATIVE · NOT AFFILIATED WITH DANGOTE
        </div>

      </div>

    </div>

  </div>
</section>


{/* ============================================================
    FOOTER
============================================================ */}

<footer className="bg-[#003B73] text-white">

  <div className="mx-auto max-w-[1500px] px-5 py-16 md:px-8 lg:py-20">

    {/* BIG FOOTER STATEMENT */}

    <div
      data-reveal
      className="border-b border-white/10 pb-14"
    >

      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">

        <div>

          <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
            SEE YOU THERE.
          </div>

          <h2 className="mt-5 text-5xl font-black uppercase leading-[0.8] tracking-[-0.08em] md:text-7xl lg:text-8xl">
            OCTOBER
            <br />
            <span className="text-[#F5E900]">
              13.
            </span>
          </h2>

        </div>

        <div className="max-w-xs text-[9px] font-black uppercase leading-5 tracking-[0.12em] text-white/30 md:text-right">
          BUY.
          <br />
          GET $DNGT.
          <br />
          WAIT.
          <br />
          TRADING OPENS OCTOBER 13.
        </div>

      </div>

    </div>


    {/* MAIN FOOTER */}

    <div className="grid gap-12 py-12 md:grid-cols-[1fr_auto]">

      {/* BRAND */}

      <div>

        <Image
          src="/dngt-footer-logo.png"
          alt="DNGT"
          width={150}
          height={150}
          loading="lazy"
          className="h-auto w-[105px] object-contain"
        />

        <p className="mt-5 max-w-sm text-[9px] font-black uppercase leading-5 tracking-[0.1em] text-white/30">
          THE INTERNET GETS AN IPO.
          <br />
          WE TURNED IT INTO A MEME.
        </p>


        {/* SOCIALS */}

        <div className="mt-7 flex flex-wrap gap-2">

          <a
            href="https://x.com/"
            target="_blank"
            rel="noreferrer"
            className="border border-white/15 px-4 py-3 text-[8px] font-black tracking-[0.14em] transition hover:border-[#F5E900] hover:bg-[#F5E900] hover:text-[#003B73]"
          >
            X
          </a>

          <a
            href="https://t.me/"
            target="_blank"
            rel="noreferrer"
            className="border border-white/15 px-4 py-3 text-[8px] font-black tracking-[0.14em] transition hover:border-[#F5E900] hover:bg-[#F5E900] hover:text-[#003B73]"
          >
            TELEGRAM
          </a>

          <a
            href="/merch"
            className="border border-white/15 px-4 py-3 text-[8px] font-black tracking-[0.14em] transition hover:border-[#F5E900] hover:bg-[#F5E900] hover:text-[#003B73]"
          >
            MERCH
          </a>

        </div>

      </div>


      {/* NAVIGATION */}

      <div>

        <div className="mb-5 text-[8px] font-black tracking-[0.2em] text-white/25">
          EXPLORE
        </div>

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1">

          {[
            ["WHAT IS THIS?", "#what-is-this"],
            ["HOW IT WORKS", "#how-it-works"],
            ["$DNGT", "#dngt"],
            ["COMMUNITY", "#community"],
            ["GET $DNGT", "/application"],
            ["TOKENOMICS", "/tokenomics"],
            ["MERCH", "/merch"],
          ].map(([label, href]) => (

            <a
              key={label}
              href={href}
              className="group flex items-center gap-3 text-[8px] font-black tracking-[0.14em] text-white/45 transition hover:text-[#F5E900]"
            >
              <span className="h-1 w-1 bg-[#F5E900] opacity-0 transition group-hover:opacity-100" />

              {label}
            </a>

          ))}

        </div>

      </div>

    </div>


    {/* BOTTOM BAR */}

    <div className="flex flex-col gap-5 border-t border-white/10 pt-6 md:flex-row md:items-center md:justify-between">

      <div className="text-[7px] font-black uppercase tracking-[0.16em] text-white/20">
        © 2026 DNGT. ALL RIGHTS RESERVED.
      </div>

      <div className="flex flex-wrap gap-5">

        <a
          href="#legal"
          className="text-[7px] font-black uppercase tracking-[0.16em] text-white/25 transition hover:text-white"
        >
          LEGAL
        </a>

        <a
          href="/tokenomics"
          className="text-[7px] font-black uppercase tracking-[0.16em] text-white/25 transition hover:text-white"
        >
          TOKENOMICS
        </a>

        <a
          href="/merch"
          className="text-[7px] font-black uppercase tracking-[0.16em] text-white/25 transition hover:text-white"
        >
          MERCH
        </a>

        <button
          type="button"
          onClick={() =>
            window.dispatchEvent(
              new Event("open-cookie-preferences")
            )
          }
          className="text-[7px] font-black uppercase tracking-[0.16em] text-white/25 transition hover:text-white"
        >
          COOKIE PREFERENCES
        </button>

      </div>

    </div>

  </div>

</footer>


{/* ============================================================
    BACK TO TOP
============================================================ */}

{showTopButton && (
  <button
    onClick={scrollToTop}
    aria-label="Back to top"
    className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center bg-[#F5E900] text-[#003B73] shadow-xl transition hover:-translate-y-1 hover:bg-[#fff500]"
  >
    <ArrowUp size={18} />
  </button>
)}

      <CookieConsent />



    </main>
  );
}
