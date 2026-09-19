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
      "how",
      "tokenomics",
      "community",
    ];

    const sections = sectionIds
      .map((id) =>
        document.getElementById(id)
      )
      .filter(Boolean) as HTMLElement[];

    if (!("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(
              entry.target.id
            );
          }
        });
      },
      {
        rootMargin:
          "-35% 0px -55% 0px",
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

            {/* BRAND */}

            <a
            href="/"
            className="flex shrink-0 items-center"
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


            {/* DESKTOP NAV */}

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
                className="group relative py-3 text-[9px] font-black tracking-[0.16em] text-[#003B73]"
                >
                {label}

                {/* animated underline */}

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


            {/* RIGHT SIDE */}

            <div className="flex items-center gap-3">

            {/* MERCH */}

            <a
                href="/merch"
                aria-label="Merch"
                title="Merch"
                className="group flex h-10 w-10 items-center justify-center text-[#003B73] transition hover:bg-[#F5E900]"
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


            {/* LOGIN */}

            <a
                href="/login"
                className="hidden px-4 py-3 text-[9px] font-black tracking-[0.14em] text-[#003B73]/65 transition hover:text-[#003B73] sm:block"
            >
                LOGIN
            </a>


            {/* TOKENOMICS */}

            <a
                href="/tokenomics"
                className="group  hidden sm:flex items-center gap-3 bg-[#003B73] px-5 py-3 text-[9px] font-black tracking-[0.14em] text-white transition hover:bg-[#0057A8]"
            >
                TOKENOMICS

                <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-1"
                />
            </a>


            {/* MOBILE MENU BUTTON */}

            <button
                onClick={() =>
                setMenuOpen((value) => !value)
                }
                className="flex h-10 w-10 items-center justify-center border border-[#003B73]/15 text-[#003B73] lg:hidden"
                aria-label="Toggle navigation"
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

                {/* WHAT IS THIS */}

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


                {/* HOW IT WORKS */}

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


                {/* DNGT */}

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


                {/* COMMUNITY */}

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


                {/* MERCH */}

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


                {/* SOCIALS */}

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


                {/* LOGIN */}

                <a
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="mt-6 flex items-center justify-between border border-[#003B73] px-5 py-5 text-sm font-black text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
                >
                LOGIN

                <ArrowRight size={17} />
                </a>


                {/* TOKENOMICS */}

                <a
                href="/tokenomics"
                onClick={() => setMenuOpen(false)}
                className="mt-3 flex items-center justify-between bg-[#F5E900] px-5 py-5 text-sm font-black text-[#003B73] transition hover:bg-[#fff500]"
                >
                TOKENOMICS

                <ArrowRight size={17} />
                </a>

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

                HURRY UP WE ARE DREAMING!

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
            className="flex min-w-max"
            style={{
            animation: "dngt-marquee 28s linear infinite",
            }}
        >

            {[...tickerItems, ...tickerItems].map((item, index) => (
            <div
                key={`${item}-${index}`}
                className="flex shrink-0 items-center gap-5 border-r border-[#003B73]/15 px-7 py-4"
            >

                <Sparkles size={12} />

                <span className="text-[9px] font-black tracking-[0.2em]">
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

        <div className="mx-auto max-w-[1500px] px-5 py-10 md:px-8">

            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">

            {/* LEFT */}

            <div>

                <div className="flex items-center gap-3 text-[9px] font-black tracking-[0.2em]">
                <Clock3 size={15} />

                TRADING OPENS
                </div>

                <h2 className="mt-3 text-3xl font-black uppercase tracking-[-0.05em] md:text-5xl">

                OCTOBER
                <br className="sm:hidden" />
                {" "}
                13.

                </h2>

                <p className="mt-3 max-w-md text-xs font-bold leading-6 text-[#003B73]/55">

                $DNGT tokens are issued when you buy.
                They remain locked until October 13, when
                transferability and trading open.

                </p>

            </div>


            {/* COUNTDOWN */}

            <div className="border-2 border-[#003B73] bg-white p-5 md:p-7">

                <div className="mb-5 flex items-center justify-between">

                <span className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/45">
                    TRADING OPENS IN
                </span>

                <span className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/40">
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
                    className="border-l border-[#003B73]/10 pl-3 first:border-l-0 first:pl-0 md:pl-5"
                    >

                    <div className="text-[clamp(1.8rem,5vw,4rem)] font-black leading-none tracking-[-0.08em]">
                        {String(value).padStart(2, "0")}
                    </div>

                    <div className="mt-2 text-[7px] font-black tracking-[0.16em] text-[#003B73]/40">
                        {label}
                    </div>

                    </div>

                ))}

                </div>

                <div className="mt-6 h-1 overflow-hidden bg-[#003B73]/10">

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
        <div className="mx-auto max-w-[1500px] px-5 py-24 md:px-8 lg:py-32">

            <Label>01 / WHAT IS THIS?</Label>

            <div className="mt-8 grid gap-14 lg:grid-cols-[0.78fr_1.22fr] lg:items-center">

            {/* ======================================================
                LEFT — EXPLANATION
            ====================================================== */}

            <div>

                <h2
                data-reveal
                className="text-5xl font-black uppercase leading-[0.82] tracking-[-0.08em] md:text-7xl lg:text-8xl"
                >
                THE
                <br />
                INTERNET
                <br />
                <span className="text-[#0057A8]">
                    GOES PUBLIC.
                </span>
                </h2>

                <div
                data-reveal
                className="mt-8 max-w-xl"
                >

                <p className="text-xl font-black leading-tight tracking-[-0.03em] md:text-2xl">
                    The IPO is real.
                    <br />
                    The internet reaction is real.
                    <br />
                    So we made a token out of it.
                </p>

                <p className="mt-5 text-base font-medium leading-7 text-black/50">
                    $DNGT is an independent meme token inspired by
                    the energy, conversation and culture surrounding
                    the Dangote Refinery IPO.
                </p>

                </div>


                {/* IDEA BOX */}

                <div
                data-reveal
                className="mt-8 border-l-4 border-[#F5E900] bg-[#F4F4F0] p-6 md:p-7"
                >

                <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
                    THE IDEA
                </div>

                <p className="mt-3 text-base font-black uppercase leading-6 tracking-[-0.02em]">
                    TAKE THE MOMENT.
                    <br />
                    TURN IT INTO INTERNET CULTURE.
                    <br />
                    LET PEOPLE PARTICIPATE.
                </p>

                </div>


                {/* DISCLAIMER */}

                <div
                data-reveal
                className="mt-7 flex items-start gap-3 text-[8px] font-black uppercase leading-5 tracking-[0.12em] text-[#003B73]/35"
                >

                <span className="mt-[5px] h-2 w-2 shrink-0 bg-[#F5E900]" />

                <span>
                    INDEPENDENT PROJECT.
                    <br />
                    NOT ISSUED BY DANGOTE.
                </span>

                </div>

            </div>


            {/* ======================================================
                RIGHT — SCATTERED TWITTER COLLAGE
            ====================================================== */}

            <div
            data-reveal
            className="relative min-h-[650px] overflow-hidden md:min-h-[760px] lg:min-h-[820px]"
            >


            {/* ====================================================
                LITTLE DOODLES
            ==================================================== */}

            <div
                className="absolute left-[5%] top-[14%] z-30 rotate-[-12deg] text-4xl font-black text-[#003B73] md:text-5xl"
                aria-hidden="true"
            >
                ↗
            </div>

            <div
                className="absolute right-[7%] top-[7%] z-30 rotate-[8deg] text-3xl font-black text-[#0057A8] md:text-5xl"
                aria-hidden="true"
            >
                ✦
            </div>

            <div
                className="absolute bottom-[12%] left-[7%] z-40 rotate-[-8deg] bg-[#003B73] px-4 py-3 text-[8px] font-black tracking-[0.15em] text-[#F5E900] shadow-lg md:text-[9px]"
            >
                THE INTERNET
                <br />
                HAS OPINIONS.
            </div>


            {/* ====================================================
                TWEET 02 — BACK / TOP RIGHT
            ==================================================== */}

            <div
                className="
                absolute
                right-[-2%]
                top-[3%]
                z-10
                w-[47%]
                rotate-[9deg]
                shadow-[0_30px_70px_rgba(0,0,0,0.18)]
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


            {/* ====================================================
                TWEET 01 — HERO / CENTER
            ==================================================== */}

            <div
                className="
                absolute
                left-[8%]
                top-[10%]
                z-30
                w-[58%]
                rotate-[-6deg]
                shadow-[0_35px_80px_rgba(0,0,0,0.25)]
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


            {/* ====================================================
                TWEET 03 — BOTTOM LEFT
            ==================================================== */}

            <div
                className="
                absolute
                bottom-[4%]
                left-[2%]
                z-40
                w-[49%]
                rotate-[5deg]
                shadow-[0_35px_80px_rgba(0,0,0,0.22)]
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


            {/* ====================================================
                TWEET 04 — BOTTOM RIGHT / HERO OVERLAP
            ==================================================== */}

            <div
                className="
                absolute
                bottom-[1%]
                right-[0%]
                z-30
                w-[50%]
                rotate-[-7deg]
                shadow-[0_35px_80px_rgba(0,0,0,0.25)]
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


            {/* ======================================================
                BOTTOM STATEMENT
            ====================================================== */}

            <div
            data-reveal
            className="mt-16 border-t-2 border-[#003B73] pt-8"
            >

            <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">

                <div>

                <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
                    IN ONE SENTENCE
                </div>

                <p className="mt-3 max-w-5xl text-2xl font-black uppercase leading-tight tracking-[-0.05em] md:text-4xl">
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

            {/* HEADER */}

            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">

            <div>

                <Label><span className="text-[#F5E900]">02 / HOW IT WORKS</span></Label>

                <h2
                data-reveal
                className="mt-6 text-5xl font-black uppercase leading-[0.82] tracking-[-0.08em] md:text-7xl lg:text-8xl"
                >
                BUY.
                <br />
                GET.
                <br />
                <span className="text-[#F5E900]">
                    WAIT.
                </span>
                </h2>

            </div>

            <div
                data-reveal
                className="max-w-xl lg:pb-2"
            >

                <p className="text-xl font-black leading-tight tracking-[-0.03em] md:text-2xl">
                No complicated process.
                </p>

                <p className="mt-4 text-base font-medium leading-7 text-white/60">
                Buy $DNGT at the proposed ₦5.25 primary
                price. Your tokens are issued to you immediately.
                They remain locked until October 13.
                </p>

            </div>

            </div>


            {/* ========================================================
                THREE STEPS
            ======================================================== */}

            <div
            data-reveal
            className="mt-14 grid gap-px border border-white/20 bg-white/20 md:grid-cols-3"
            >

            {/* STEP 01 */}

            <div className="bg-[#003B73] p-7 md:p-10">

                <div className="flex items-center justify-between">

                <span className="text-[9px] font-black tracking-[0.2em] text-[#F5E900]">
                    01
                </span>

                <ArrowRight
                    size={18}
                    className="text-white/30"
                />

                </div>

                <div className="mt-16">

                <div className="text-[8px] font-black tracking-[0.2em] text-white/30">
                    STEP ONE
                </div>

                <h3 className="mt-3 text-4xl font-black uppercase tracking-[-0.06em]">
                    BUY
                </h3>

                <p className="mt-4 max-w-sm text-sm font-medium leading-6 text-white/55">
                    Choose how much $DNGT you want and
                    purchase it at the proposed ₦5.25
                    primary price.
                </p>

                </div>

                <div className="mt-12 border-t border-white/10 pt-5">

                <div className="text-[7px] font-black tracking-[0.18em] text-white/30">
                    PRICE
                </div>

                <div className="mt-2 text-3xl font-black text-[#F5E900]">
                    ₦5.25
                </div>

                </div>

            </div>


            {/* STEP 02 */}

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

                <div className="mt-16">

                <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/30">
                    STEP TWO
                </div>

                <h3 className="mt-3 text-4xl font-black uppercase tracking-[-0.06em]">
                    GET
                </h3>

                <p className="mt-4 max-w-sm text-sm font-medium leading-6 text-black/50">
                    Your $DNGT is issued to your wallet
                    immediately after purchase. You don't
                    wait for an allocation result.
                </p>

                </div>

                <div className="mt-12 border-t border-[#003B73]/10 pt-5">

                <div className="text-[7px] font-black tracking-[0.18em] text-[#003B73]/30">
                    TOTAL SUPPLY
                </div>

                <div className="mt-2 text-3xl font-black">
                    4.1B
                </div>

                </div>

            </div>


            {/* STEP 03 */}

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

                <div className="mt-16">

                <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                    STEP THREE
                </div>

                <h3 className="mt-3 text-4xl font-black uppercase tracking-[-0.06em]">
                    WAIT
                </h3>

                <p className="mt-4 max-w-sm text-sm font-medium leading-6 text-[#003B73]/60">
                    Your tokens remain locked until October 13.
                    Once the lock ends, transferability and
                    trading open.
                </p>

                </div>

                <div className="mt-12 border-t border-[#003B73]/15 pt-5">

                <div className="text-[7px] font-black tracking-[0.18em] text-[#003B73]/40">
                    LOCK PERIOD
                </div>

                <div className="mt-2 text-3xl font-black">
                    UNTIL OCT 13
                </div>

                </div>

            </div>

            </div>


            {/* ========================================================
                THE WHOLE THING
            ======================================================== */}

            <div
            data-reveal
            className="mt-10 border border-white/20 bg-[#003B73] p-7 md:p-10"
            >

            <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                THE WHOLE THING
            </div>

            <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

                <div className="text-2xl font-black uppercase leading-tight tracking-[-0.05em] md:text-4xl">

                <span>PAY.</span>

                <span className="mx-3 text-white/20">
                    →
                </span>

                <span>GET $DNGT.</span>

                <span className="mx-3 text-white/20">
                    →
                </span>

                <span className="text-[#F5E900]">
                    WAIT.
                </span>

                </div>

                <div className="text-[8px] font-black tracking-[0.18em] text-white/30">
                TRADING OPENS OCTOBER 13
                </div>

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
        <div className="mx-auto max-w-[1500px] px-5 py-24 md:px-8 lg:py-32">

            <Label>03 / $DNGT</Label>

            <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">

            {/* ========================================================
                LEFT
            ======================================================== */}

            <div>

                <h2
                data-reveal
                className="text-5xl font-black uppercase leading-[0.82] tracking-[-0.08em] md:text-7xl lg:text-8xl"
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
                className="mt-8 max-w-md text-base font-medium leading-7 text-white/55"
                >
                $DNGT is the token powering the meme IPO.
                There will only ever be 4.1 billion tokens.
                The supply is fixed from day one.
                </p>

                <div
                data-reveal
                className="mt-8 border-l-2 border-[#F5E900] pl-5"
                >

                <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                    TOTAL SUPPLY
                </div>

                <div className="mt-2 text-2xl font-black">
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
                className="bg-white p-7 text-[#003B73] md:p-10"
            >

                <div className="flex items-start justify-between border-b border-[#003B73]/10 pb-6">

                <div>

                    <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                    TOKEN DETAILS
                    </div>

                    <div className="mt-3 text-3xl font-black tracking-[-0.05em]">
                    $DNGT
                    </div>

                </div>

                <div className="border border-[#003B73]/10 px-3 py-2 text-[8px] font-black tracking-[0.15em]">
                    FIXED SUPPLY
                </div>

                </div>


                {/* ======================================================
                    KEY NUMBERS
                ====================================================== */}

                <div className="mt-8 grid gap-px border border-[#003B73]/10 bg-[#003B73]/10 sm:grid-cols-2">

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

                <div className="mt-10">

                <div className="flex items-end justify-between border-b border-[#003B73]/10 pb-5">

                    <div>

                    <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                        WHERE THE TOKENS GO
                    </div>

                    <div className="mt-2 text-2xl font-black tracking-[-0.04em]">
                        100% OF SUPPLY
                    </div>

                    </div>

                    <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/30">
                    4.1B TOTAL
                    </div>

                </div>


                <div className="mt-7 space-y-6">

                    {tokenAllocation.map(([percentage, label], index) => (

                    <div
                        key={label}
                        data-reveal
                    >

                        <div className="flex items-end justify-between gap-5">

                        <div className="flex items-center gap-4">

                            <span className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/25">
                            0{index + 1}
                            </span>

                            <span className="text-sm font-black tracking-[-0.02em]">
                            {label}
                            </span>

                        </div>

                        <span className="text-2xl font-black tracking-[-0.06em]">
                            {percentage}
                        </span>

                        </div>


                        <div className="mt-3 h-3 overflow-hidden bg-[#003B73]/10">

                        <div
                            className="h-full origin-left bg-[#003B73]"
                            style={{
                            width: percentage,
                            }}
                        />

                        </div>

                    </div>

                    ))}

                </div>

                </div>


                {/* ======================================================
                    PRIMARY SALE EXPLANATION
                ====================================================== */}

                <div className="mt-10 border-t border-[#003B73]/10 pt-6">

                <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                    THE PRIMARY SALE
                </div>

                <p className="mt-3 text-sm font-medium leading-6 text-black/45">
                    50% of the total supply — 2.05B $DNGT —
                    is available through the primary sale at the
                    proposed ₦5.25 price.
                </p>

                </div>

            </div>

            </div>


            {/* ========================================================
                FIXED SUPPLY STATEMENT
            ======================================================== */}

            <div
            data-reveal
            className="mt-10 border border-white/20 bg-[#0057A8] p-7 md:p-10"
            >

            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

                <div>

                <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                    THE RULE
                </div>

                <p className="mt-3 max-w-2xl text-2xl font-black uppercase leading-tight tracking-[-0.05em] md:text-3xl">
                    4.1B IS THE LIMIT.
                    <br />
                    <span className="text-[#F5E900]">
                    NO MORE TOKENS.
                    </span>
                </p>

                </div>

                <div className="max-w-xs text-[9px] font-black leading-5 tracking-[0.12em] text-white/35">
                50% PRIMARY SALE
                <br />
                15% LIQUIDITY
                <br />
                15% TREASURY
                <br />
                10% COMMUNITY / AIRDROP
                <br />
                10% TEAM
                </div>

            </div>

            </div>

        </div>
        </section>


        {/* ============================================================
            COMMUNITY
        ============================================================ */}

        <section
        id="community"
        className="relative overflow-hidden bg-[#F5E900] text-[#003B73]"
        >
        <div className="mx-auto max-w-[1500px] px-5 py-24 md:px-8 md:py-28 lg:py-36">

            {/* ========================================================
                HEADER
            ======================================================== */}

            <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">

            {/* ======================================================
                LEFT
            ====================================================== */}

            <div>

                <Label>04 / COMMUNITY</Label>

                <h2
                data-reveal
                className="mt-6 text-6xl font-black uppercase leading-[0.78] tracking-[-0.09em] md:text-8xl lg:text-[8.5rem]"
                >
                COME
                <br />
                FOR THE
                <br />
                <span className="text-[#0057A8]">
                    MEMES.
                </span>
                </h2>

                <p
                data-reveal
                className="mt-8 max-w-lg text-lg font-black leading-7 tracking-[-0.02em] md:text-xl"
                >
                Stay for the chaos.
                </p>

                <p
                data-reveal
                className="mt-4 max-w-lg text-base font-medium leading-7 text-[#003B73]/55"
                >
                DNGT is built for the people who want to
                watch the moment, make jokes about the moment
                and be part of the community around it.
                </p>


                {/* CTA */}

                <div
                data-reveal
                className="mt-9 flex flex-wrap gap-3"
                >

                <a
                    href="https://t.me/"
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-4 bg-[#003B73] px-7 py-5 text-[9px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
                >

                    JOIN TELEGRAM

                    <ArrowUpRight
                    size={15}
                    className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                    />

                </a>

                <a
                    href="https://x.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-4 border-2 border-[#003B73] px-7 py-5 text-[9px] font-black tracking-[0.15em] transition hover:bg-[#003B73] hover:text-white"
                >

                    FOLLOW ON X

                    <ArrowUpRight
                    size={15}
                    className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                    />

                </a>

                </div>

            </div>


            {/* ======================================================
                RIGHT — COMMUNITY IMAGE
            ====================================================== */}

            <div
                data-reveal
                className="relative min-h-[500px] md:min-h-[620px]"
            >

                {/* BACKGROUND SHAPES */}

                <div
                className="absolute left-[8%] top-[14%] h-[62%] w-[72%] rotate-[-8deg] bg-[#0057A8]"
                aria-hidden="true"
                />

                <div
                className="absolute bottom-[8%] right-[4%] h-[38%] w-[45%] rotate-[12deg] bg-white"
                aria-hidden="true"
                />


                {/* MAIN IMAGE */}

                <div
                className="absolute left-[10%] top-[7%] z-20 w-[78%] rotate-[4deg] border-4 border-[#003B73] bg-white p-2 shadow-[18px_22px_0_#003B73] transition duration-500 hover:rotate-[-1deg] hover:scale-[1.02]"
                >

                <div className="overflow-hidden bg-[#003B73]">

                    <Image
                    src="/dngt-community.png"
                    alt="DNGT community"
                    width={1200}
                    height={1000}
                    className="h-auto w-full"
                    />

                </div>

                </div>


                {/* PLAYFUL STICKER 01 */}

                <div
                className="absolute left-[1%] top-[25%] z-30 rotate-[-12deg] bg-white px-4 py-3 text-[9px] font-black uppercase tracking-[0.12em] shadow-lg"
                >
                INTERNET
                <br />
                PEOPLE
                </div>


                {/* PLAYFUL STICKER 02 */}

                <div
                className="absolute bottom-[12%] right-[1%] z-30 rotate-[8deg] bg-[#003B73] px-5 py-4 text-[10px] font-black uppercase tracking-[0.12em] text-[#F5E900] shadow-lg"
                >
                VERY
                <br />
                SERIOUS
                <br />
                BUSINESS.
                </div>


                {/* ARROW / DOODLE */}

                <div
                className="absolute right-[8%] top-[3%] z-30 hidden rotate-[8deg] text-5xl font-black text-[#003B73] md:block"
                aria-hidden="true"
                >
                ↘
                </div>

            </div>

            </div>


            {/* ========================================================
                COMMUNITY ENERGY
            ======================================================== */}

            <div
            data-reveal
            className="mt-16 border-t-2 border-[#003B73] pt-8"
            >

            <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">

                <div>

                <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
                    THE COMMUNITY
                </div>

                <p className="mt-3 max-w-4xl text-3xl font-black uppercase leading-[0.95] tracking-[-0.06em] md:text-5xl">
                    MEMES.
                    <span className="mx-2 text-[#003B73]/20">+</span>
                    CULTURE.
                    <span className="mx-2 text-[#003B73]/20">+</span>
                    COMMUNITY.
                    <br />
                    <span className="text-[#0057A8]">
                    THAT&apos;S THE POINT.
                    </span>
                </p>

                </div>


                <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.14em]">

                <Sparkles size={15} />

                INTERNET-NATIVE

                </div>

            </div>

            </div>


            {/* ========================================================
                COMMUNITY MARQUEE
            ======================================================== */}

            <div className="mt-10 overflow-hidden border-y-2 border-[#003B73] py-4">

            <div
                className="flex min-w-max"
                style={{
                animation: "dngt-community-marquee 20s linear infinite",
                }}
            >

                {[
                "JOIN THE COMMUNITY",
                "$DNGT",
                "MEMES",
                "NIGERIA",
                "INTERNET CULTURE",
                "JOIN THE COMMUNITY",
                "$DNGT",
                "MEMES",
                "NIGERIA",
                "INTERNET CULTURE",
                ].map((item, index) => (

                <div
                    key={`${item}-${index}`}
                    className="flex shrink-0 items-center gap-6 px-8"
                >

                    <Sparkles size={13} />

                    <span className="text-[9px] font-black tracking-[0.2em]">
                    {item}
                    </span>

                </div>

                ))}

            </div>

            </div>

        </div>


        <style jsx>{`
            @keyframes dngt-community-marquee {
            from {
                transform: translateX(0);
            }

            to {
                transform: translateX(-50%);
            }
            }
        `}</style>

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
                BEFORE
                <br />
                YOU
                <br />
                <span className="text-[#0057A8]">
                    BUY.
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
                        $DNGT is an independent meme token inspired by
                        the Dangote Refinery IPO and Nigerian internet
                        culture. It is not issued by, sponsored by,
                        endorsed by or affiliated with Dangote Industries.
                    </p>

                    </div>

                </div>


                {/* DISCLOSURES */}

                <div className="mt-8 border-t border-[#003B73]/10 pt-7 space-y-5">

                    <p className="text-sm font-medium leading-6 text-black/50">
                    $DNGT is not a Dangote Refinery share and does not
                    represent ownership of Dangote Industries or the
                    Dangote Refinery.
                    </p>

                    <p className="text-sm font-medium leading-6 text-black/50">
                    The proposed ₦5.25 primary price, token allocation,
                    treasury structure and other figures shown on this
                    website describe the current project concept.
                    </p>

                    <p className="text-sm font-medium leading-6 text-black/50">
                    Any future offering, sale, custody,
                    trading arrangement or other activity will be
                    subject to the final structure of the project and
                    applicable legal and regulatory requirements.
                    </p>

                    <p className="text-sm font-medium leading-6 text-black/50">
                    Nothing on this website should be understood as a
                    guarantee of profit, future value, liquidity or
                    trading performance.
                    </p>

                </div>


                {/* LINKS */}

                <div className="mt-8 grid grid-cols-1 gap-3">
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

            {/* ========================================================
                BIG FOOTER STATEMENT
            ======================================================== */}

            <div
            data-reveal
            className="border-b border-white/10 pb-14"
            >

            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">

                <div>

                <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                    THAT&apos;S IT.
                </div>

                <h2 className="mt-5 text-5xl font-black uppercase leading-[0.8] tracking-[-0.08em] md:text-7xl lg:text-8xl">
                    SEE YOU
                    <br />
                    <span className="text-[#F5E900]">
                    OCTOBER 13.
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
                THEN WE SEE WHAT HAPPENS.
                </div>

            </div>

            </div>


            {/* ========================================================
                MAIN FOOTER
            ======================================================== */}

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
                    href="https://discord.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="border border-white/15 px-4 py-3 text-[8px] font-black tracking-[0.14em] transition hover:border-[#F5E900] hover:bg-[#F5E900] hover:text-[#003B73]"
                >
                    DISCORD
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
                    ["TRANSPARENCY", "/transparency"],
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


            {/* ========================================================
                BOTTOM BAR
            ======================================================== */}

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
                href="/transparency"
                className="text-[7px] font-black uppercase tracking-[0.16em] text-white/25 transition hover:text-white"
                >
                TRANSPARENCY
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
