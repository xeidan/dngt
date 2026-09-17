"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BarChart3,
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
    <div data-reveal className="border-t-2 border-[#003B73] pt-5">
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
    <div data-reveal className="group border-b border-white/20 p-7 transition hover:bg-[#0057A8] md:border-b-0 md:border-r md:p-10 md:last:border-r-0">
      <div className="flex items-center justify-between">
        <span className="text-sm font-black text-[#F5E900]">{number}</span>

        <ArrowUpRight
          size={20}
          className="text-white/40 transition group-hover:text-[#F5E900]"
        />
      </div>

      <h3 className="mt-24 text-3xl font-black tracking-[-0.05em] md:text-4xl">
        {title}
      </h3>

      <p className="mt-5 text-sm leading-6 text-white/55">{children}</p>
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
    <div data-reveal className="border border-[#003B73]/15 bg-white p-5 transition-transform duration-300 hover:-translate-y-1">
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
  const [requested, setRequested] = useState(3_800_000_000);

  const [showTopButton, setShowTopButton] = useState(false);
  const [activeSection, setActiveSection] = useState("ipo");
  const [animatedNumber, setAnimatedNumber] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setShowTopButton(window.scrollY > 500);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const revealItems = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = ["ipo", "how", "allocation", "treasury", "transparency", "waitlist"]
      .map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = 4.1;
    const start = performance.now();
    const duration = 900;
    let frame = 0;
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedNumber(Number((target * eased).toFixed(1)));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  const available = 2_000_000_000;

  const allocationRate =
    requested <= available ? 1 : available / requested;

  const refundRate = 1 - allocationRate;

  const oversubscription = requested / available;

  return (
    <main className="min-h-screen overflow-x-hidden bg-white text-[#071A2F]">
      {/* ============================================================
          NAVIGATION
      ============================================================ */}

        <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
            scrolled
            ? "border-b border-[#003B73]/10 bg-white/95 backdrop-blur-xl"
            : "border-b border-[#003B73]/10 bg-white"
        }`}
        >
        <div className={`mx-auto flex max-w-[1500px] items-center justify-between px-5 transition-[height] duration-300 md:px-8 ${scrolled ? "h-[72px]" : "h-[88px]"}`}>

            {/* BRAND */}

            <a href="#" className="flex shrink-0 items-center gap-3">
            <Image
                src="/dngt_logo.png"
                alt="DNGT"
                width={150}
                height={150}
                className="h-auto w-[120px] object-contain"
            />
            </a>

            {/* DESKTOP NAV */}

            <nav className="hidden items-center gap-7 lg:flex">
            <a
                href="#ipo"
                className={`relative text-[9px] font-black tracking-[0.16em] transition hover:text-[#003B73] ${activeSection === "ipo" ? "text-[#003B73]" : "text-[#003B73]/55"}`}
            >
                THE IPO
                <span className={`absolute -bottom-2 left-0 h-[2px] bg-[#F5E900] transition-all duration-300 ${activeSection === "ipo" ? "w-full" : "w-0"}`} />
            </a>

            <a
                href="#how"
                className={`relative text-[9px] font-black tracking-[0.16em] transition hover:text-[#003B73] ${activeSection === "how" ? "text-[#003B73]" : "text-[#003B73]/55"}`}
            >
                HOW IT WORKS
                <span className={`absolute -bottom-2 left-0 h-[2px] bg-[#F5E900] transition-all duration-300 ${activeSection === "how" ? "w-full" : "w-0"}`} />
            </a>

            <a
                href="#allocation"
                className={`relative text-[9px] font-black tracking-[0.16em] transition hover:text-[#003B73] ${activeSection === "allocation" ? "text-[#003B73]" : "text-[#003B73]/55"}`}
            >
                ALLOCATION
                <span className={`absolute -bottom-2 left-0 h-[2px] bg-[#F5E900] transition-all duration-300 ${activeSection === "allocation" ? "w-full" : "w-0"}`} />
            </a>

            <a
                href="#treasury"
                className={`relative text-[9px] font-black tracking-[0.16em] transition hover:text-[#003B73] ${activeSection === "treasury" ? "text-[#003B73]" : "text-[#003B73]/55"}`}
            >
                TREASURY
                <span className={`absolute -bottom-2 left-0 h-[2px] bg-[#F5E900] transition-all duration-300 ${activeSection === "treasury" ? "w-full" : "w-0"}`} />
            </a>

            <a
                href="#transparency"
                className={`relative text-[9px] font-black tracking-[0.16em] transition hover:text-[#003B73] ${activeSection === "transparency" ? "text-[#003B73]" : "text-[#003B73]/55"}`}
            >
                TRANSPARENCY
                <span className={`absolute -bottom-2 left-0 h-[2px] bg-[#F5E900] transition-all duration-300 ${activeSection === "transparency" ? "w-full" : "w-0"}`} />
            </a>
            </nav>

            {/* RIGHT SIDE */}

            <div className="flex items-center gap-3">

            {/* STATUS */}

            <div className="hidden items-center gap-2 border border-[#003B73]/10 px-3 py-2 xl:flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F5E900]" />

                <span className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/55">
                CONCEPT
                </span>
            </div>

            {/* CTA */}

            <a
                href="#waitlist"
                className="group flex items-center gap-3 bg-[#003B73] px-5 py-3 text-[9px] font-black tracking-[0.14em] text-white transition hover:bg-[#0057A8]"
            >
                JOIN WAITLIST

                <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-1"
                />
            </a>

            {/* MOBILE */}

            <button
                onClick={() => setMenuOpen((value) => !value)}
                className="flex h-10 w-10 items-center justify-center border border-[#003B73]/15 text-[#003B73] lg:hidden"
                aria-label="Toggle navigation"
            >
                {menuOpen ? <X size={18} /> : <Menu size={18} />}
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
                ].map(([label, href], index) => (
                <a
                    key={label}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between border-b border-[#003B73]/10 py-5 text-lg font-black tracking-[-0.03em] text-[#003B73]"
                >
                    <span>{label}</span>

                    <span className="text-[9px] tracking-[0.15em] text-[#003B73]/30">
                    0{index + 1}
                    </span>
                </a>
                ))}

                <a
                href="#waitlist"
                onClick={() => setMenuOpen(false)}
                className="mt-6 flex items-center justify-between bg-[#F5E900] px-5 py-5 text-sm font-black text-[#003B73]"
                >
                JOIN THE WAITLIST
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

          {/* Desktop artwork */}
          <Image
            src="/dngt-hero-desktop.png"
            alt="DNGT — The Meme IPO"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />

          {/* Very subtle readability layer */}
          <div className="absolute inset-0 bg-[#003B73]/[0.04]" />

          {/* Content */}
          <div className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] max-w-[1500px] flex-col justify-center px-8 py-20">

            <div className="max-w-[650px]">

              {/* Eyebrow */}
              <div className="mb-7 flex items-center gap-3 text-[9px] font-black tracking-[0.28em] text-[#F5E900]">
                <span className="h-2 w-2 bg-[#F5E900]" />
               NOT AFFILIATED WITH DANGOTE INDUSTRIES. <span className=" text-white/70">
                just vibes.
              </span>
              </div>

              {/* Main headline */}
              <h1 className="max-w-[700px] text-[clamp(4.5rem,8vw,9rem)] font-black uppercase leading-[0.76] tracking-[-0.09em]">
                DANGOTE
                <br />
                IS GOING
                <br />
                <span className="text-[#F5E900]">PUBLIC.</span>
              </h1>

              <h2 data-reveal className="mt-6 text-[clamp(2.5rem,4.5vw,5rem)] font-black uppercase leading-[0.8] tracking-[-0.08em] text-white">
                WE&apos;RE
                <br />
                <span className="text-[#F5E900]">GOING MEME.</span>
              </h2>

                {/* Vibe line */}
                <p className="mt-8 flex items-center gap-0 text-[9px] font-black uppercase tracking-[0.18em] text-[#F5E900]">
                <span>100% VIBES</span>

                <span className="mx-2 text-white/50">|</span>

                <span>0% CHILL</span>

                <span className="mx-2 text-white/50">|</span>

                <span className="flex items-center gap-1">
                    <span className="text-xl font-black leading-none">∞</span>
                    <span>POTENTIAL</span>
                </span>
                </p>

              {/* Buttons */}
              <div className="mt-8 flex flex-wrap gap-3">
                <YellowButton href="#waitlist">
                  JOIN THE MEME IPO
                </YellowButton>

                <a
                  href="#ipo"
                  className="inline-flex items-center gap-3 border border-white/40 px-6 py-4 text-[10px] font-black tracking-[0.12em] text-white transition hover:bg-white hover:text-[#003B73]"
                >
                  EXPLORE $DNGT
                  <ArrowDownRight size={15} />
                </a>
              </div>

            </div>

            {/* Bottom-right metrics */}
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

        {/* Mobile disclaimer — directly below navbar */}
        <div className="lg:hidden border-b border-[#003B73]/10 bg-[#003B73] px-5 py-3">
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

          {/* Mobile artwork */}
          <Image
            src="/dngt-hero-mobile.png"
            alt="DNGT — The Meme IPO"
            fill
            priority
            sizes="100vw"
            className="object-cover object-top"
          />

          {/* Very subtle readability layer */}
          <div className="absolute inset-0 bg-[#003B73]/[0.03]" />

          {/* Content sits inside the blue space at the bottom */}
          <div className="relative z-10 flex min-h-[calc(100svh-88px)] flex-col justify-end px-5 pb-8 pt-16">

            <div className="max-w-[420px]">

              {/* Main headline */}
              <h1 className="text-[clamp(3.8rem,17vw,6rem)] font-black uppercase leading-[0.75] tracking-[-0.09em]">
                DANGOTE
                <br />
                IS GOING
                <br />
                <span className="text-[#F5E900]">PUBLIC.</span>
              </h1>

              <h2 data-reveal className="mt-5 text-[clamp(2.3rem,10vw,4rem)] font-black uppercase leading-[0.78] tracking-[-0.08em] text-white">
                WE&apos;RE
                <br />
                <span className="text-[#F5E900]">GOING MEME.</span>
              </h2>

              {/* Supporting copy */}
              <p className="mt-5 flex items-center text-[8px] font-black uppercase tracking-[0.22em] text-[#F5E900]">
                <span>100% VIBES</span>

                <span className="mx-1.5 text-white/50">|</span>

                <span>0% CHILL</span>

                <span className="mx-1.5 text-white/50">|</span>

                <span className="flex items-center gap-1">
                  <span className="text-lg font-black leading-none">∞</span>
                  <span>POTENTIAL</span>
                </span>
              </p>

              {/* CTA */}
              <div className="mt-6 flex flex-wrap gap-2">
                <YellowButton href="#waitlist">
                  JOIN THE MEME IPO
                </YellowButton>

                <a
                  href="#ipo"
                  className="inline-flex items-center gap-2 border border-white/40 px-5 py-4 text-[9px] font-black tracking-[0.1em] text-white transition hover:bg-white hover:text-[#003B73]"
                >
                  EXPLORE
                  <ArrowDownRight size={14} />
                </a>
              </div>

              {/* Mobile metrics */}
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
          {[...tickerItems, ...tickerItems].map((item, index) => (
            <div
              key={`${item}-${index}`}
              className="flex items-center gap-5 border-r border-[#003B73]/15 px-7 py-4"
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
          INTRO / WHITE
      ============================================================ */}

        <section
        id="ipo"
        className="mx-auto max-w-[1500px] px-5 py-24 md:px-8 lg:py-32"
        >
        <Label>01 / THE IPO</Label>

        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            {/* HEADLINE */}
            <div>
            <h2 data-reveal className="max-w-3xl text-5xl font-black leading-[0.82] tracking-[-0.08em] text-[#003B73] md:text-7xl lg:text-8xl">
                NIGERIANS
                <br />
                PROMOTED
                <br />
                THEMSELVES TO
                <br />
                <span className="text-[#0057A8]">MANAGEMENT.</span>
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
            </div>

            {/* COMPACT TWEET COLLAGE */}
            <div className="relative h-[620px] sm:h-[700px] lg:h-[620px]">

            {/* BIG TWEET */}
            <div data-reveal className="absolute left-[8%] top-0 z-10 w-[72%] rotate-[-2deg] transition duration-300 hover:z-30 hover:rotate-0">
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
            <div data-reveal className="absolute right-0 top-[18%] z-20 w-[48%] rotate-[4deg] transition duration-300 hover:z-30 hover:rotate-0">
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
            <div data-reveal className="absolute bottom-[5%] left-0 z-20 w-[48%] rotate-[-4deg] transition duration-300 hover:z-30 hover:rotate-0">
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
            <div data-reveal className="absolute bottom-0 right-[8%] z-10 w-[58%] rotate-[2deg] transition duration-300 hover:z-30 hover:rotate-0">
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

        {/* SHORT DNGT EXPLANATION */}
        <div className="mt-16 grid gap-10 border-t-2 border-[#003B73] pt-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
            <p className="text-2xl font-black tracking-[-0.04em] text-[#003B73] md:text-4xl">
                WE SAW WHAT YOU PEOPLE WERE DOING.
            </p>

            <p className="mt-4 max-w-2xl text-base font-medium leading-7 text-black/50">
                $DNGT is an independent meme-token concept inspired by the IPO moment.
                Not Dangote. Not Dangote shares. Not affiliated.
            </p>
            </div>

            <div className="grid grid-cols-3 gap-6 lg:min-w-[430px]">
            <Metric value="4.1B" label="TOTAL SUPPLY" />
            <Metric value="2B" label="MEME IPO" />
            <Metric value="₦5.25" label="PROPOSED PRICE" />
            </div>
        </div>
        </section>

      {/* ============================================================
          BLUE STORY SECTION
      ============================================================ */}

        <section
        id="how"
        className="bg-[#0057A8] text-white"
        >
        <div className="mx-auto max-w-[1500px] px-5 py-28 md:px-8 lg:py-40">
            <Label>02 / HOW IT WORKS</Label>

            <div className="grid gap-14 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
                <h2 data-reveal className="text-5xl font-black leading-[0.82] tracking-[-0.08em] md:text-7xl lg:text-8xl">
                THREE
                <br />
                STEPS.
                <br />
                <span className="text-[#F5E900]">NO MBA.</span>
                </h2>

                <p className="mt-8 max-w-sm text-base font-medium leading-7 text-white/60">
                We took the complicated parts of an IPO and made them easier to
                understand.
                <br />
                <br />
                Because if your mother can understand it, you have done your job.
                </p>
            </div>

            <div className="grid border border-white/20 md:grid-cols-3">
                <NumberCard
                number="01"
                title="REQUEST"
                >
                Choose how many $DNGT tokens you want to request.
                <br />
                <br />
                Simple. You say, “I want this much.”
                </NumberCard>

                <NumberCard
                number="02"
                title="ALLOCATE"
                >
                If everyone asks for more than the 2B available tokens, nobody gets
                everything they asked for.
                <br />
                <br />
                Your allocation is reduced proportionally.
                </NumberCard>

                <NumberCard
                number="03"
                title="LAUNCH"
                >
                After the offering phase, the project can move to the next stage if
                the legal and operational requirements are met.
                <br />
                <br />
                No magic. No “trust me bro.”
                </NumberCard>
            </div>
            </div>

            <div className="mt-16 border-t border-white/20 pt-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                <div className="text-[9px] font-black tracking-[0.2em] text-[#F5E900]">
                    THE SIMPLE VERSION
                </div>

                <p className="mt-3 text-xl font-black tracking-[-0.03em] md:text-2xl">
                    YOU REQUEST. WE CALCULATE. YOU GET YOUR ALLOCATION.
                </p>
                </div>

                <div className="text-[9px] font-black tracking-[0.16em] text-white/40">
                DEMO / HYPOTHETICAL
                </div>
            </div>
            </div>
        </div>
        </section>



      {/* ============================================================
          THE NUMBERS
      ============================================================ */}

      <section className="overflow-hidden bg-[#F4F4F0]">
        <div className="mx-auto max-w-[1500px] px-5 py-24 md:px-8 lg:py-32">
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div>
              <div data-reveal className="text-[clamp(8rem,22vw,20rem)] font-black leading-[0.65] tracking-[-0.12em] text-[#003B73]">
                {animatedNumber.toFixed(1)}
              </div>

              <div className="mt-6 text-sm font-black tracking-[0.25em] text-[#0057A8]">
                BILLION $DNGT TOKENS
              </div>
            </div>

            <div className="max-w-md">
              <p className="text-2xl font-black leading-tight tracking-[-0.04em] text-[#003B73] md:text-3xl">
                YES.
                <br />
                THAT&apos;S A LOT OF TOKENS.
              </p>

              <p className="mt-5 text-base font-medium leading-7 text-black/45">
                4.1 billion is the proposed total supply.
                <br />
                2 billion are reserved for the Meme IPO.
                <br />
                <br />
                Why 4.1 billion?
                <br />
                Because the Dangote IPO has 4.1 billion shares.
                <br />
                We saw the number and thought:
                <span className="font-black text-[#003B73]"> why not?</span>
              </p>
            </div>
          </div>

          <div className="mt-12 border-t-2 border-[#003B73] pt-5">
            <div className="flex flex-col gap-3 text-[9px] font-black tracking-[0.18em] text-[#003B73]/45 md:flex-row md:items-center md:justify-between">
              <span>4.1B TOTAL SUPPLY</span>
              <span>2B MEME IPO ALLOCATION</span>
              <span>INDEPENDENT DIGITAL ASSET CONCEPT</span>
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
            <div>
              <h2 data-reveal className="text-5xl font-black leading-[0.82] tracking-[-0.08em] md:text-7xl lg:text-8xl">
                TOO MANY
                <br />
                PEOPLE
                <br />
                <span className="text-[#F5E900]">WANT IN.</span>
              </h2>

              <p className="mt-8 max-w-md text-base leading-7 text-white/55">
                There are 2 billion tokens in the Meme IPO.
                <br />
                <br />
                If people request more than that, everyone cannot get
                everything they asked for.
                <br />
                <br />
                It&apos;s called oversubscription.
                <br />
                <span className="font-black text-white">
                  Nigerians call it “everybody calm down.”
                </span>
              </p>
            </div>

            <div className="bg-white p-7 text-[#003B73] md:p-10">
              <div className="flex items-center justify-between border-b border-[#003B73]/10 pb-6">
                <div>
                  <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/45">
                    TRY THE DEMO
                  </div>

                  <div className="mt-3 text-3xl font-black">
                    {oversubscription.toFixed(2)}x
                  </div>
                </div>

                <BarChart3 size={22} />
              </div>

              <div className="mt-10">
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/45">
                      YOU REQUESTED
                    </div>

                    <div className="mt-3 text-4xl font-black tracking-[-0.06em]">
                      {requested.toLocaleString()}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/45">
                      AVAILABLE
                    </div>

                    <div className="mt-3 text-xl font-black">
                      2,000,000,000
                    </div>
                  </div>
                </div>

                <input
                  type="range"
                  min="100000000"
                  max="10000000000"
                  step="100000000"
                  value={requested}
                  onChange={(event) =>
                    setRequested(Number(event.target.value))
                  }
                  className="mt-9 w-full accent-[#0057A8]"
                />
              </div>

              <div className="mt-10 grid gap-2 sm:grid-cols-2">
                <TerminalBox
                  label="YOUR ALLOCATION"
                  value={`${(allocationRate * 100).toFixed(1)}%`}
                />

                <TerminalBox
                  label="REFUND"
                  value={`${(refundRate * 100).toFixed(1)}%`}
                />

                <TerminalBox
                  label="DEMAND"
                  value={`${oversubscription.toFixed(2)}x`}
                />

                <TerminalBox
                  label="IPO CAP"
                  value="2B TOKENS"
                />
              </div>

              <div className="mt-8">
                <div className="mb-3 flex justify-between text-[8px] font-black tracking-[0.2em]">
                  <span>YOUR ALLOCATION</span>

                  <span>
                    {(allocationRate * 100).toFixed(1)}%
                  </span>
                </div>

                <div className="h-3 bg-[#003B73]/10">
                  <div
                    className="h-full bg-[#F5E900] transition-all duration-300"
                    style={{
                      width: `${allocationRate * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-6 text-[8px] font-black tracking-[0.14em] text-[#003B73]/35">
                DEMO ONLY — HYPOTHETICAL ALLOCATION
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          TREASURY
      ============================================================ */}

      <section className="bg-white">
        <div
          id="treasury"
          className="mx-auto max-w-[1500px] px-5 py-28 md:px-8 lg:py-40"
        >
          <Label>05 / TREASURY</Label>

          <div className="grid gap-14 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <h2 data-reveal className="text-6xl font-black leading-[0.78] tracking-[-0.09em] text-[#003B73] md:text-8xl">
                OKAY.
                <br />
                BUT
                <br />
                WHERE
                <br />
                DOES
                <br />
                THE
                <br />
                <span className="text-[#0057A8]">MONEY GO?</span>
              </h2>

              <p className="mt-8 max-w-sm text-base font-medium leading-7 text-black/45">
                This is the part where “trust me bro” stops working.
              </p>
            </div>

            <div>
              <div className="border-2 border-[#003B73]">
                {treasury.map(([percentage, title], index) => (
                  <div
                    key={title}
                    data-reveal className={`group grid grid-cols-[90px_1fr] gap-5 p-6 transition-transform duration-300 hover:-translate-y-1 md:grid-cols-[150px_1fr] md:p-9 ${
                      index !== treasury.length - 1
                        ? "border-b border-[#003B73]/15"
                        : ""
                    }`}
                  >
                    <div className="text-4xl font-black tracking-[-0.07em] text-[#0057A8] md:text-6xl">
                      {percentage}
                    </div>

                    <div className="self-center">
                      <div className="text-sm font-black text-[#003B73] md:text-base">
                        {title}
                      </div>

                      <div className="mt-5 h-2 bg-[#003B73]/10">
                        <div
                          data-bar className="h-full origin-left scale-x-0 bg-[#F5E900] transition-transform duration-1000 ease-out"
                          style={{
                            width: `${Number.parseInt(percentage) * 2.5}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-5 text-[9px] font-black leading-5 tracking-[0.12em] text-black/35">
                ILLUSTRATIVE STRUCTURE ONLY — SUBJECT TO LEGAL, REGULATORY
                AND OPERATIONAL DESIGN.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          TRANSPARENCY
      ============================================================ */}

      <section
        id="transparency"
        className="bg-[#F4F4F0]"
      >
        <div className="mx-auto max-w-[1500px] px-5 py-28 md:px-8 lg:py-40">
          <Label>06 / TRANSPARENCY</Label>

          <div className="grid gap-12 md:grid-cols-2 md:items-end">
            <h2 data-reveal className="text-6xl font-black leading-[0.75] tracking-[-0.09em] text-[#003B73] md:text-8xl">
              SHOW
              <br />
              US THE
              <br />
              <span className="text-[#0057A8]">RECEIPT.</span>
            </h2>

            <div>
              <p className="max-w-md text-base font-medium leading-7 text-black/45">
                If DNGT ever moves beyond the concept stage, the important
                numbers should be visible.
                <br />
                <br />
                Money in. Money out. Allocations. Refunds. Treasury.
                <br />
                <br />
                No mysterious spreadsheet from somebody&apos;s cousin.
              </p>
            </div>
          </div>

          <div className="mt-16 grid border-2 border-[#003B73] sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["FUNDS RECEIVED", "₦0"],
              ["REFUNDS", "₦0"],
              ["TREASURY", "₦0"],
              ["LIQUIDITY", "₦0"],
              ["DANGOTE STRATEGY", "₦0"],
            ].map(([label, value], index) => (
              <div
                key={label}
                className={`border-b border-[#003B73]/15 p-6 lg:border-b-0 ${
                  index !== 4 ? "lg:border-r" : ""
                }`}
              >
                <div className="text-[8px] font-black leading-4 tracking-[0.16em] text-[#003B73]/45">
                  {label}
                </div>

                <div className="mt-8 text-3xl font-black text-[#003B73]">
                  {value}
                </div>

                <div className="mt-4 inline-block bg-[#F5E900] px-2 py-1 text-[7px] font-black tracking-[0.18em] text-[#003B73]">
                  DEMO
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 border-l-4 border-[#F5E900] pl-5">
            <p className="text-sm font-bold leading-6 text-[#003B73]">
              CURRENTLY: ₦0.
            </p>

            <p className="mt-1 text-sm leading-6 text-black/45">
              This is intentional. DNGT is currently a concept and waitlist.
              No public offering is happening on this website.
            </p>
          </div>
        </div>
      </section>

      {/* ============================================================
          EARLY PEOPLE / AIRDROP
      ============================================================ */}

      <section className="bg-[#0057A8] text-white">
        <div className="mx-auto max-w-[1500px] px-5 py-28 md:px-8 lg:py-40">
          <Label>07 / EARLY PEOPLE</Label>

          <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <h2 data-reveal className="text-6xl font-black leading-[0.75] tracking-[-0.09em] md:text-8xl">
                YOU&apos;RE
                <br />
                <span className="text-[#F5E900]">EARLY.</span>
              </h2>

              <p className="mt-8 max-w-md text-base font-medium leading-7 text-white/60">
                Everybody loves saying they were early.
                <br />
                <br />
                We may give the people who actually were early something to
                show for it.
              </p>
            </div>

            <div className="grid border border-white/20 md:grid-cols-3">
              <NumberCard
                number="01"
                title="COMMUNITY"
              >
                Show up.
                <br />
                <br />
                Be part of what we&apos;re building.
              </NumberCard>

              <NumberCard
                number="02"
                title="CULTURE"
              >
                Make something people want to share.
                <br />
                <br />
                Memes count.
              </NumberCard>

              <NumberCard
                number="03"
                title="AIRDROPS"
              >
                DNGT may introduce rewards and airdrop opportunities for
                eligible early participants.
                <br />
                <br />
                Details come before the drop.
              </NumberCard>
            </div>
          </div>

          <div className="mt-12 border-t border-white/20 pt-6">
            <p className="text-[9px] font-black tracking-[0.16em] text-white/40">
              AIRDROP OPPORTUNITIES ARE NOT CURRENTLY LIVE. NO PURCHASE IS
              REQUIRED TO JOIN THE WAITLIST.
            </p>
          </div>
        </div>
      </section>

      {/* ============================================================
          WAITLIST
      ============================================================ */}

      <section id="waitlist" className="bg-[#F5E900]">
        <div className="mx-auto max-w-[1500px] px-5 py-24 md:px-8 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-[1fr_0.8fr] lg:items-end">
            <div>
              <div className="flex items-center gap-3 text-[9px] font-black tracking-[0.22em] text-[#003B73]">
                <ShieldCheck size={16} />
                CONCEPT / WAITLIST
              </div>

              <h2 data-reveal className="mt-7 text-6xl font-black leading-[0.72] tracking-[-0.09em] text-[#003B73] md:text-8xl">
                THE IPO
                <br />
                ISN&apos;T
                <br />
                OPEN.
                <br />
                <span className="text-[#0057A8]">YOU CAN BE.</span>
              </h2>

              <p className="mt-8 max-w-lg text-sm font-bold leading-7 text-[#003B73]/55">
                Join the DNGT waitlist for updates, community campaigns and
                future opportunities.
                <br />
                <br />
                No payments. No wallet connection. No funny business.
              </p>
            </div>

            <div className="mt-10 w-full max-w-xl">
            <form className="flex w-full flex-col gap-3 sm:flex-row">
                <input
                type="email"
                placeholder="aliko@dangoated.com"
                className="box-border h-14 w-full min-h-14 min-w-0 appearance-none rounded-none border-2 border-[#003B73] bg-white px-5 text-base font-medium leading-none text-[#003B73] outline-none placeholder:text-[#003B73]/30 sm:flex-1"
                />

                <button
                type="submit"
                className="box-border h-14 min-h-14 w-full shrink-0 rounded-none bg-[#003B73] px-8 text-xs font-black tracking-[0.14em] text-white transition hover:bg-[#0057A8] sm:w-auto"
                >
                JOIN
                </button>
            </form>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          LEGAL
      ============================================================ */}

      <section className="bg-white">
        <div className="mx-auto max-w-[1500px] px-5 py-20 md:px-8">
          <div className="grid gap-10 md:grid-cols-[0.5fr_1.5fr]">
            <div>
              <Label>LEGAL</Label>

              <h2 data-reveal className="text-3xl font-black leading-none tracking-[-0.05em] text-[#003B73]">
                READ THE
                <br />
                FINE PRINT.
              </h2>
            </div>

            <div className="space-y-5 text-xs font-medium leading-7 text-black/40">
              <p>
                $DNGT is an independent digital asset concept inspired by the
                Dangote Refinery IPO. It is not issued by Dangote Industries
                Limited, is not a Dangote Refinery share, and does not
                represent ownership of Dangote Industries Limited unless
                expressly stated in a legally valid offering document.
              </p>

              <p>
                Nothing on this website constitutes an offer to sell securities
                or an invitation to invest. The current website is for product
                development, information and waitlist purposes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          FOOTER
      ============================================================ */}

      <footer className="border-t-2 border-[#003B73] bg-white">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-8 px-5 py-10 md:flex-row md:items-end md:justify-between md:px-8">
          <div>
            <div className="flex items-center gap-3">
             <Image
                src="/dngt_logo.png"
                alt="DNGT"
                loading="lazy"
                width={150}
                height={150}
                className="h-auto w-[120px] object-contain"
            />
            </div>

            <p className="mt-5 text-[9px] font-bold text-[#003B73]/35">
              Independent project. Not affiliated with Dangote Industries
              Limited.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-[9px] font-black tracking-[0.14em] text-[#003B73]/45">
            <a href="#ipo" className="hover:text-[#003B73]">
              IPO
            </a>

            <a href="#how" className="hover:text-[#003B73]">
              HOW IT WORKS
            </a>

            <a href="#allocation" className="hover:text-[#003B73]">
              ALLOCATION
            </a>

            <a href="#treasury" className="hover:text-[#003B73]">
              TREASURY
            </a>

            <a href="#transparency" className="hover:text-[#003B73]">
              TRANSPARENCY
            </a>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes marquee {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-50%);
          }
        }

        html {
          scroll-behavior: smooth;
        }

        [id] {
          scroll-margin-top: 104px;
        }

        [data-reveal] {
          opacity: 0;
          transform: translate3d(0, 24px, 0);
          transition: opacity 700ms cubic-bezier(0.22, 1, 0.36, 1), transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity, transform;
        }

        [data-reveal].is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        [data-reveal]:nth-child(2) { transition-delay: 80ms; }
        [data-reveal]:nth-child(3) { transition-delay: 160ms; }
        [data-reveal]:nth-child(4) { transition-delay: 240ms; }

        [data-reveal].is-visible [data-bar] {
          transform: scaleX(1);
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes menuIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
          [data-reveal] { opacity: 1; transform: none; }
        }

        ::selection {
          background: #f5e900;
          color: #003b73;
        }
      `}</style>

      {showTopButton && (
  <button
    onClick={scrollToTop}
    aria-label="Back to top"
    className="fixed bottom-6 right-6 z-50 flex h-12 w-12 animate-[fadeInUp_300ms_ease-out] items-center justify-center border border-[#003B73]/20 bg-[#F5E900] text-[#003B73] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-white"
  >
    <ArrowUp size={18} strokeWidth={3} />
  </button>
)}
    </main>
  );
}