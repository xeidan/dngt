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

const tickerItems = [
  "$DNGT",
  "THE MEME IPO",
  "4.1B TOKENS",
  "₦5.25 PROPOSED PRICE",
  "2B IPO ALLOCATION",
  "EARLY ACCESS",
  "OCTOBER 13",
  "NIGERIA",
  "INTERNET-NATIVE",
];

const treasury = [
  ["20%", "DANGOTE SHARE STRATEGY"],
  ["25%", "DNGT LIQUIDITY"],
  ["15%", "TEAM"],
  ["40%", "TREASURY / OPERATIONS"],
];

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

  const [requested, setRequested] = useState(
    3_800_000_000
  );

  const [showTopButton, setShowTopButton] = useState(false);

  const [activeSection, setActiveSection] =
    useState("ipo");

  const [animatedNumber, setAnimatedNumber] =
    useState(0);

  /*
   * ============================================================
   * EARLY ACCESS COUNTDOWN
   * October 13, 2026 — Nigeria / WAT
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
      "ipo",
      "how",
      "allocation",
      "treasury",
      "transparency",
      "early-access",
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

  /*
   * ============================================================
   * ALLOCATION CALCULATIONS
   * ============================================================
   */

  const available = 2_000_000_000;

  const allocationRate =
    requested <= available
      ? 1
      : available / requested;

  const refundRate =
    1 - allocationRate;

  const oversubscription =
    requested / available;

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
            scrolled
              ? "h-[72px]"
              : "h-[88px]"
          }`}
        >

          {/* BRAND */}

          <a
            href="#"
            className="flex shrink-0 items-center"
          >
            <Image
              src="/dngt-header-logo.png"
              alt="DNGT"
              width={150}
              height={150}
              className={`h-auto object-contain transition-all duration-300 ${
                scrolled
                  ? "w-[85px]"
                  : "w-[120px]"
              }`}
            />
          </a>

          {/* DESKTOP NAV */}

          <nav className="hidden items-center gap-7 lg:flex">

            {[
              ["THE IPO", "#ipo", "ipo"],
              ["HOW IT WORKS", "#how", "how"],
              ["ALLOCATION", "#allocation", "allocation"],
              ["TREASURY", "#treasury", "treasury"],
              ["TRANSPARENCY", "#transparency", "transparency"],
            ].map(
              ([label, href, id]) => (
                <a
                  key={id}
                  href={href}
                  className={`relative text-[9px] font-black tracking-[0.16em] transition hover:text-[#003B73] ${
                    activeSection === id
                      ? "text-[#003B73]"
                      : "text-[#003B73]/55"
                  }`}
                >
                  {label}

                  <span
                    className={`absolute -bottom-2 left-0 h-[2px] bg-[#F5E900] transition-all duration-300 ${
                      activeSection === id
                        ? "w-full"
                        : "w-0"
                    }`}
                  />
                </a>
              )
            )}

          </nav>

          {/* RIGHT SIDE */}

          <div className="flex items-center gap-3">

            {/* LOGIN */}

            <a
              href="/login"
              className="hidden border border-[#003B73]/15 bg-white px-5 py-3 text-[9px] font-black tracking-[0.14em] text-[#003B73] transition hover:border-[#003B73] hover:bg-[#003B73] hover:text-white sm:flex"
            >
              LOGIN
            </a>

            {/* PRIMARY CTA */}

            <a
              href="/application"
              className="group flex items-center gap-3 bg-[#003B73] px-5 py-3 text-[9px] font-black tracking-[0.14em] text-white transition hover:bg-[#0057A8]"
            >
              APPLY FOR ACCESS

              <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-1"
              />
            </a>

            {/* MOBILE */}

            <button
              onClick={() =>
                setMenuOpen(
                  (value) => !value
                )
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

        {/* MOBILE MENU */}

        {menuOpen && (
          <div className="animate-[menuIn_220ms_cubic-bezier(0.22,1,0.36,1)] border-t border-[#003B73]/10 bg-white px-5 py-8 lg:hidden">

            <nav className="flex flex-col">

              {[
                ["THE IPO", "#ipo"],
                ["HOW IT WORKS", "#how"],
                ["ALLOCATION", "#allocation"],
                ["TREASURY", "#treasury"],
                ["TRANSPARENCY", "#transparency"],
              ].map(
                ([label, href], index) => (
                  <a
                    key={label}
                    href={href}
                    onClick={() =>
                      setMenuOpen(false)
                    }
                    className="flex items-center justify-between border-b border-[#003B73]/10 py-5 text-lg font-black tracking-[-0.03em] text-[#003B73]"
                  >
                    <span>{label}</span>

                    <span className="text-[9px] tracking-[0.15em] text-[#003B73]/30">
                      0{index + 1}
                    </span>
                  </a>
                )
              )}

              {/* LOGIN */}

              <a
                href="/login"
                onClick={() =>
                  setMenuOpen(false)
                }
                className="mt-6 flex items-center justify-between border border-[#003B73] px-5 py-5 text-sm font-black text-[#003B73] transition hover:bg-[#003B73] hover:text-white"
              >
                LOGIN

                <ArrowRight size={17} />
              </a>

              {/* APPLY */}

              <a
                href="/application"
                onClick={() =>
                  setMenuOpen(false)
                }
                className="mt-3 flex items-center justify-between bg-[#F5E900] px-5 py-5 text-sm font-black text-[#003B73] transition hover:bg-[#fff500]"
              >
                APPLY FOR ACCESS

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

        {/* DESKTOP HERO */}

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

            <div className="max-w-[650px]">

              {/* EYEBROW */}

              <div className="mb-7 flex items-center gap-3 text-[9px] font-black tracking-[0.28em] text-[#F5E900]">

                <span className="h-2 w-2 bg-[#F5E900]" />

                NOT AFFILIATED WITH DANGOTE INDUSTRIES.

                <span className="text-white/70">
                  just vibes.
                </span>

              </div>

              {/* HEADLINE */}

              <h1 className="max-w-[700px] text-[clamp(4.5rem,8vw,9rem)] font-black uppercase leading-[0.76] tracking-[-0.09em]">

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

              {/* VIBE */}

              <p className="mt-8 flex items-center gap-0 text-[9px] font-black uppercase tracking-[0.18em] text-[#F5E900]">

                <span>
                  100% VIBES
                </span>

                <span className="mx-2 text-white/50">
                  |
                </span>

                <span>
                  0% CHILL
                </span>

                <span className="mx-2 text-white/50">
                  |
                </span>

                <span className="flex items-center gap-1">
                  <span className="text-xl font-black leading-none">
                    ∞
                  </span>

                  <span>
                    POTENTIAL
                  </span>
                </span>

              </p>

              {/* EARLY ACCESS STATUS */}

              <div className="mt-7 flex items-center gap-3 text-[9px] font-black tracking-[0.18em] text-white">

                <span className="h-2 w-2 animate-pulse bg-[#F5E900]" />

                EARLY ACCESS IS OPEN

                <span className="text-white/40">
                  /
                </span>

                CLOSES OCTOBER 13

              </div>

              {/* BUTTONS */}

              <div className="mt-7 flex flex-wrap gap-3">

                <YellowButton href="#early-access">
                  APPLY FOR EARLY ACCESS
                </YellowButton>

                <a
                  href="#ipo"
                  className="inline-flex items-center gap-3 border border-white/40 px-6 py-4 text-[10px] font-black tracking-[0.12em] text-white transition hover:bg-white hover:text-[#003B73]"
                >
                  EXPLORE $DNGT

                  <ArrowDownRight
                    size={15}
                  />
                </a>

              </div>

            </div>

            {/* DESKTOP METRICS */}

            <div className="absolute bottom-0 right-8 z-20 grid grid-cols-2 border-l border-t border-white/20 bg-[#003B73]/20 backdrop-blur-sm">

              <div className="border-r border-white/20 px-8 py-6">

                <div className="text-[8px] font-black tracking-[0.2em] text-white/50">
                  PROPOSED PRICE
                </div>

                <div className="mt-2 text-3xl font-black text-[#F5E900]">
                  ₦5.25
                </div>

              </div>

              <div className="px-8 py-6">

                <div className="text-[8px] font-black tracking-[0.2em] text-white/50">
                  MEME IPO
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

              <p className="mt-5 flex items-center text-[8px] font-black uppercase tracking-[0.22em] text-[#F5E900]">

                <span>
                  100% VIBES
                </span>

                <span className="mx-1.5 text-white/50">
                  |
                </span>

                <span>
                  0% CHILL
                </span>

                <span className="mx-1.5 text-white/50">
                  |
                </span>

                <span className="flex items-center gap-1">
                  <span className="text-lg font-black leading-none">
                    ∞
                  </span>

                  <span>
                    POTENTIAL
                  </span>
                </span>

              </p>

              <div className="mt-5 flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.16em] text-white">

                <span className="h-1.5 w-1.5 animate-pulse bg-[#F5E900]" />

                EARLY ACCESS OPEN

                <span className="text-white/40">
                  /
                </span>

                OCTOBER 13

              </div>

              <div className="mt-6 flex flex-wrap gap-2">

                <YellowButton href="#early-access">
                  APPLY FOR ACCESS
                </YellowButton>

                <a
                  href="#ipo"
                  className="inline-flex items-center gap-2 border border-white/40 px-5 py-4 text-[9px] font-black tracking-[0.1em] text-white transition hover:bg-white hover:text-[#003B73]"
                >
                  EXPLORE

                  <ArrowDownRight
                    size={14}
                  />
                </a>

              </div>

              <div className="mt-7 grid grid-cols-2 border-t border-white/20">

                <div className="border-r border-white/20 py-4 pr-5">

                  <div className="text-[7px] font-black tracking-[0.18em] text-white/40">
                    PROPOSED PRICE
                  </div>

                  <div className="mt-1 text-2xl font-black text-[#F5E900]">
                    ₦5.25
                  </div>

                </div>

                <div className="py-4 pl-5">

                  <div className="text-[7px] font-black tracking-[0.18em] text-white/40">
                    MEME IPO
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

        <div className="flex min-w-max animate-[marquee_28s_linear_infinite]">

          {[...tickerItems, ...tickerItems].map(
            (item, index) => (
              <div
                key={`${item}-${index}`}
                className="flex items-center gap-5 border-r border-[#003B73]/15 px-7 py-4"
              >
                <Sparkles size={12} />

                <span className="text-[9px] font-black tracking-[0.2em]">
                  {item}
                </span>
              </div>
            )
          )}

        </div>

      </div>

      {/* ============================================================
          OCTOBER 13 COUNTDOWN
      ============================================================ */}

      <section className="bg-[#F5E900] text-[#003B73]">

        <div className="mx-auto max-w-[1500px] px-5 py-10 md:px-8">

          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">

            <div>

              <div className="flex items-center gap-3 text-[9px] font-black tracking-[0.2em]">

                <Clock3 size={15} />

                EARLY ACCESS WINDOW

              </div>

              <h2 className="mt-3 text-3xl font-black tracking-[-0.05em] md:text-5xl">

                CLOSES
                <br className="sm:hidden" />
                {" "}
                OCTOBER 13.

              </h2>

              <p className="mt-3 max-w-md text-xs font-bold leading-6 text-[#003B73]/55">

                The early-access window runs toward October 13.
                After the window closes, the project moves into
                allocation, settlement and the next launch stage,
                subject to the required legal and operational setup.

              </p>

            </div>

            <div className="border-2 border-[#003B73] bg-white p-5 md:p-7">

              <div className="mb-5 flex items-center justify-between">

                <span className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/45">
                  TIME REMAINING
                </span>

                <span className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/40">
                  13 OCT 2026
                </span>

              </div>

              <div className="grid grid-cols-4">

                {[
                  [
                    "DAYS",
                    countdown.days,
                  ],
                  [
                    "HOURS",
                    countdown.hours,
                  ],
                  [
                    "MINUTES",
                    countdown.minutes,
                  ],
                  [
                    "SECONDS",
                    countdown.seconds,
                  ],
                ].map(
                  ([label, value]) => (
                    <div
                      key={String(label)}
                      className="border-l border-[#003B73]/10 pl-3 first:border-l-0 first:pl-0 md:pl-5"
                    >

                      <div className="text-[clamp(1.8rem,5vw,4rem)] font-black leading-none tracking-[-0.08em]">
                        {String(
                          value
                        ).padStart(2, "0")}
                      </div>

                      <div className="mt-2 text-[7px] font-black tracking-[0.16em] text-[#003B73]/40">
                        {label}
                      </div>

                    </div>
                  )
                )}

              </div>

              <div className="mt-6 h-1 overflow-hidden bg-[#003B73]/10">

                <div className="h-full w-full origin-left bg-[#F5E900]" />

              </div>

            </div>

          </div>

        </div>

      </section>


            {/* ============================================================
          THE IPO
      ============================================================ */}

      <section
        id="ipo"
        className="mx-auto max-w-[1500px] px-5 py-24 md:px-8 lg:py-32"
      >
        <Label>01 / THE IPO</Label>

        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">

          {/* ==========================================================
              HEADLINE
          ========================================================== */}

          <div>

            <h2
              data-reveal
              className="max-w-3xl text-5xl font-black leading-[0.82] tracking-[-0.08em] text-[#003B73] md:text-7xl lg:text-8xl"
            >
              NIGERIANS
              <br />
              PROMOTED
              <br />
              THEMSELVES TO
              <br />
              <span className="text-[#0057A8]">
                MANAGEMENT.
              </span>
            </h2>

            <p className="mt-8 max-w-md text-base font-medium leading-7 text-black/50">
              The IPO dropped.
              <br />
              Nigerians saw shares.
              <br />
              Nigerians saw opportunity.
              <br />
              Nigerians saw themselves on the board.
            </p>

            {/* EARLY ACCESS CALLOUT */}

            <div
              data-reveal
              className="mt-10 border-l-4 border-[#F5E900] bg-[#003B73] p-6 text-white"
            >

              <div className="flex items-center gap-3 text-[9px] font-black tracking-[0.2em] text-[#F5E900]">
                <span className="h-2 w-2 animate-pulse bg-[#F5E900]" />

                EARLY ACCESS IS OPEN
              </div>

              <h3 className="mt-4 text-2xl font-black tracking-[-0.04em] md:text-3xl">
                THIS IS NOT A WAITLIST.
              </h3>

              <p className="mt-4 text-sm leading-6 text-white/60">
                DNGT is opening its early-access phase ahead of
                the October 13 transition. Review the proposed
                terms, understand the allocation model and enter
                the application flow.
              </p>

              <a
                href="#early-access"
                className="mt-6 inline-flex items-center gap-3 bg-[#F5E900] px-5 py-4 text-[9px] font-black tracking-[0.12em] text-[#003B73] transition hover:-translate-y-1"
              >
                APPLY FOR EARLY ACCESS

                <ArrowRight size={14} />
              </a>

            </div>

          </div>

          {/* ==========================================================
              TWEET COLLAGE
          ========================================================== */}

          <div className="relative h-[620px] sm:h-[700px] lg:h-[620px]">

            {/* BIG TWEET */}

            <div
              data-reveal
              className="absolute left-[8%] top-0 z-10 w-[72%] rotate-[-2deg] transition duration-300 hover:z-30 hover:rotate-0"
            >
              <Image
                src="/tweet-call.png"
                loading="lazy"
                alt="Tweet about calling Dangote about the refinery"
                width={900}
                height={900}
                className="w-full rounded-2xl border border-black/10 shadow-2xl"
              />
            </div>

            {/* BUSINESS PARTNER */}

            <div
              data-reveal
              className="absolute right-0 top-[18%] z-20 w-[48%] rotate-[4deg] transition duration-300 hover:z-30 hover:rotate-0"
            >
              <Image
                src="/tweet-business-partner.png"
                loading="lazy"
                alt="Tweet about being Dangote business partners"
                width={700}
                height={700}
                className="w-full rounded-2xl border border-black/10 shadow-xl"
              />
            </div>

            {/* SALT */}

            <div
              data-reveal
              className="absolute bottom-[5%] left-0 z-20 w-[48%] rotate-[-4deg] transition duration-300 hover:z-30 hover:rotate-0"
            >
              <Image
                src="/tweet-salt.png"
                loading="lazy"
                alt="Tweet about buying Dangote salt"
                width={700}
                height={700}
                className="w-full rounded-2xl border border-black/10 shadow-xl"
              />
            </div>

            {/* WRONG GENERATION */}

            <div
              data-reveal
              className="absolute bottom-0 right-[8%] z-10 w-[58%] rotate-[2deg] transition duration-300 hover:z-30 hover:rotate-0"
            >
              <Image
                src="/tweet-wrong-generation.png"
                loading="lazy"
                alt="Tweet about Dangote selling shares to the wrong generation"
                width={900}
                height={900}
                className="w-full rounded-2xl border border-black/10 shadow-2xl"
              />
            </div>

          </div>
        </div>

        {/* ==========================================================
            DNGT EXPLANATION
        ========================================================== */}

        <div className="mt-16 grid gap-10 border-t-2 border-[#003B73] pt-8 lg:grid-cols-[1fr_auto] lg:items-end">

          <div>

            <p
              data-reveal
              className="text-2xl font-black tracking-[-0.04em] text-[#003B73] md:text-4xl"
            >
              WE SAW WHAT YOU PEOPLE WERE DOING.
            </p>

            <p className="mt-4 max-w-2xl text-base font-medium leading-7 text-black/50">
              $DNGT is an independent meme-token project inspired
              by the Dangote Refinery IPO moment and Nigerian
              internet culture.
            </p>

            <p className="mt-4 max-w-2xl text-sm font-bold leading-6 text-[#003B73]/55">
              It is not a Dangote Refinery share, not issued by
              Dangote and not affiliated with Dangote Industries.
            </p>

          </div>

          {/* ========================================================
              KEY NUMBERS
          ======================================================== */}

          <div className="grid grid-cols-3 gap-6 lg:min-w-[430px]">

            <Metric
              value="4.1B"
              label="TOTAL SUPPLY"
            />

            <Metric
              value="2B"
              label="EARLY ACCESS ALLOCATION"
            />

            <Metric
              value="₦5.25"
              label="PROPOSED EARLY PRICE"
            />

          </div>

        </div>

        {/* ==========================================================
            WHAT EARLY ACCESS ACTUALLY MEANS
        ========================================================== */}

        <div
          data-reveal
          className="mt-16 grid gap-px border border-[#003B73]/10 bg-[#003B73]/10 md:grid-cols-3"
        >

          <div className="bg-[#F7F9FB] p-7 md:p-8">

            <div className="text-[9px] font-black tracking-[0.2em] text-[#0057A8]">
              01
            </div>

            <h3 className="mt-8 text-2xl font-black tracking-[-0.04em] text-[#003B73]">
              ENTER
            </h3>

            <p className="mt-4 text-sm leading-6 text-black/50">
              Enter the DNGT early-access application flow and
              review the proposed offering information.
            </p>

          </div>

          <div className="bg-[#F7F9FB] p-7 md:p-8">

            <div className="text-[9px] font-black tracking-[0.2em] text-[#0057A8]">
              02
            </div>

            <h3 className="mt-8 text-2xl font-black tracking-[-0.04em] text-[#003B73]">
              ALLOCATE
            </h3>

            <p className="mt-4 text-sm leading-6 text-black/50">
              The proposed early-access allocation is capped at
              2B $DNGT. If demand exceeds the allocation, the
              allocation model determines each participant&apos;s
              proportion.
            </p>

          </div>

          <div className="bg-[#F7F9FB] p-7 md:p-8">

            <div className="text-[9px] font-black tracking-[0.2em] text-[#0057A8]">
              03
            </div>

            <h3 className="mt-8 text-2xl font-black tracking-[-0.04em] text-[#003B73]">
              TRANSITION
            </h3>

            <p className="mt-4 text-sm leading-6 text-black/50">
              October 13 closes the early-access window. The
              project then moves toward allocation, settlement
              and the next launch stage, subject to the required
              legal and operational setup.
            </p>

          </div>

        </div>

        {/* ==========================================================
            BOTTOM SIGNAL
        ========================================================== */}

        <div
          data-reveal
          className="mt-10 flex flex-col justify-between gap-5 border-t border-[#003B73]/15 pt-6 sm:flex-row sm:items-center"
        >

          <div className="flex items-center gap-3">

            <ShieldCheck
              size={16}
              className="text-[#0057A8]"
            />

            <span className="text-[9px] font-black tracking-[0.14em] text-[#003B73]/50">
              INDEPENDENT PROJECT / CLEAR DISCLOSURE
            </span>

          </div>

          <a
            href="#early-access"
            className="group inline-flex items-center gap-3 text-[9px] font-black tracking-[0.14em] text-[#003B73]"
          >
            SEE EARLY ACCESS

            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
            />
          </a>

        </div>

      </section>



            {/* ============================================================
          HOW IT WORKS
      ============================================================ */}

      <section
        id="how"
        className="bg-[#0057A8] text-white"
      >
        <div className="mx-auto max-w-[1500px] px-5 py-28 md:px-8 lg:py-40">

          <Label>02 / HOW IT WORKS</Label>

          <div className="grid gap-14 lg:grid-cols-[0.7fr_1.3fr]">

            {/* ========================================================
                LEFT
            ======================================================== */}

            <div>

              <h2
                data-reveal
                className="text-5xl font-black leading-[0.82] tracking-[-0.08em] md:text-7xl lg:text-8xl"
              >
                THREE
                <br />
                STEPS.
                <br />

                <span className="text-[#F5E900]">
                  NO MBA.
                </span>
              </h2>

              <p className="mt-8 max-w-sm text-base font-medium leading-7 text-white/60">
                We took the complicated parts of an offering
                and made them easier to understand.
                <br />
                <br />
                Because if your mother can understand it,
                you have done your job.
              </p>

              {/* IMPORTANT STATUS */}

              <div
                data-reveal
                className="mt-10 border border-white/20 bg-[#003B73]/30 p-5"
              >

                <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.2em] text-[#F5E900]">

                  <span className="h-2 w-2 animate-pulse bg-[#F5E900]" />

                  EARLY ACCESS

                </div>

                <p className="mt-4 text-sm font-bold leading-6 text-white/65">
                  The current phase is early access.
                  October 13 marks the close of this window
                  and the transition toward allocation and
                  settlement.
                </p>

              </div>

            </div>

            {/* ========================================================
                THREE STEPS
            ======================================================== */}

            <div className="grid border border-white/20 md:grid-cols-3">

              {/* STEP 01 */}

              <NumberCard
                number="01"
                title="REQUEST"
              >
                Choose how many $DNGT tokens you want to
                request during the early-access offering.

                <br />
                <br />

                Simple.

                <br />

                You say:

                <br />

                <span className="font-black text-white">
                  “I want this much.”
                </span>
              </NumberCard>

              {/* STEP 02 */}

              <NumberCard
                number="02"
                title="ALLOCATE"
              >
                The early-access allocation is capped at
                2 billion tokens.

                <br />
                <br />

                If demand exceeds the available allocation,
                participants receive a proportional allocation
                instead of everything they requested.
              </NumberCard>

              {/* STEP 03 */}

              <NumberCard
                number="03"
                title="TRANSITION"
              >
                October 13 closes the early-access window.

                <br />
                <br />

                The project then moves toward allocation,
                settlement and the next launch stage, subject
                to the required legal and operational setup.
              </NumberCard>

            </div>

          </div>

          {/* ==========================================================
              SIMPLE VERSION
          ========================================================== */}

          <div className="mt-16 border-t border-white/20 pt-8">

            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

              <div>

                <div className="text-[9px] font-black tracking-[0.2em] text-[#F5E900]">
                  THE SIMPLE VERSION
                </div>

                <p className="mt-3 text-xl font-black tracking-[-0.03em] md:text-2xl">
                  YOU REQUEST.
                  <br className="sm:hidden" />
                  {" "}
                  WE CALCULATE.
                  <br className="sm:hidden" />
                  {" "}
                  YOU GET YOUR ALLOCATION.
                </p>

              </div>

              <div className="max-w-sm text-[9px] font-black leading-5 tracking-[0.12em] text-white/40">
                ALLOCATION EXAMPLES ARE SIMULATIONS.
                ACTUAL TERMS, ELIGIBILITY, ACCEPTANCE,
                SETTLEMENT AND LAUNCH DEPEND ON THE FINAL
                OFFERING STRUCTURE.
              </div>

            </div>

          </div>

          {/* ==========================================================
              PROCESS LINE
          ========================================================== */}

          <div
            data-reveal
            className="mt-12 grid border border-white/20 sm:grid-cols-4"
          >

            <div className="border-b border-white/20 p-5 sm:border-b-0 sm:border-r">
              <div className="text-[8px] font-black tracking-[0.18em] text-white/35">
                NOW
              </div>

              <div className="mt-3 text-sm font-black">
                EARLY ACCESS
              </div>
            </div>

            <div className="border-b border-white/20 p-5 sm:border-b-0 sm:border-r">
              <div className="text-[8px] font-black tracking-[0.18em] text-white/35">
                OCT 13
              </div>

              <div className="mt-3 text-sm font-black text-[#F5E900]">
                WINDOW CLOSES
              </div>
            </div>

            <div className="border-b border-white/20 p-5 sm:border-b-0 sm:border-r">
              <div className="text-[8px] font-black tracking-[0.18em] text-white/35">
                NEXT
              </div>

              <div className="mt-3 text-sm font-black">
                ALLOCATION
              </div>
            </div>

            <div className="p-5">
              <div className="text-[8px] font-black tracking-[0.18em] text-white/35">
                AFTER
              </div>

              <div className="mt-3 text-sm font-black">
                SETTLEMENT / LAUNCH
              </div>
            </div>

          </div>

        </div>
      </section>


            {/* ============================================================
          THE NUMBERS
      ============================================================ */}

      <section
        id="numbers"
        className="overflow-hidden bg-[#F4F4F0]"
      >
        <div className="mx-auto max-w-[1500px] px-5 py-24 md:px-8 lg:py-32">

          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">

            <div>

              <div
                data-reveal
                className="text-[clamp(8rem,22vw,20rem)] font-black leading-[0.65] tracking-[-0.12em] text-[#003B73]"
              >
                {animatedNumber.toFixed(1)}
              </div>

              <div className="mt-6 text-sm font-black tracking-[0.25em] text-[#0057A8]">
                BILLION $DNGT TOKENS
              </div>

            </div>

            <div className="max-w-md">

              <p
                data-reveal
                className="text-2xl font-black leading-tight tracking-[-0.04em] text-[#003B73] md:text-3xl"
              >
                YES.
                <br />
                THAT&apos;S A LOT OF TOKENS.
              </p>

              <p className="mt-5 text-base font-medium leading-7 text-black/45">
                4.1 billion is the proposed total supply.
                <br />
                2 billion are proposed for the Meme IPO.
                <br />
                <br />
                Why 4.1 billion?
                <br />
                Because the Dangote IPO has 4.1 billion shares.
                <br />
                <br />
                We saw the number and thought:
                {" "}
                <span className="font-black text-[#003B73]">
                  why not?
                </span>
              </p>

            </div>

          </div>

          {/* KEY NUMBERS */}

          <div className="mt-16 grid gap-px border border-[#003B73]/15 bg-[#003B73]/15 md:grid-cols-3">

            <div className="bg-white p-7 md:p-10">

              <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                TOTAL SUPPLY
              </div>

              <div className="mt-5 text-5xl font-black tracking-[-0.08em] text-[#003B73] md:text-7xl">
                4.1B
              </div>

              <p className="mt-4 text-sm leading-6 text-black/45">
                Proposed total $DNGT token supply.
              </p>

            </div>

            <div className="bg-white p-7 md:p-10">

              <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                EARLY ACCESS ALLOCATION
              </div>

              <div className="mt-5 text-5xl font-black tracking-[-0.08em] text-[#003B73] md:text-7xl">
                2B
              </div>

              <p className="mt-4 text-sm leading-6 text-black/45">
                Proposed maximum allocation for the Meme IPO
                early-access phase.
              </p>

            </div>

            <div className="bg-[#F5E900] p-7 md:p-10">

              <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/50">
                PROPOSED EARLY PRICE
              </div>

              <div className="mt-5 text-5xl font-black tracking-[-0.08em] text-[#003B73] md:text-7xl">
                ₦5.25
              </div>

              <p className="mt-4 text-sm leading-6 text-[#003B73]/55">
                Proposed early-access price per $DNGT token.
              </p>

            </div>

          </div>

          <div className="mt-12 border-t-2 border-[#003B73] pt-5">

            <div className="flex flex-col gap-3 text-[9px] font-black tracking-[0.18em] text-[#003B73]/45 md:flex-row md:items-center md:justify-between">

              <span>
                4.1B TOTAL SUPPLY
              </span>

              <span>
                2B EARLY ACCESS ALLOCATION
              </span>

              <span>
                ₦5.25 PROPOSED PRICE
              </span>

              <span>
                INDEPENDENT PROJECT
              </span>

            </div>

          </div>

        </div>
      </section>


      {/* ============================================================
          ALLOCATION
      ============================================================ */}

      <section
        id="allocation"
        className="bg-[#003B73] text-white"
      >
        <div className="mx-auto max-w-[1500px] px-5 py-28 md:px-8 lg:py-40">

          <Label>04 / ALLOCATION</Label>

          <div className="grid gap-14 lg:grid-cols-[0.65fr_1.35fr]">

            {/* LEFT */}

            <div>

              <h2
                data-reveal
                className="text-5xl font-black leading-[0.82] tracking-[-0.08em] md:text-7xl lg:text-8xl"
              >
                TOO MANY
                <br />
                PEOPLE
                <br />

                <span className="text-[#F5E900]">
                  WANT IN.
                </span>
              </h2>

              <p className="mt-8 max-w-md text-base leading-7 text-white/55">
                There are 2 billion tokens in the proposed
                early-access allocation.
                <br />
                <br />
                If people request more than that, everyone
                cannot receive everything they requested.
                <br />
                <br />
                That is oversubscription.
                <br />
                <br />

                <span className="font-black text-white">
                  Nigerians call it:
                  “everybody calm down.”
                </span>
              </p>

              <div
                data-reveal
                className="mt-8 border-l-2 border-[#F5E900] pl-5"
              >

                <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                  THE RULE
                </div>

                <p className="mt-3 text-sm font-bold leading-6 text-white/60">
                  More demand does not create more tokens.
                  The proposed allocation stays capped at 2B.
                </p>

              </div>

            </div>

            {/* SIMULATOR */}

            <div className="bg-white p-7 text-[#003B73] md:p-10">

              <div className="flex items-start justify-between border-b border-[#003B73]/10 pb-6">

                <div>

                  <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/45">
                    ALLOCATION SIMULATOR
                  </div>

                  <div className="mt-3 text-3xl font-black tracking-[-0.05em]">
                    {oversubscription.toFixed(2)}x
                  </div>

                  <div className="mt-1 text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
                    HYPOTHETICAL OVERSUBSCRIPTION
                  </div>

                </div>

                <div className="border border-[#003B73]/10 px-3 py-2 text-[8px] font-black tracking-[0.15em]">
                  DEMO
                </div>

              </div>

              {/* REQUESTED */}

              <div className="mt-8">

                <div className="flex items-end justify-between gap-5">

                  <div>

                    <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                      TOKENS REQUESTED
                    </div>

                    <div className="mt-2 text-4xl font-black tracking-[-0.06em] md:text-5xl">
                      {requested.toLocaleString()}
                    </div>

                  </div>

                  <div className="text-right">

                    <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                      AVAILABLE
                    </div>

                    <div className="mt-2 text-xl font-black">
                      2,000,000,000
                    </div>

                  </div>

                </div>

                {/* SLIDER */}

                <div className="mt-8">

                  <input
                    type="range"
                    min="100000000"
                    max="20000000000"
                    step="100000000"
                    value={requested}
                    onChange={(event) =>
                      setRequested(
                        Number(event.target.value)
                      )
                    }
                    className="h-2 w-full cursor-pointer appearance-none bg-[#003B73]/10 accent-[#F5E900]"
                    aria-label="Tokens requested"
                  />

                  <div className="mt-3 flex justify-between text-[7px] font-black tracking-[0.15em] text-[#003B73]/35">
                    <span>100M</span>
                    <span>20B</span>
                  </div>

                </div>

              </div>

              {/* RESULTS */}

              <div className="mt-10 grid gap-px border border-[#003B73]/10 bg-[#003B73]/10 sm:grid-cols-3">

                <div className="bg-[#F7F9FB] p-5">

                  <div className="text-[7px] font-black tracking-[0.16em] text-[#003B73]/40">
                    ALLOCATION RATE
                  </div>

                  <div className="mt-3 text-2xl font-black">
                    {(allocationRate * 100).toFixed(1)}%
                  </div>

                </div>

                <div className="bg-[#F7F9FB] p-5">

                  <div className="text-[7px] font-black tracking-[0.16em] text-[#003B73]/40">
                    YOUR ALLOCATION
                  </div>

                  <div className="mt-3 text-2xl font-black">
                    {Math.floor(
                      requested * allocationRate
                    ).toLocaleString()}
                  </div>

                </div>

                <div className="bg-[#F7F9FB] p-5">

                  <div className="text-[7px] font-black tracking-[0.16em] text-[#003B73]/40">
                    REFUND RATE
                  </div>

                  <div className="mt-3 text-2xl font-black">
                    {(refundRate * 100).toFixed(1)}%
                  </div>

                </div>

              </div>

              {/* EXPLANATION */}

              <div className="mt-8 border-t border-[#003B73]/10 pt-6">

                <div className="flex items-start gap-4">

                  <BarChart3
                    size={18}
                    className="mt-1 shrink-0 text-[#0057A8]"
                  />

                  <p className="text-sm font-medium leading-6 text-black/50">

                    {requested <= available ? (
                      <>
                        In this example, requested tokens are
                        within the proposed 2B allocation, so the
                        hypothetical allocation rate is 100%.
                      </>
                    ) : (
                      <>
                        Demand is above the proposed 2B allocation.
                        In this example, the requested amount is
                        reduced proportionally.
                      </>
                    )}

                  </p>

                </div>

              </div>

              <div className="mt-8 bg-[#F5E900] p-5">

                <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/55">
                  IMPORTANT
                </div>

                <p className="mt-2 text-xs font-bold leading-5 text-[#003B73]/65">
                  This is a simulation only. It demonstrates the
                  proposed allocation mechanism and does not itself
                  constitute an offer or guarantee of allocation.
                </p>

              </div>

            </div>

          </div>

        </div>
      </section>


      {/* ============================================================
          TREASURY
      ============================================================ */}

      <section
        id="treasury"
        className="bg-[#F5E900] text-[#003B73]"
      >
        <div className="mx-auto max-w-[1500px] px-5 py-28 md:px-8 lg:py-40">

          <Label>05 / TREASURY</Label>

          <div className="grid gap-14 lg:grid-cols-[0.75fr_1.25fr]">

            {/* LEFT */}

            <div>

              <h2
                data-reveal
                className="text-5xl font-black leading-[0.82] tracking-[-0.08em] md:text-7xl lg:text-8xl"
              >
                WHERE
                <br />
                DOES THE
                <br />

                <span className="text-[#0057A8]">
                  MONEY GO?
                </span>
              </h2>

              <p className="mt-8 max-w-md text-base font-medium leading-7 text-[#003B73]/55">
                The proposed treasury model gives every major
                allocation a visible destination.
                <br />
                <br />
                No mystery bucket.
                <br />
                No “we&apos;ll figure it out later.”
                <br />
                <br />

                Every percentage is proposed and subject to the
                final offering structure.
              </p>

              <div
                data-reveal
                className="mt-8 flex items-center gap-3 border border-[#003B73]/15 bg-white/50 p-5"
              >

                <ShieldCheck
                  size={18}
                  className="shrink-0 text-[#0057A8]"
                />

                <p className="text-[9px] font-black leading-5 tracking-[0.08em] text-[#003B73]/55">
                  PUBLIC ALLOCATION.
                  <br />
                  CLEAR DESTINATIONS.
                  <br />
                  VERIFIABLE RECORDS.
                </p>

              </div>

            </div>

            {/* RIGHT */}

            <div className="bg-white p-7 md:p-10">

              <div className="flex items-center justify-between border-b border-[#003B73]/10 pb-6">

                <div>

                  <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                    PROPOSED ALLOCATION MODEL
                  </div>

                  <div className="mt-2 text-3xl font-black tracking-[-0.05em]">
                    100%
                  </div>

                </div>

                <div className="text-right text-[8px] font-black tracking-[0.16em] text-[#003B73]/35">
                  DNGT
                  <br />
                  TREASURY
                </div>

              </div>

              <div className="mt-8 space-y-7">

                {treasury.map(
                  ([percentage, label], index) => (
                    <div
                      key={label}
                      data-reveal
                    >

                      <div className="flex items-end justify-between gap-5">

                        <div className="flex items-center gap-4">

                          <span className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/30">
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
                          className="h-full origin-left bg-[#003B73] transition-transform duration-1000 ease-out"
                          style={{
                            width: percentage,
                          }}
                        />

                      </div>

                    </div>
                  )
                )}

              </div>

              {/* TREASURY NOTE */}

              <div className="mt-10 border-t border-[#003B73]/10 pt-6">

                <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                  HOW TO READ THIS
                </div>

                <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-black/45">
                  These percentages describe the current proposed
                  model. They are not a statement that these funds
                  have already been collected or deployed.
                  Final allocations should be disclosed before
                  any applicable offering proceeds are accepted.
                </p>

              </div>

            </div>

          </div>

          {/* BOTTOM STRIP */}

          <div
            data-reveal
            className="mt-12 grid border-2 border-[#003B73] sm:grid-cols-3"
          >

            <div className="border-b border-[#003B73] p-5 sm:border-b-0 sm:border-r">

              <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                20%
              </div>

              <div className="mt-2 text-xs font-black">
                DANGOTE SHARE STRATEGY
              </div>

            </div>

            <div className="border-b border-[#003B73] p-5 sm:border-b-0 sm:border-r">

              <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                25%
              </div>

              <div className="mt-2 text-xs font-black">
                DNGT LIQUIDITY
              </div>

            </div>

            <div className="p-5">

              <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                55%
              </div>

              <div className="mt-2 text-xs font-black">
                TEAM + TREASURY / OPERATIONS
              </div>

            </div>

          </div>

        </div>
      </section>


            {/* ============================================================
          TRANSPARENCY
      ============================================================ */}

      <section
        id="transparency"
        className="bg-white text-[#003B73]"
      >
        <div className="mx-auto max-w-[1500px] px-5 py-28 md:px-8 lg:py-40">

          <Label>06 / TRANSPARENCY</Label>

          <div className="grid gap-14 lg:grid-cols-[0.7fr_1.3fr]">

            {/* LEFT */}

            <div>

              <h2
                data-reveal
                className="text-5xl font-black leading-[0.82] tracking-[-0.08em] md:text-7xl lg:text-8xl"
              >
                NO
                <br />
                TRUST
                <br />

                <span className="text-[#0057A8]">
                  ME BRO.
                </span>
              </h2>

              <p className="mt-8 max-w-md text-base font-medium leading-7 text-black/50">
                If money is involved, people deserve to know
                where it goes.
                <br />
                <br />
                That means showing the numbers, the allocations,
                the movements and the evidence.
              </p>

              <div
                data-reveal
                className="mt-8 border-l-4 border-[#F5E900] bg-[#F4F4F0] p-6"
              >

                <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
                  THE RULE
                </div>

                <p className="mt-3 text-sm font-black leading-6">
                  LESS “TRUST ME BRO.”
                  <br />
                  MORE “HERE&apos;S THE RECEIPT.”
                </p>

              </div>

            </div>

            {/* RIGHT */}

            <div>

              <div className="grid gap-px border border-[#003B73]/10 bg-[#003B73]/10 md:grid-cols-2">

                <TerminalBox
                  label="PROJECT STATUS"
                  value="EARLY ACCESS"
                />

                <TerminalBox
                  label="PROPOSED PRICE"
                  value="₦5.25"
                />

                <TerminalBox
                  label="PROPOSED IPO ALLOCATION"
                  value="2,000,000,000"
                />

                <TerminalBox
                  label="TOTAL SUPPLY"
                  value="4,100,000,000"
                />

              </div>

              {/* RECEIPT SYSTEM */}

              <div
                data-reveal
                className="mt-8 border-2 border-[#003B73] bg-[#F4F4F0] p-7 md:p-9"
              >

                <div className="flex items-center justify-between border-b border-[#003B73]/10 pb-5">

                  <div>

                    <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                      PUBLIC RECORD
                    </div>

                    <div className="mt-2 text-xl font-black tracking-[-0.03em]">
                      DNGT TRANSPARENCY LEDGER
                    </div>

                  </div>

                  <ShieldCheck
                    size={22}
                    className="text-[#0057A8]"
                  />

                </div>

                <div className="mt-6 space-y-4">

                  {[
                    [
                      "01",
                      "OFFERING INFORMATION",
                      "PUBLIC",
                    ],
                    [
                      "02",
                      "ALLOCATION MODEL",
                      "PUBLIC",
                    ],
                    [
                      "03",
                      "TREASURY POLICY",
                      "PUBLIC",
                    ],
                    [
                      "04",
                      "TRANSACTION EVIDENCE",
                      "WHEN EXECUTED",
                    ],
                  ].map(
                    ([number, title, status]) => (
                      <div
                        key={number}
                        className="flex items-center gap-4 border-b border-[#003B73]/10 pb-4"
                      >

                        <span className="text-[8px] font-black text-[#003B73]/30">
                          {number}
                        </span>

                        <span className="flex-1 text-[9px] font-black tracking-[0.08em]">
                          {title}
                        </span>

                        <span className="text-[7px] font-black tracking-[0.14em] text-[#0057A8]">
                          {status}
                        </span>

                      </div>
                    )
                  )}

                </div>

              </div>

              <div className="mt-6 flex flex-wrap gap-3">

                <a
                  href="/transparency"
                  className="inline-flex items-center gap-3 bg-[#003B73] px-6 py-4 text-[9px] font-black tracking-[0.13em] text-white transition hover:bg-[#0057A8]"
                >
                  OPEN TRANSPARENCY

                  <ArrowRight size={14} />
                </a>

                <a
                  href="/treasury"
                  className="inline-flex items-center gap-3 border-2 border-[#003B73] px-6 py-4 text-[9px] font-black tracking-[0.13em] transition hover:bg-[#003B73] hover:text-white"
                >
                  VIEW TREASURY

                  <ArrowUpRight size={14} />
                </a>

              </div>

            </div>

          </div>

        </div>
      </section>


            {/* ============================================================
          EARLY PEOPLE
      ============================================================ */}

      <section
        id="early-people"
        className="bg-[#003B73] text-white"
      >
        <div className="mx-auto max-w-[1500px] px-5 py-28 md:px-8 lg:py-40">

          <Label>07 / EARLY PEOPLE</Label>

          <div className="grid gap-14 lg:grid-cols-[0.75fr_1.25fr]">

            {/* LEFT */}

            <div>

              <h2
                data-reveal
                className="text-5xl font-black leading-[0.82] tracking-[-0.08em] md:text-7xl lg:text-8xl"
              >
                BEING
                <br />
                EARLY
                <br />

                <span className="text-[#F5E900]">
                  COUNTS.
                </span>
              </h2>

              <p className="mt-8 max-w-md text-base leading-7 text-white/55">
                The people who show up early become part of
                the story.
                <br />
                <br />
                DNGT can use community campaigns, referrals,
                participation and future reward programs to
                recognize early contributors.
              </p>

              <div className="mt-8 flex items-center gap-3 text-[8px] font-black tracking-[0.18em] text-[#F5E900]">

                <Sparkles size={15} />

                EARLY ACCESS / COMMUNITY / REWARDS

              </div>

            </div>

            {/* RIGHT */}

            <div className="grid gap-px border border-white/20 bg-white/20 md:grid-cols-2">

              <div
                data-reveal
                className="bg-[#003B73] p-7 transition hover:bg-[#0057A8] md:p-9"
              >

                <div className="text-sm font-black text-[#F5E900]">
                  01
                </div>

                <h3 className="mt-16 text-3xl font-black tracking-[-0.05em]">
                  COMMUNITY
                </h3>

                <p className="mt-5 text-sm leading-6 text-white/50">
                  Join the people building the DNGT community
                  before the next phase.
                </p>

              </div>

              <div
                data-reveal
                className="bg-[#003B73] p-7 transition hover:bg-[#0057A8] md:p-9"
              >

                <div className="text-sm font-black text-[#F5E900]">
                  02
                </div>

                <h3 className="mt-16 text-3xl font-black tracking-[-0.05em]">
                  REFERRALS
                </h3>

                <p className="mt-5 text-sm leading-6 text-white/50">
                  Community referral campaigns can reward
                  qualifying participation under published rules.
                </p>

              </div>

              <div
                data-reveal
                className="bg-[#003B73] p-7 transition hover:bg-[#0057A8] md:p-9"
              >

                <div className="text-sm font-black text-[#F5E900]">
                  03
                </div>

                <h3 className="mt-16 text-3xl font-black tracking-[-0.05em]">
                  REWARDS
                </h3>

                <p className="mt-5 text-sm leading-6 text-white/50">
                  Future reward programs can recognize meaningful
                  community activity and contribution.
                </p>

              </div>

              <div
                data-reveal
                className="bg-[#F5E900] p-7 text-[#003B73] transition hover:bg-[#fff500] md:p-9"
              >

                <div className="text-sm font-black">
                  04
                </div>

                <h3 className="mt-16 text-3xl font-black tracking-[-0.05em]">
                  AIRDROPS
                </h3>

                <p className="mt-5 text-sm leading-6 text-[#003B73]/55">
                  Airdrop opportunities are not currently live.
                  Any future program will have its own published
                  eligibility rules.
                </p>

              </div>

            </div>

          </div>

          {/* COMMUNITY LINE */}

          <div className="mt-16 border-t border-white/20 pt-7">

            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

              <p className="text-xl font-black tracking-[-0.03em] md:text-2xl">
                YOU DON&apos;T HAVE TO BE FIRST.
                <br />
                JUST DON&apos;T BE LAST.
              </p>

              <a
                href="#early-access"
                className="group inline-flex items-center gap-3 bg-[#F5E900] px-6 py-4 text-[9px] font-black tracking-[0.13em] text-[#003B73]"
              >
                GET EARLY ACCESS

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
          EARLY ACCESS
      ============================================================ */}

      <section
        id="early-access"
        className="bg-[#F5E900] text-[#003B73]"
      >
        <div className="mx-auto max-w-[1500px] px-5 py-28 md:px-8 lg:py-40">

          <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">

            {/* LEFT */}

            <div>

              <div className="flex items-center gap-3 text-[9px] font-black tracking-[0.2em]">

                <span className="h-2 w-2 animate-pulse bg-[#003B73]" />

                EARLY ACCESS IS OPEN

              </div>

              <h2
                data-reveal
                className="mt-7 text-6xl font-black leading-[0.72] tracking-[-0.09em] md:text-8xl"
              >
                THIS ISN&apos;T
                <br />
                A
                <br />

                <span className="text-[#0057A8]">
                  WAITLIST.
                </span>
              </h2>

              <p className="mt-8 max-w-lg text-base font-medium leading-7 text-[#003B73]/55">
                You are entering DNGT&apos;s early-access phase.
                Review the proposed terms, understand the allocation
                model and complete the application flow.
                <br />
                <br />
                The early-access window closes October 13, 2026.
              </p>

            </div>

            {/* RIGHT */}

            <div
              data-reveal
              className="border-2 border-[#003B73] bg-white p-7 md:p-10"
            >

              {/* HEADER */}

              <div className="flex items-start justify-between border-b border-[#003B73]/10 pb-6">

                <div>

                  <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                    DNGT EARLY ACCESS
                  </div>

                  <div className="mt-3 text-3xl font-black tracking-[-0.05em]">
                    APPLY NOW
                  </div>

                </div>

                <ShieldCheck
                  size={22}
                  className="text-[#0057A8]"
                />

              </div>

              {/* COUNTDOWN */}

              <div className="mt-7">

                <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                  EARLY ACCESS CLOSES
                </div>

                <div className="mt-4 grid grid-cols-4 border-y border-[#003B73]/10 py-5">

                  {[
                    [
                      "DAYS",
                      countdown.days,
                    ],
                    [
                      "HOURS",
                      countdown.hours,
                    ],
                    [
                      "MINUTES",
                      countdown.minutes,
                    ],
                    [
                      "SECONDS",
                      countdown.seconds,
                    ],
                  ].map(
                    ([label, value]) => (
                      <div
                        key={String(label)}
                        className="border-l border-[#003B73]/10 pl-3 first:border-l-0 first:pl-0 md:pl-5"
                      >

                        <div className="text-[clamp(1.7rem,5vw,3.5rem)] font-black leading-none tracking-[-0.08em]">
                          {String(
                            value
                          ).padStart(2, "0")}
                        </div>

                        <div className="mt-2 text-[7px] font-black tracking-[0.15em] text-[#003B73]/35">
                          {label}
                        </div>

                      </div>
                    )
                  )}

                </div>

              </div>

              {/* OFFER DETAILS */}

              <div className="mt-7 grid gap-px border border-[#003B73]/10 bg-[#003B73]/10 sm:grid-cols-2">

                <div className="bg-[#F7F9FB] p-5">

                  <div className="text-[7px] font-black tracking-[0.16em] text-[#003B73]/40">
                    PROPOSED PRICE
                  </div>

                  <div className="mt-2 text-3xl font-black tracking-[-0.06em]">
                    ₦5.25
                  </div>

                </div>

                <div className="bg-[#F7F9FB] p-5">

                  <div className="text-[7px] font-black tracking-[0.16em] text-[#003B73]/40">
                    PROPOSED ALLOCATION
                  </div>

                  <div className="mt-2 text-3xl font-black tracking-[-0.06em]">
                    2B
                  </div>

                </div>

              </div>

              {/* PROCESS */}

              <div className="mt-7 space-y-4">

                {[
                  "REVIEW THE EARLY-ACCESS INFORMATION",
                  "ENTER THE APPLICATION FLOW",
                  "COMPLETE ELIGIBILITY STEPS WHEN REQUIRED",
                  "TRACK YOUR APPLICATION / ALLOCATION STATUS",
                ].map(
                  (item, index) => (
                    <div
                      key={item}
                      className="flex items-center gap-4 border-b border-[#003B73]/10 pb-4"
                    >

                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F5E900] text-[8px] font-black">
                        0{index + 1}
                      </span>

                      <span className="text-[8px] font-black tracking-[0.08em]">
                        {item}
                      </span>

                    </div>
                  )
                )}

              </div>

              {/* CTA */}

              <a
                href="/application"
                className="group mt-8 flex w-full items-center justify-between bg-[#003B73] px-6 py-5 text-[9px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
              >

                OPEN EARLY ACCESS APPLICATION

                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />

              </a>

              <p className="mt-5 text-[8px] font-bold leading-5 text-[#003B73]/35">
                ₦5.25 and the 2B allocation are proposed figures.
                They are not a guarantee of price, acceptance,
                allocation or future trading value. Final terms
                depend on the applicable offering structure and
                required legal and regulatory steps.
              </p>

            </div>

          </div>

          {/* OCTOBER 13 MESSAGE */}

          <div
            data-reveal
            className="mt-14 flex flex-col gap-5 border-t-2 border-[#003B73] pt-7 md:flex-row md:items-center md:justify-between"
          >

            <div>

              <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/40">
                NEXT MILESTONE
              </div>

              <div className="mt-2 text-2xl font-black tracking-[-0.04em]">
                OCTOBER 13, 2026
              </div>

            </div>

            <div className="max-w-md text-[9px] font-black leading-5 tracking-[0.1em] text-[#003B73]/45">
              EARLY ACCESS CLOSES.
              <br />
              ALLOCATION AND SETTLEMENT FOLLOW,
              SUBJECT TO THE FINAL STRUCTURE.
            </div>

          </div>

        </div>
      </section>


            {/* ============================================================
          LEGAL
      ============================================================ */}

      <section
        id="legal"
        className="border-t border-[#003B73]/10 bg-[#F4F4F0]"
      >
        <div className="mx-auto max-w-[1500px] px-5 py-20 md:px-8">

          <div className="grid gap-10 lg:grid-cols-[0.6fr_1.4fr]">

            <div>

              <Label>LEGAL / DISCLOSURE</Label>

              <h2 className="text-4xl font-black leading-[0.85] tracking-[-0.07em] text-[#003B73] md:text-6xl">
                READ THE
                <br />
                FINE
                <br />
                PRINT.
              </h2>

            </div>

            <div className="max-w-3xl">

              <div className="space-y-5 text-sm font-medium leading-7 text-black/50">

                <p>
                  <strong className="text-[#003B73]">
                    $DNGT is an independent project.
                  </strong>{" "}
                  It is inspired by the Dangote Refinery IPO and
                  Nigerian internet culture. It is not issued by,
                  sponsored by, endorsed by or affiliated with
                  Dangote Industries.
                </p>

                <p>
                  $DNGT is not a Dangote Refinery share and does
                  not represent ownership of Dangote Industries
                  or the Dangote Refinery.
                </p>

                <p>
                  The ₦5.25 proposed price, 2B proposed early-access
                  allocation, treasury percentages and other figures
                  shown on this website are proposed or illustrative
                  unless expressly identified otherwise.
                </p>

                <p>
                  Allocation simulations are examples only. They do
                  not guarantee acceptance, allocation, refunds,
                  returns or future token value.
                </p>

                <p>
                  Any future token offering, solicitation of funds,
                  investment activity, custody, trading arrangement
                  or other regulated activity will be subject to the
                  applicable legal and regulatory requirements and
                  the final structure adopted for the project.
                </p>

              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-2">

                <a
                  href="/ipo"
                  className="flex items-center justify-between border border-[#003B73]/15 bg-white px-5 py-4 text-[8px] font-black tracking-[0.12em] text-[#003B73] transition hover:border-[#003B73]"
                >
                  IPO INFORMATION

                  <ArrowUpRight size={13} />
                </a>

                <a
                  href="/transparency"
                  className="flex items-center justify-between border border-[#003B73]/15 bg-white px-5 py-4 text-[8px] font-black tracking-[0.12em] text-[#003B73] transition hover:border-[#003B73]"
                >
                  TRANSPARENCY

                  <ArrowUpRight size={13} />
                </a>

              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ============================================================
          FOOTER
      ============================================================ */}

      <footer className="bg-[#003B73] text-white">

        <div className="mx-auto max-w-[1500px] px-5 py-14 md:px-8">

          <div className="flex flex-col gap-12">

            {/* TOP */}

            <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">

              <div>

                <Image
                  src="/dngt-footer-logo.png"
                  alt="DNGT"
                  width={150}
                  height={150}
                  loading="lazy"
                  className="h-auto w-[105px] object-contain"
                />

                <p className="mt-5 max-w-xs text-[9px] font-black leading-5 tracking-[0.1em] text-white/35">
                  THE INTERNET GETS AN IPO.
                  <br />
                  INDEPENDENT. INTERNET-NATIVE.
                  <br />
                  NOT AFFILIATED WITH DANGOTE.
                </p>

              </div>

              {/* LINKS */}

              <div className="grid grid-cols-2 gap-x-12 gap-y-4 sm:grid-cols-3">

                {[
                  ["THE IPO", "#ipo"],
                  ["HOW IT WORKS", "#how"],
                  ["ALLOCATION", "#allocation"],
                  ["TREASURY", "#treasury"],
                  ["TRANSPARENCY", "#transparency"],
                  ["EARLY ACCESS", "#early-access"],
                ].map(
                  ([label, href]) => (
                    <a
                      key={label}
                      href={href}
                      className="text-[8px] font-black tracking-[0.14em] text-white/50 transition hover:text-[#F5E900]"
                    >
                      {label}
                    </a>
                  )
                )}

              </div>

            </div>

            {/* BOTTOM */}

            <div className="flex flex-col gap-5 border-t border-white/10 pt-6 md:flex-row md:items-center md:justify-between">

              <div className="text-[7px] font-black tracking-[0.16em] text-white/25">
                © 2026 DNGT. ALL RIGHTS RESERVED.
              </div>

              <div className="flex flex-wrap gap-5">

                <a
                  href="#legal"
                  className="text-[7px] font-black tracking-[0.16em] text-white/30 transition hover:text-white"
                >
                  LEGAL
                </a>

                <a
                  href="/transparency"
                  className="text-[7px] font-black tracking-[0.16em] text-white/30 transition hover:text-white"
                >
                  TRANSPARENCY
                </a>

                <a
                  href="/application"
                  className="text-[7px] font-black tracking-[0.16em] text-[#F5E900] transition hover:text-white"
                >
                  EARLY ACCESS
                </a>

                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new Event("open-cookie-preferences")
                    )
                  }
                  className="text-[7px] font-black tracking-[0.16em] text-white/30 transition hover:text-white"
                >
                  COOKIE PREFERENCES
                </button>

              </div>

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
