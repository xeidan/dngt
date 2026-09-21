"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ShieldCheck,
  Star,
} from "lucide-react";

import SiteHeader from "@/components/site/site-header";

type Product = {
  name: string;
  price: string;
  image: string;
  tag: string;
  edition: string;
  description: string;
};

const products: Product[] = [
  {
    name: "DNGT CORE TEE",
    price: "₦35,000",
    image: "/merch-core-tee.png",
    tag: "ESSENTIAL",
    edition: "LIMITED EDITION",
    description:
      "The core DNGT uniform. Every piece belongs to a numbered limited run.",
  },
  {
    name: "IPO CLUB TEE",
    price: "₦35,000",
    image: "/merch-ipo-tee.png",
    tag: "MOST WANTED",
    edition: "LIMITED EDITION",
    description:
      "For the people who understood the joke before everyone else did.",
  },
  {
    name: "DNGT HOODIE",
    price: "₦65,000",
    image: "/merch-hoodie.png",
    tag: "HEAVYWEIGHT",
    edition: "LIMITED EDITION",
    description:
      "The heavyweight piece from Drop 01. Made for the people who stayed.",
  },
  {
    name: "INTERNET CAP",
    price: "₦25,000",
    image: "/merch-cap.png",
    tag: "LIMITED",
    edition: "LIMITED EDITION",
    description:
      "The everyday DNGT piece. Small object. Very serious internet history.",
  },
];

const ticker = [
  "DNGT MERCH",
  "DROP 01",
  "THE INTERNET GOES PUBLIC",
  "WEAR THE MEME",
  "$DNGT",
  "INTERNET-NATIVE",
  "VERY SERIOUS BUSINESS",
];

