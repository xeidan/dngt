// src/components/site/site-footer.tsx

"use client";

import Image from "next/image";
import Link from "next/link";

const exploreLinks = [
  {
    label: "WHAT IS THIS?",
    href: "/#what-is-this",
  },
  {
    label: "HOW IT WORKS",
    href: "/#how-it-works",
  },
  {
    label: "$DNGT",
    href: "/application",
  },
  {
    label: "COMMUNITY",
    href: "/#community",
  },
  {
    label: "GET $DNGT",
    href: "/application",
  },
  {
    label: "TOKENOMICS",
    href: "/tokenomics",
  },
  {
    label: "AIRDROP",
    href: "/dashboard/airdrop",
  },
];

const socials = [
  {
    label: "X",
    href: "https://x.com/",
  },
  {
    label: "TELEGRAM",
    href: "https://t.me/",
  },
];

export default function SiteFooter() {
  return (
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
              CONNECT WALLET.
              <br />
              GET $DNGT.
              <br />
              WAIT.
              <br />
              LAUNCH / UNLOCKS OCTOBER 13.
            </div>

          </div>
        </div>

        {/* MAIN FOOTER */}
        <div className="grid gap-12 py-12 md:grid-cols-[1fr_auto]">

          {/* BRAND */}
          <div>
            <Image
              src="/logo-2.png"
              alt="DNGT — The Meme IPO"
              width={180}
              height={180}
              loading="lazy"
              className="h-auto w-[120px] object-contain"
            />

            <p className="mt-5 max-w-sm text-[9px] font-black uppercase leading-5 tracking-[0.1em] text-white/30">
              DANGOTE BUILT A REFINERY.
              <br />
              WE BUILT A MEME.
            </p>

            <p className="mt-5 max-w-sm text-[8px] font-bold uppercase leading-5 tracking-[0.1em] text-white/20">
              INDEPENDENT DIGITAL ASSET PROJECT.
              <br />
              NOT AFFILIATED WITH DANGOTE INDUSTRIES LIMITED.
            </p>

            {/* SOCIALS */}
            <div className="mt-7 flex flex-wrap gap-2">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="border border-white/15 px-4 py-3 text-[8px] font-black tracking-[0.14em] transition hover:border-[#F5E900] hover:bg-[#F5E900] hover:text-[#003B73]"
                >
                  {social.label}
                </a>
              ))}

              <Link
                href="/merch"
                className="border border-white/15 px-4 py-3 text-[8px] font-black tracking-[0.14em] transition hover:border-[#F5E900] hover:bg-[#F5E900] hover:text-[#003B73]"
              >
                MERCH
              </Link>
            </div>
          </div>

          {/* NAVIGATION */}
          <div>
            <div className="mb-5 text-[8px] font-black tracking-[0.2em] text-white/25">
              EXPLORE
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1">
              {exploreLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="group flex items-center gap-3 text-[8px] font-black tracking-[0.14em] text-white/45 transition hover:text-[#F5E900]"
                >
                  <span className="h-1 w-1 bg-[#F5E900] opacity-0 transition group-hover:opacity-100" />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* DISCLAIMER */}
        <div className="border-t border-white/10 py-8">
          <p className="max-w-4xl text-[7px] font-bold uppercase leading-5 tracking-[0.1em] text-white/20">
            $DNGT is an independent digital asset project inspired by the
            cultural moment surrounding the Dangote Refinery IPO. DNGT is not
            issued by, endorsed by, affiliated with, or representative of
            Dangote Industries Limited or Dangote Refinery. DNGT does not
            represent ownership of Dangote Industries Limited.
          </p>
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

            <Link
              href="/tokenomics"
              className="text-[7px] font-black uppercase tracking-[0.16em] text-white/25 transition hover:text-white"
            >
              TOKENOMICS
            </Link>

            <Link
              href="/merch"
              className="text-[7px] font-black uppercase tracking-[0.16em] text-white/25 transition hover:text-white"
            >
              MERCH
            </Link>

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new Event("open-cookie-preferences"),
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
  );
}