"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import {
  ArrowDownRight,
  ArrowRight,
  LayoutDashboard,
  Menu,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";

const products = [
  {
    name: "DNGT CORE TEE",
    price: "₦35,000",
    image: "/merch-core-tee.png",
    tag: "ESSENTIAL",
  },
  {
    name: "IPO CLUB TEE",
    price: "₦35,000",
    image: "/merch-ipo-tee.png",
    tag: "MOST WANTED",
  },
  {
    name: "DNGT HOODIE",
    price: "₦65,000",
    image: "/merch-hoodie.png",
    tag: "HEAVYWEIGHT",
  },
  {
    name: "INTERNET CAP",
    price: "₦25,000",
    image: "/merch-cap.png",
    tag: "LIMITED",
  },
];

const ticker = [
  "DNGT MERCH",
  "THE INTERNET GOES PUBLIC",
  "WEAR THE MEME",
  "₦DNGT",
  "INTERNET-NATIVE",
  "VERY SERIOUS BUSINESS",
];

export default function MerchPage() {
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-[#003B73]">
      {/* ------------------------------------------------------------------ */}
      {/* NAVBAR                                                             */}
      {/* ------------------------------------------------------------------ */}

      <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-[#F4F4F0]/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:px-8">
          {/* LOGO */}
          <Link
            href="/dashboard"
            className="flex shrink-0 items-center"
          >
            <img
              src="/dngt-header-logo.png"
              alt="DNGT"
              className="h-14 w-auto"
            />
          </Link>

          {/* DESKTOP NAV */}
          <nav className="hidden items-center gap-7 lg:flex">
            <SiteNavLink href="/dashboard">
              OVERVIEW
            </SiteNavLink>

            <SiteNavLink href="/application">
              GET $DNGT
            </SiteNavLink>

            <SiteNavLink href="/tokenomics">
              TOKENOMICS
            </SiteNavLink>

            <SiteNavLink href="/dashboard/airdrop">
              AIRDROP
            </SiteNavLink>

            {/* ACTIVE PAGE */}
            <SiteNavLink
              href="/merch"
              active
              icon={<ShoppingBag size={13} />}
            >
              MERCH
            </SiteNavLink>
          </nav>

          {/* DESKTOP DASHBOARD */}
          <Link
            href="/dashboard"
            className="hidden h-10 items-center border border-[#003B73]/15 bg-[#F4F4F0] px-6 text-[8px] font-black tracking-[0.16em] text-[#003B73] transition hover:border-[#003B73]/30 hover:bg-white lg:flex"
          >
            DASHBOARD
          </Link>

          {/* MOBILE CONTROLS */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href="/dashboard"
              className="flex h-9 items-center bg-[#003B73] px-3 text-[8px] font-black tracking-[0.12em] text-white"
            >
              DASHBOARD
            </Link>

            <button
              type="button"
              onClick={() =>
                setMobileMenu((value) => !value)
              }
              aria-label={
                mobileMenu ? "Close menu" : "Open menu"
              }
              aria-expanded={mobileMenu}
              className="flex h-9 w-9 items-center justify-center border border-[#003B73]/15 bg-white"
            >
              {mobileMenu ? (
                <X size={17} />
              ) : (
                <Menu size={17} />
              )}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        {mobileMenu && (
          <div className="border-t border-[#003B73]/10 bg-white lg:hidden">
            <div className="mx-auto max-w-7xl px-5 py-4 md:px-8">
              <div className="grid gap-1">
                <MobileSiteNavLink
                  href="/dashboard"
                  onClick={() => setMobileMenu(false)}
                >
                  OVERVIEW
                </MobileSiteNavLink>

                <MobileSiteNavLink
                  href="/application"
                  onClick={() => setMobileMenu(false)}
                >
                  GET $DNGT
                </MobileSiteNavLink>

                <MobileSiteNavLink
                  href="/tokenomics"
                  onClick={() => setMobileMenu(false)}
                >
                  TOKENOMICS
                </MobileSiteNavLink>

                <MobileSiteNavLink
                  href="/dashboard/airdrop"
                  onClick={() => setMobileMenu(false)}
                >
                  AIRDROP
                </MobileSiteNavLink>

                <MobileSiteNavLink
                  href="/merch"
                  active
                  icon={<ShoppingBag size={14} />}
                  onClick={() => setMobileMenu(false)}
                >
                  MERCH
                </MobileSiteNavLink>

                <div className="my-2 h-px bg-[#003B73]/10" />

                <MobileSiteNavLink
                  href="/dashboard"
                  icon={<LayoutDashboard size={14} />}
                  onClick={() => setMobileMenu(false)}
                >
                  BACK TO DASHBOARD
                </MobileSiteNavLink>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* MARQUEE                                                            */}
      {/* ------------------------------------------------------------------ */}

      <div className="overflow-hidden bg-[#F5E900] text-[#003B73]">
        <div
          className="flex min-w-max"
          style={{
            animation:
              "dngt-merch-marquee 22s linear infinite",
          }}
        >
          {[...ticker, ...ticker].map((item, index) => (
            <div
              key={`${item}-${index}`}
              className="flex shrink-0 items-center gap-5 border-r border-[#003B73]/15 px-7 py-4"
            >
              <Star size={11} fill="currentColor" />

              <span className="text-[9px] font-black tracking-[0.2em]">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                               */}
      {/* ------------------------------------------------------------------ */}

      <section className="relative overflow-hidden bg-[#003B73] text-white">
        <div className="absolute -right-20 top-[-80px] select-none text-[260px] font-black leading-none text-white/[0.035] md:text-[420px]">
          $
        </div>

        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-[0.85fr_1.15fr] lg:py-32">
          <div className="relative z-10 flex flex-col justify-center">
            <div className="mb-8 inline-flex w-fit items-center gap-3 border border-[#F5E900]/30 bg-[#F5E900]/10 px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[#F5E900]" />

              <span className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                DNGT MERCH · DROP 01
              </span>
            </div>

            <h1 className="max-w-3xl text-[clamp(4rem,10vw,9rem)] font-black leading-[0.78] tracking-[-0.075em]">
              WEAR
              <br />
              THE
              <br />
              <span className="text-[#F5E900]">
                MEME.
              </span>
            </h1>

            <p className="mt-10 max-w-md text-sm leading-7 text-white/60 md:text-base">
              DNGT is leaving the screen. Limited
              internet-native pieces for people who were here
              when it happened.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="#shop"
                className="group flex items-center gap-3 bg-[#F5E900] px-6 py-4 text-[9px] font-black tracking-[0.16em] text-[#003B73] transition hover:bg-white"
              >
                SHOP THE DROP

                <ArrowDownRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1 group-hover:translate-y-1"
                />
              </Link>

              <Link
                href="/dashboard"
                className="flex items-center gap-3 border border-white/20 px-6 py-4 text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-white/10"
              >
                BACK TO DASHBOARD
              </Link>
            </div>
          </div>

          {/* HERO IMAGE */}
          <div className="relative min-h-[460px] md:min-h-[600px]">
            <div className="absolute left-[7%] top-[10%] h-[75%] w-[72%] rotate-[-7deg] bg-[#F5E900]" />

            <div className="absolute bottom-[4%] right-[2%] h-[58%] w-[55%] rotate-[8deg] bg-[#0057A8]" />

            <div className="absolute left-[9%] top-[5%] z-20 w-[78%] rotate-[-4deg] transition duration-500 hover:rotate-0">
              <div className="overflow-hidden border-4 border-white bg-white shadow-[20px_25px_60px_rgba(0,0,0,0.35)]">
                <Image
                  src="/merch-hero.png"
                  alt="DNGT merchandise"
                  width={1200}
                  height={1400}
                  className="h-auto w-full"
                  priority
                />
              </div>
            </div>

            <div className="absolute bottom-[7%] right-[2%] z-30 rotate-[8deg] bg-[#003B73] px-5 py-4 shadow-[7px_8px_0_#F5E900]">
              <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                DROP 01
              </div>

              <div className="mt-1 text-sm font-black text-white">
                VERY SERIOUS BUSINESS.
              </div>
            </div>

            <div className="absolute left-[0%] top-[4%] z-30 rotate-[-12deg] text-5xl font-black text-[#F5E900] md:text-7xl">
              ↗
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* INTRO                                                              */}
      {/* ------------------------------------------------------------------ */}

      <section className="border-b border-[#003B73]/10 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:px-8 md:py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
              THE DROP
            </div>

            <h2 className="mt-4 text-[clamp(2.8rem,6vw,6rem)] font-black leading-[0.82] tracking-[-0.065em]">
              NO
              <br />
              CORPORATE
              <br />
              <span className="text-[#0057A8]">
                MERCH.
              </span>
            </h2>
          </div>

          <div className="flex max-w-2xl flex-col justify-end">
            <p className="text-xl font-bold leading-relaxed tracking-tight md:text-3xl">
              This is what happens when an internet joke
              gets a wardrobe.
            </p>

            <p className="mt-6 text-sm leading-7 text-[#003B73]/55 md:text-base">
              DNGT merch is designed around the same visual
              language as the project: bold, slightly
              ridiculous, highly intentional and made to look
              good outside the internet.
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SHOP                                                               */}
      {/* ------------------------------------------------------------------ */}

      <section
        id="shop"
        className="scroll-mt-20 bg-[#F4F4F0]"
      >
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
                DROP 01
              </div>

              <h2 className="mt-3 text-[clamp(3rem,7vw,7rem)] font-black leading-[0.8] tracking-[-0.07em]">
                PICK
                <br />
                YOUR
                <br />
                <span className="text-[#0057A8]">
                  UNIFORM.
                </span>
              </h2>
            </div>

            <div className="max-w-xs text-[9px] font-black leading-5 tracking-[0.12em] text-[#003B73]/40">
              LIMITED FIRST DROP
              <br />
              DESIGNED FOR THE INTERNET
              <br />
              MADE FOR REAL LIFE
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
              <article
                key={product.name}
                className="group relative overflow-hidden bg-white"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#E8E8E3]">
                  <div
                    className={`absolute inset-0 ${
                      index % 2 === 0
                        ? "bg-[#F5E900]"
                        : "bg-[#0057A8]"
                    }`}
                  />

                  <div className="absolute inset-[8%] overflow-hidden bg-[#F4F4F0] transition duration-500 group-hover:scale-[1.03]">
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={900}
                      height={1100}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="absolute left-4 top-4 bg-[#003B73] px-3 py-2 text-[7px] font-black tracking-[0.16em] text-white">
                    {product.tag}
                  </div>

                  <div className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center bg-white text-[#003B73] opacity-0 shadow-lg transition duration-300 group-hover:opacity-100">
                    <ShoppingBag size={16} />
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-[10px] font-black tracking-[0.14em]">
                        {product.name}
                      </h3>

                      <p className="mt-2 text-[9px] font-bold text-[#003B73]/40">
                        DNGT · DROP 01
                      </p>
                    </div>

                    <span className="whitespace-nowrap text-sm font-black">
                      {product.price}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="mt-5 flex w-full items-center justify-between border-t border-[#003B73]/10 pt-4 text-[8px] font-black tracking-[0.16em] transition hover:text-[#0057A8]"
                  >
                    VIEW PIECE
                    <ArrowRight size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* STATEMENT                                                          */}
      {/* ------------------------------------------------------------------ */}

      <section className="overflow-hidden bg-[#F5E900] text-[#003B73]">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="text-[8px] font-black tracking-[0.2em]">
                THE ENERGY
              </div>

              <h2 className="mt-5 text-[clamp(4rem,10vw,10rem)] font-black leading-[0.72] tracking-[-0.08em]">
                INTERNET
                <br />
                PEOPLE
                <br />
                <span className="text-white">
                  ONLY.
                </span>
              </h2>
            </div>

            <div className="relative">
              <div className="rotate-[4deg] bg-[#003B73] p-8 text-white shadow-[12px_14px_0_#0057A8] md:p-10">
                <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                  DNGT MANIFESTO
                </div>

                <p className="mt-6 text-2xl font-black leading-tight tracking-tight md:text-4xl">
                  WE SAW THE MOMENT.
                  <br />
                  WE MADE THE MEME.
                  <br />
                  NOW WE WEAR IT.
                </p>

                <div className="mt-8 border-t border-white/10 pt-6 text-[8px] font-black tracking-[0.16em] text-white/40">
                  DNGT · INTERNET-NATIVE · NIGERIA
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* COMMUNITY CTA                                                      */}
      {/* ------------------------------------------------------------------ */}

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 text-center md:px-8 md:py-28">
          <div className="mx-auto max-w-4xl">
            <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
              LAST THING
            </div>

            <h2 className="mt-5 text-[clamp(3.5rem,9vw,9rem)] font-black leading-[0.76] tracking-[-0.08em]">
              SEE YOU
              <br />
              <span className="text-[#0057A8]">
                OUTSIDE.
              </span>
            </h2>

            <p className="mx-auto mt-8 max-w-lg text-sm leading-7 text-[#003B73]/50 md:text-base">
              Buy the token. Join the community. Wear the
              joke. Tell everyone you were early.
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link
                href="/application"
                className="group flex items-center gap-3 bg-[#003B73] px-7 py-4 text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-[#0057A8]"
              >
                GET $DNGT

                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <a
                href="https://x.com/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 border-2 border-[#003B73] px-7 py-4 text-[9px] font-black tracking-[0.16em] transition hover:bg-[#003B73] hover:text-white"
              >
                FOLLOW ON X
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* FOOTER                                                             */}
      {/* ------------------------------------------------------------------ */}

      <footer className="bg-[#003B73] text-white">
        <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-16">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_0.6fr_0.6fr]">
            <div>
              <Image
                src="/dngt-footer-logo.png"
                alt="DNGT"
                width={220}
                height={80}
                className="h-auto w-[145px]"
              />

              <p className="mt-6 max-w-sm text-xs leading-6 text-white/40">
                THE INTERNET GETS AN IPO.
                <br />
                WE TURNED IT INTO A MEME.
              </p>
            </div>

            <div>
              <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                EXPLORE
              </div>

              <div className="mt-5 flex flex-col gap-3">
                <Link
                  href="/"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 hover:text-white"
                >
                  DNGT
                </Link>

                <Link
                  href="/dashboard"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 hover:text-white"
                >
                  DASHBOARD
                </Link>

                <Link
                  href="/application"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 hover:text-white"
                >
                  GET $DNGT
                </Link>

                <Link
                  href="/tokenomics"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 hover:text-white"
                >
                  TOKENOMICS
                </Link>

                <Link
                  href="/dashboard/airdrop"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 hover:text-white"
                >
                  AIRDROP
                </Link>

                <Link
                  href="/merch"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-[#F5E900]"
                >
                  MERCH
                </Link>
              </div>
            </div>

            <div>
              <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                SOCIAL
              </div>

              <div className="mt-5 flex flex-col gap-3">
                <a
                  href="https://x.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 hover:text-white"
                >
                  X / TWITTER
                </a>

                <a
                  href="https://t.me/"
                  target="_blank"
                  rel="noreferrer"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 hover:text-white"
                >
                  TELEGRAM
                </a>

                <a
                  href="https://discord.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 hover:text-white"
                >
                  DISCORD
                </a>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 md:flex-row">
            <div className="text-[7px] font-black tracking-[0.16em] text-white/30">
              © 2026 DNGT. ALL RIGHTS RESERVED.
            </div>

            <div className="text-[7px] font-black tracking-[0.16em] text-white/30">
              INDEPENDENT PROJECT · NOT AFFILIATED WITH DANGOTE
            </div>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes dngt-merch-marquee {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* NAVIGATION                                                                 */
/* -------------------------------------------------------------------------- */

function SiteNavLink({
  href,
  children,
  icon,
  active = false,
}: {
  href: string;
  children: ReactNode;
  icon?: ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group relative flex items-center gap-1.5 text-[9px] font-black tracking-[0.16em] transition ${
        active
          ? "text-[#003B73]"
          : "text-[#003B73]/50 hover:text-[#003B73]"
      }`}
    >
      {icon}
      {children}

      <span
        className={`absolute -bottom-[22px] left-0 h-[2px] bg-[#F5E900] transition-all ${
          active
            ? "w-full"
            : "w-0 group-hover:w-full"
        }`}
      />
    </Link>
  );
}

function MobileSiteNavLink({
  href,
  children,
  icon,
  active = false,
  onClick,
}: {
  href: string;
  children: ReactNode;
  icon?: ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center justify-between border px-4 py-3 text-[9px] font-black tracking-[0.15em] transition ${
        active
          ? "border-[#003B73]/10 bg-[#F5E900]/15 text-[#003B73]"
          : "border-transparent text-[#003B73]/60 hover:border-[#003B73]/10 hover:bg-[#F7F7F2]"
      }`}
    >
      <span className="flex items-center gap-2">
        {icon}
        {children}
      </span>

      <ArrowRight
        size={13}
        className={
          active
            ? "text-[#003B73]"
            : "text-[#003B73]/25"
        }
      />
    </Link>
  );
}