export default function MerchPage() {
  return (
    <main className="min-h-screen bg-[#F4F4F0] text-[#003B73]">
      <SiteHeader variant="landing" active="merch" />

      {/* ================================================================
          MARQUEE
      ================================================================= */}

      <div className="overflow-hidden bg-[#F5E900] text-[#003B73]">
        <div
          className="flex w-max"
          style={{
            animation: "dngt-merch-marquee 26s linear infinite",
          }}
        >
          {[...ticker, ...ticker].map((item, index) => (
            <div
              key={`${item}-${index}`}
              className="flex shrink-0 items-center gap-3 border-r border-[#003B73]/15 px-5 py-3.5 sm:gap-5 sm:px-7 sm:py-4"
            >
              <Star
                size={10}
                fill="currentColor"
                className="shrink-0 sm:h-3 sm:w-3"
              />

              <span className="whitespace-nowrap text-[7px] font-black tracking-[0.16em] sm:text-[9px] sm:tracking-[0.2em]">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ================================================================
          HERO
      ================================================================= */}

      <section className="relative overflow-hidden bg-[#003B73] text-white">
        <div
          className="pointer-events-none absolute -right-20 top-[-80px] select-none text-[260px] font-black leading-none text-white/[0.035] md:text-[420px] lg:text-[520px]"
          aria-hidden="true"
        >
          $
        </div>

        <div className="mx-auto grid max-w-[1500px] gap-10 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-28 xl:gap-20">
          {/* COPY */}

          <div className="relative z-10 flex flex-col justify-center">
            <div className="mb-7 inline-flex w-fit items-center gap-3 border border-[#F5E900]/30 bg-[#F5E900]/10 px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[#F5E900]" />

              <span className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                DNGT MERCH · DROP 01
              </span>
            </div>

            <h1 className="max-w-4xl text-[clamp(4rem,9vw,9.5rem)] font-black leading-[0.76] tracking-[-0.08em]">
              WEAR
              <br />
              THE
              <br />
              <span className="text-[#F5E900]">MEME.</span>
            </h1>

            <p className="mt-8 max-w-xl text-sm leading-7 text-white/60 md:mt-10 md:text-base md:leading-8">
              Limited physical pieces for people who were here when it
              happened. Every piece is designed to become its own collectible.
            </p>

            <div className="mt-8 flex flex-wrap gap-3 md:mt-10">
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
                href="#collection"
                className="flex items-center gap-3 border border-white/20 px-6 py-4 text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-white/10"
              >
                THE COLLECTION
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-6">
              <div>
                <div className="text-[7px] font-black tracking-[0.18em] text-white/35">
                  DROP
                </div>

                <div className="mt-2 text-sm font-black text-[#F5E900]">
                  01
                </div>
              </div>

              <div>
                <div className="text-[7px] font-black tracking-[0.18em] text-white/35">
                  FORMAT
                </div>

                <div className="mt-2 text-sm font-black">
                  PHYSICAL + DIGITAL
                </div>
              </div>

              <div>
                <div className="text-[7px] font-black tracking-[0.18em] text-white/35">
                  STATUS
                </div>

                <div className="mt-2 text-sm font-black">
                  LIMITED EDITION
                </div>
              </div>
            </div>
          </div>

          {/* HERO IMAGE */}

          <div className="relative min-h-[430px] md:min-h-[600px] lg:min-h-[680px]">
            <div
              className="absolute left-[4%] top-[9%] h-[72%] w-[72%] rotate-[-7deg] bg-[#F5E900]"
              aria-hidden="true"
            />

            <div
              className="absolute bottom-[4%] right-[0%] h-[57%] w-[54%] rotate-[8deg] bg-[#0057A8]"
              aria-hidden="true"
            />

            <div className="absolute left-[7%] top-[4%] z-20 w-[82%] rotate-[-4deg] transition duration-500 hover:rotate-0">
              <div className="overflow-hidden border-4 border-white bg-white shadow-[20px_25px_60px_rgba(0,0,0,0.35)]">
                <Image
                  src="/merch-hero.png"
                  alt="DNGT Drop 01 merchandise"
                  width={1200}
                  height={1400}
                  className="h-auto w-full"
                  priority
                />
              </div>
            </div>

            <div className="absolute bottom-[6%] right-[1%] z-30 rotate-[8deg] bg-[#003B73] px-5 py-4 shadow-[7px_8px_0_#F5E900]">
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

      {/* ================================================================
          COLLECTION / NFT INTRO
      ================================================================= */}

      <section
        id="collection"
        className="scroll-mt-20 border-b border-[#003B73]/10 bg-white"
      >
        <div className="mx-auto grid max-w-[1500px] gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
              THE COLLECTION
            </div>

            <h2 className="mt-4 text-[clamp(3.2rem,6vw,6.5rem)] font-black leading-[0.8] tracking-[-0.07em]">
              NOT
              <br />
              JUST
              <br />
              <span className="text-[#0057A8]">MERCH.</span>
            </h2>
          </div>

          <div className="flex flex-col justify-end">
            <p className="max-w-4xl text-xl font-bold leading-relaxed tracking-tight md:text-3xl lg:text-4xl">
              Every piece is intended to become a unique digital collectible.
            </p>

            <p className="mt-6 max-w-3xl text-sm leading-7 text-[#003B73]/55 md:text-base md:leading-8">
              DNGT Drop 01 is built around limited physical editions. Each
              individual item will have its own unique identifier and
              verification code, designed to connect the physical piece to a
              future DNGT NFT certificate.
            </p>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              <div className="border border-[#003B73]/10 bg-[#F4F4F0] p-5 md:p-6">
                <div className="text-[8px] font-black tracking-[0.16em] text-[#0057A8]">
                  01
                </div>

                <div className="mt-4 text-[10px] font-black tracking-[0.12em]">
                  LIMITED
                </div>

                <p className="mt-2 text-xs leading-5 text-[#003B73]/50">
                  Each product belongs to a limited edition.
                </p>
              </div>

              <div className="border border-[#003B73]/10 bg-[#F4F4F0] p-5 md:p-6">
                <div className="text-[8px] font-black tracking-[0.16em] text-[#0057A8]">
                  02
                </div>

                <div className="mt-4 text-[10px] font-black tracking-[0.12em]">
                  UNIQUE ID
                </div>

                <p className="mt-2 text-xs leading-5 text-[#003B73]/50">
                  Every physical item will have its own identifier.
                </p>
              </div>

              <div className="border border-[#003B73]/10 bg-[#F4F4F0] p-5 md:p-6">
                <div className="text-[8px] font-black tracking-[0.16em] text-[#0057A8]">
                  03
                </div>

                <div className="mt-4 text-[10px] font-black tracking-[0.12em]">
                  VERIFIABLE
                </div>

                <p className="mt-2 text-xs leading-5 text-[#003B73]/50">
                  Future NFT and barcode verification will confirm authenticity.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SHOP
      ================================================================= */}

      <section
        id="shop"
        className="scroll-mt-20 bg-[#F4F4F0]"
      >
        <div className="mx-auto max-w-[1500px] px-5 py-20 md:px-8 md:py-28">
          <div className="mb-12 flex flex-col justify-between gap-8 md:flex-row md:items-end lg:mb-16">
            <div>
              <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
                DROP 01
              </div>

              <h2 className="mt-3 text-[clamp(3.2rem,7vw,7.5rem)] font-black leading-[0.78] tracking-[-0.08em]">
                PICK
                <br />
                YOUR
                <br />
                <span className="text-[#0057A8]">UNIFORM.</span>
              </h2>
            </div>

            <div className="max-w-sm text-[9px] font-black leading-5 tracking-[0.12em] text-[#003B73]/40">
              LIMITED FIRST DROP
              <br />
              UNIQUE PHYSICAL ITEMS
              <br />
              FUTURE NFT CERTIFICATES
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
              <article
                key={product.name}
                className="group relative overflow-hidden bg-white"
              >
                {/* PRODUCT IMAGE */}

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

                  <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-white px-3 py-2 text-[#003B73] shadow-lg">
                    <ShieldCheck size={12} />

                    <span className="text-[7px] font-black tracking-[0.14em]">
                      NFT COLLECTIBLE
                    </span>
                  </div>
                </div>

                {/* PRODUCT INFORMATION */}

                <div className="p-5 md:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-[10px] font-black tracking-[0.14em]">
                        {product.name}
                      </h3>

                      <p className="mt-2 text-[8px] font-bold tracking-[0.12em] text-[#0057A8]">
                        {product.edition}
                      </p>
                    </div>

                    <span className="whitespace-nowrap text-sm font-black">
                      {product.price}
                    </span>
                  </div>

                  <p className="mt-4 text-xs leading-5 text-[#003B73]/50">
                    {product.description}
                  </p>

                  {/* FUTURE VERIFICATION */}

                  <div className="mt-5 border-t border-[#003B73]/10 pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[7px] font-black tracking-[0.14em] text-[#003B73]/40">
                        UNIQUE ITEM ID
                      </span>

                      <span className="text-right text-[7px] font-black tracking-[0.12em] text-[#0057A8]">
                        ASSIGNED AT PURCHASE
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-2 border border-dashed border-[#003B73]/15 bg-[#F4F4F0] px-3 py-3">
                      <div className="flex h-7 flex-1 items-center gap-[2px] overflow-hidden opacity-30">
                        {[
                          3, 1, 2, 1, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2,
                        ].map((width, barcodeIndex) => (
                          <span
                            key={barcodeIndex}
                            className="h-full shrink-0 bg-[#003B73]"
                            style={{ width: `${width}px` }}
                          />
                        ))}
                      </div>

                      <span className="text-[6px] font-black tracking-[0.12em] text-[#003B73]/40">
                        VERIFICATION
                        <br />
                        COMING
                      </span>
                    </div>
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

      {/* ================================================================
          PHYSICAL → DIGITAL
      ================================================================= */}

      <section className="bg-[#003B73] text-white">
        <div className="mx-auto max-w-[1500px] px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-20">
            <div>
              <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                PHYSICAL → DIGITAL
              </div>

              <h2 className="mt-5 text-[clamp(3.5rem,8vw,8.5rem)] font-black leading-[0.74] tracking-[-0.08em]">
                ONE
                <br />
                PIECE.
                <br />
                <span className="text-[#F5E900]">ONE ID.</span>
              </h2>

              <p className="mt-8 max-w-md text-sm leading-7 text-white/45 md:text-base md:leading-8">
                The long-term idea is simple: one physical item, one unique
                identity, one verifiable digital certificate.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  step: "01 / PURCHASE",
                  title: "GET THE PHYSICAL PIECE.",
                  text: "Your merchandise order creates an individual item record.",
                },
                {
                  step: "02 / IDENTIFY",
                  title: "UNIQUE BARCODE.",
                  text: "The physical item will carry a unique barcode or QR-based identifier.",
                },
                {
                  step: "03 / CERTIFICATE",
                  title: "NFT CERTIFICATE.",
                  text: "The unique physical item can later be linked to its own on-chain NFT certificate.",
                },
                {
                  step: "04 / VERIFY",
                  title: "PROVE IT IS REAL.",
                  text: "Scan the identifier to verify the item record and, once integrated, its corresponding NFT.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="border border-white/10 bg-white/[0.04] p-6 transition hover:bg-white/[0.07] md:p-7"
                >
                  <div className="text-[8px] font-black tracking-[0.18em] text-[#F5E900]">
                    {item.step}
                  </div>

                  <h3 className="mt-5 text-xl font-black tracking-tight md:text-2xl">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-white/45">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-white/10 pt-6 md:mt-16">
            <p className="max-w-4xl text-[9px] font-black leading-5 tracking-[0.12em] text-white/35">
              NFT, barcode and blockchain verification functionality is planned
              for a later integration. No NFT is being represented as minted or
              verified until that integration is live.
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================
          MANIFESTO
      ================================================================= */}

      <section className="overflow-hidden bg-[#F5E900] text-[#003B73]">
        <div className="mx-auto max-w-[1500px] px-5 py-20 md:px-8 md:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
            <div>
              <div className="text-[8px] font-black tracking-[0.2em]">
                THE ENERGY
              </div>

              <h2 className="mt-5 text-[clamp(4rem,9vw,10rem)] font-black leading-[0.7] tracking-[-0.09em]">
                INTERNET
                <br />
                PEOPLE
                <br />
                <span className="text-white">ONLY.</span>
              </h2>
            </div>

            <div className="relative">
              <div className="rotate-[4deg] bg-[#003B73] p-8 text-white shadow-[12px_14px_0_#0057A8] md:p-10 lg:p-12">
                <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                  DNGT MANIFESTO
                </div>

                <p className="mt-6 text-2xl font-black leading-tight tracking-tight md:text-4xl lg:text-5xl">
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

      {/* ================================================================
          CTA
      ================================================================= */}

      <section className="bg-white">
        <div className="mx-auto max-w-[1500px] px-5 py-20 text-center md:px-8 md:py-28">
          <div className="mx-auto max-w-5xl">
            <div className="text-[8px] font-black tracking-[0.2em] text-[#0057A8]">
              DROP 01
            </div>

            <h2 className="mt-5 text-[clamp(3.5rem,8vw,9rem)] font-black leading-[0.74] tracking-[-0.09em]">
              OWN
              <br />
              <span className="text-[#0057A8]">THE MEME.</span>
            </h2>

            <p className="mx-auto mt-8 max-w-2xl text-sm leading-7 text-[#003B73]/50 md:text-base md:leading-8">
              Limited physical pieces. Unique item identities. Future NFT
              certificates. Get your piece from Drop 01.
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link
                href="#shop"
                className="group flex items-center gap-3 bg-[#003B73] px-7 py-4 text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-[#0057A8]"
              >
                SHOP DROP 01

                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/application"
                className="flex items-center gap-3 border-2 border-[#003B73] px-7 py-4 text-[9px] font-black tracking-[0.16em] transition hover:bg-[#003B73] hover:text-white"
              >
                GET $DNGT
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          FOOTER
      ================================================================= */}

      <footer className="bg-[#003B73] text-white">
        <div className="mx-auto max-w-[1500px] px-5 py-14 md:px-8 md:py-16">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_0.6fr_0.6fr] lg:gap-20">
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
                <br />
                NOW WE WEAR IT.
              </p>
            </div>

            <div>
              <div className="text-[8px] font-black tracking-[0.2em] text-[#F5E900]">
                EXPLORE
              </div>

              <div className="mt-5 flex flex-col gap-3">
                <Link
                  href="/"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 transition hover:text-white"
                >
                  DNGT
                </Link>

                <Link
                  href="/application"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 transition hover:text-white"
                >
                  GET $DNGT
                </Link>

                <Link
                  href="/dashboard"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 transition hover:text-white"
                >
                  DASHBOARD
                </Link>

                <Link
                  href="/tokenomics"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 transition hover:text-white"
                >
                  TOKENOMICS
                </Link>

                <Link
                  href="/dashboard/airdrop"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 transition hover:text-white"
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
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 transition hover:text-white"
                >
                  X / TWITTER
                </a>

                <a
                  href="https://t.me/"
                  target="_blank"
                  rel="noreferrer"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 transition hover:text-white"
                >
                  TELEGRAM
                </a>

                <a
                  href="https://discord.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="w-fit text-[9px] font-black tracking-[0.14em] text-white/55 transition hover:text-white"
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