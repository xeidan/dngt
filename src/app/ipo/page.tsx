"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CircleDollarSign,
  FileText,
  Info,
  ShieldCheck,
  Users,
} from "lucide-react";

const ipoNumbers = [
  {
    label: "TOTAL $DNGT SUPPLY",
    value: "4.1B",
    suffix: "$DNGT",
  },
  {
    label: "IPO ALLOCATION",
    value: "2B",
    suffix: "$DNGT",
  },
  {
    label: "PROPOSED OFFER PRICE",
    value: "₦5.25",
    suffix: "/ $DNGT",
  },
  {
    label: "MAX / WALLET",
    value: "₦10M",
    suffix: "",
  },
];

const steps = [
  {
    number: "01",
    title: "CREATE ACCOUNT",
    description:
      "Create your DNGT account and provide the information required for your application.",
    icon: <Users size={18} />,
  },
  {
    number: "02",
    title: "CHOOSE YOUR AMOUNT",
    description:
      "Select how much you want to apply for, subject to the maximum application amount per wallet.",
    icon: <CircleDollarSign size={18} />,
  },
  {
    number: "03",
    title: "SUBMIT APPLICATION",
    description:
      "Review your application and submit it through the DNGT application process.",
    icon: <FileText size={18} />,
  },
  {
    number: "04",
    title: "ALLOCATION",
    description:
      "If demand exceeds the available IPO allocation, tokens are allocated according to the stated allocation mechanism.",
    icon: <ShieldCheck size={18} />,
  },
];

const rules = [
  "2B $DNGT is the proposed initial IPO allocation.",
  "The proposed offer price is ₦5.25 per $DNGT.",
  "The maximum proposed application is ₦10M per wallet.",
  "If applications exceed the available allocation, a pro-rata mechanism may apply.",
  "Any excess funds under the final allocation mechanism would be refunded.",
  "The proposed offer price is not a guaranteed future market price.",
];

export default function IpoPage() {
  return (
    <main className="min-h-screen bg-[#F4F4F0] text-[#071A2F]">
      {/* ============================================================
          NAVBAR
      ============================================================ */}
      <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-8">
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src="/dngt-header-logo.png"
              alt="DNGT"
              width={150}
              height={150}
              priority
              className="h-auto w-[85px] object-contain md:w-[100px]"
            />
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <span className="text-[8px] font-black tracking-[0.14em] text-[#003B73]">
              THE IPO
            </span>

            <Link
              href="/treasury"
              className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/45 transition hover:text-[#003B73]"
            >
              TREASURY
            </Link>

            <Link
              href="/transparency"
              className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/45 transition hover:text-[#003B73]"
            >
              TRANSPARENCY
            </Link>

            <Link
              href="/dashboard"
              className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/45 transition hover:text-[#003B73]"
            >
              DASHBOARD
            </Link>
          </nav>

          <Link
            href="/application"
            className="flex items-center gap-2 bg-[#003B73] px-5 py-3 text-[8px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
          >
            APPLY FOR ACCESS
            <ArrowRight size={13} />
          </Link>
        </div>
      </header>

      {/* ============================================================
          HERO
      ============================================================ */}
      <section className="border-b border-[#003B73]/10 bg-white">
        <div className="mx-auto grid max-w-[1500px] md:grid-cols-[1.15fr_0.85fr]">
          <div className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
            <div className="mb-7 flex items-center gap-3 text-[9px] font-black tracking-[0.2em] text-[#003B73]">
              <span className="h-[2px] w-8 bg-[#F5E900]" />
              THE DNGT IPO
            </div>

            <h1 className="max-w-4xl text-[clamp(3.8rem,8vw,8rem)] font-black leading-[0.82] tracking-[-0.065em] text-[#003B73]">
              THE
              <br />
              MEME
              <br />
              IPO.
            </h1>

            <p className="mt-8 max-w-xl text-sm leading-7 text-[#071A2F]/55">
              An internet-native token offering inspired by the cultural
              moment around the Dangote Refinery IPO. $DNGT is an
              independent digital asset and is not a Dangote share.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/application"
                className="flex items-center gap-3 bg-[#003B73] px-6 py-4 text-[9px] font-black tracking-[0.15em] text-white transition hover:bg-[#0057A8]"
              >
                APPLY FOR ACCESS
                <ArrowRight size={14} />
              </Link>

              <Link
                href="/transparency"
                className="flex items-center gap-3 border border-[#003B73]/15 px-6 py-4 text-[9px] font-black tracking-[0.15em] text-[#003B73] transition hover:bg-[#F4F4F0]"
              >
                VIEW TRANSPARENCY
              </Link>
            </div>
          </div>

          <div className="flex min-h-[430px] flex-col justify-between bg-[#003B73] p-7 text-white md:p-10">
            <div>
              <div className="text-[8px] font-black tracking-[0.18em] text-white/40">
                PROPOSED OFFER PRICE
              </div>

              <div className="mt-6 text-[clamp(4rem,8vw,7rem)] font-black leading-none tracking-[-0.07em] text-white">
                ₦5.25
              </div>

              <div className="mt-2 text-[9px] font-black tracking-[0.14em] text-[#F5E900]">
                PER $DNGT
              </div>
            </div>

            <div className="space-y-5 border-t border-white/10 pt-6">
              <div className="flex items-center justify-between">
                <span className="text-[8px] font-black tracking-[0.14em] text-white/40">
                  IPO ALLOCATION
                </span>

                <span className="text-sm font-black">
                  2B $DNGT
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[8px] font-black tracking-[0.14em] text-white/40">
                  MAX / WALLET
                </span>

                <span className="text-sm font-black">
                  ₦10M
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[8px] font-black tracking-[0.14em] text-white/40">
                  NETWORK
                </span>

                <span className="text-sm font-black">
                  BASE
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          DISCLAIMER
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-8 md:px-8">
        <div className="border border-[#003B73]/10 bg-white p-5 md:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#F5E900] text-[#003B73]">
              <Info size={16} />
            </div>

            <div>
              <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
                IMPORTANT
              </div>

              <p className="mt-2 max-w-5xl text-[10px] leading-5 text-[#071A2F]/55">
                $DNGT is an independent digital-asset concept inspired
                by the Dangote Refinery IPO. It is not a Dangote share,
                is not issued by Dangote and does not represent ownership
                in Dangote Industries or the Dangote Refinery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          NUMBERS
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 pb-5 md:px-8">
        <div className="border border-[#003B73]/10 bg-white">
          <div className="border-b border-[#003B73]/10 px-6 py-6 md:px-8">
            <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
              OFFER STRUCTURE
            </div>

            <h2 className="mt-2 text-3xl font-black tracking-[-0.04em] text-[#003B73] md:text-4xl">
              THE NUMBERS.
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4">
            {ipoNumbers.map((item, index) => (
              <div
                key={item.label}
                className={`p-6 md:p-8 ${
                  index !== ipoNumbers.length - 1
                    ? "border-b border-[#003B73]/10 lg:border-b-0 lg:border-r"
                    : ""
                }`}
              >
                <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
                  {item.label}
                </div>

                <div className="mt-5 text-3xl font-black tracking-[-0.05em] text-[#003B73] md:text-4xl">
                  {item.value}
                </div>

                {item.suffix && (
                  <div className="mt-1 text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
                    {item.suffix}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          HOW IT WORKS
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 md:px-8">
        <div className="border border-[#003B73]/10 bg-white">
          <div className="grid md:grid-cols-[0.7fr_1.3fr]">
            <div className="bg-[#071A2F] p-7 text-white md:p-10">
              <div className="flex items-center gap-3 text-[8px] font-black tracking-[0.18em] text-white/40">
                <span className="h-[2px] w-7 bg-[#F5E900]" />
                HOW IT WORKS
              </div>

              <h2 className="mt-7 text-4xl font-black leading-[0.9] tracking-[-0.05em] md:text-5xl">
                SIMPLE
                <br />
                RULES.
                <br />
                CLEAR
                <br />
                PROCESS.
              </h2>

              <p className="mt-7 max-w-sm text-[10px] leading-5 text-white/45">
                The proposed process is designed around a fixed
                allocation, a defined offer price and a clear allocation
                mechanism.
              </p>
            </div>

            <div className="grid md:grid-cols-2">
              {steps.map((step, index) => (
                <div
                  key={step.number}
                  className={`p-6 md:p-8 ${
                    index < 2
                      ? "border-b border-[#003B73]/10"
                      : ""
                  } ${
                    index % 2 === 0
                      ? "md:border-r md:border-[#003B73]/10"
                      : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center bg-[#003B73] text-[#F5E900]">
                      {step.icon}
                    </div>

                    <span className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/25">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-7 text-sm font-black tracking-[0.08em] text-[#003B73]">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-[10px] leading-5 text-[#071A2F]/45">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          OVERSUBSCRIPTION
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 md:px-8">
        <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="border border-[#003B73]/10 bg-[#F5E900] p-7 md:p-10">
            <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/50">
              OVERSUBSCRIPTION
            </div>

            <h2 className="mt-5 text-4xl font-black leading-[0.9] tracking-[-0.05em] text-[#003B73] md:text-6xl">
              MORE
              <br />
              DEMAND?
              <br />
              PRO-RATA.
            </h2>

            <p className="mt-7 max-w-xl text-[10px] leading-5 text-[#003B73]/55">
              If total valid applications exceed the tokens available
              for the IPO allocation, the proposed mechanism is to
              allocate proportionally and refund the unallocated amount.
            </p>
          </div>

          <div className="border border-[#003B73]/10 bg-white p-7 md:p-10">
            <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
              EXAMPLE
            </div>

            <div className="mt-6 space-y-0">
              <ExampleRow
                label="AVAILABLE"
                value="2B $DNGT"
              />

              <ExampleRow
                label="TOTAL REQUESTED"
                value="4B $DNGT"
              />

              <ExampleRow
                label="ESTIMATED ALLOCATION"
                value="50%"
                highlight
              />

              <ExampleRow
                label="UNALLOCATED"
                value="50%"
              />
            </div>

            <div className="mt-7 border-t border-[#003B73]/10 pt-6">
              <p className="text-[9px] leading-5 text-[#071A2F]/40">
                Example only. Actual allocation would depend on the
                final offering rules and verified applications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          RULES
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 md:px-8">
        <div className="border border-[#003B73]/10 bg-white">
          <div className="border-b border-[#003B73]/10 px-6 py-6 md:px-8">
            <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/45">
              OFFER RULES
            </div>

            <h2 className="mt-2 text-2xl font-black tracking-[-0.03em] text-[#003B73]">
              KNOW THE RULES.
            </h2>
          </div>

          <div className="grid md:grid-cols-2">
            {rules.map((rule, index) => (
              <div
                key={rule}
                className={`flex gap-4 p-6 md:p-8 ${
                  index < 4
                    ? "border-b border-[#003B73]/10"
                    : ""
                } ${
                  index % 2 === 0
                    ? "md:border-r md:border-[#003B73]/10"
                    : ""
                }`}
              >
                <Check
                  size={16}
                  className="mt-0.5 shrink-0 text-[#0057A8]"
                />

                <p className="text-[10px] leading-5 text-[#071A2F]/55">
                  {rule}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          PRICE EXPLANATION
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 md:px-8">
        <div className="bg-[#003B73] p-7 text-white md:p-10">
          <div className="grid gap-8 md:grid-cols-[0.75fr_1.25fr] md:items-center">
            <div>
              <div className="text-[8px] font-black tracking-[0.18em] text-white/40">
                PRICE
              </div>

              <div className="mt-4 text-5xl font-black tracking-[-0.06em] text-[#F5E900] md:text-7xl">
                ₦5.25
              </div>

              <div className="mt-2 text-[8px] font-black tracking-[0.15em] text-white/40">
                PROPOSED OFFER PRICE
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-black tracking-[-0.03em] md:text-3xl">
                OFFER PRICE ≠ MARKET PRICE
              </h2>

              <p className="mt-4 max-w-2xl text-[10px] leading-6 text-white/50">
                ₦5.25 is the proposed initial offer price. If $DNGT
                becomes available for secondary trading, its market
                price would be determined by buyers and sellers and may
                be higher or lower than the proposed offer price.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          CTA
      ============================================================ */}
      <section className="mx-auto max-w-[1500px] px-5 py-5 pb-12 md:px-8">
        <div className="flex flex-col gap-7 border border-[#003B73]/10 bg-white p-7 md:flex-row md:items-center md:justify-between md:p-10">
          <div>
            <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
              READY?
            </div>

            <h2 className="mt-2 text-3xl font-black tracking-[-0.04em] text-[#003B73]">
              ENTER THE MEME IPO.
            </h2>

            <p className="mt-2 text-[10px] text-[#071A2F]/40">
              Review the application process before continuing.
            </p>
          </div>

          <Link
            href="/application"
            className="flex items-center justify-center gap-3 bg-[#003B73] px-7 py-4 text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-[#0057A8]"
          >
            APPLY FOR ACCESS
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* ============================================================
          FOOTER
      ============================================================ */}
      <footer className="border-t border-[#003B73]/10 bg-white">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-5 px-5 py-8 md:flex-row md:items-center md:justify-between md:px-8">
          <div>
            <div className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/35">
              © 2026 DNGT
            </div>

            <div className="mt-2 text-[8px] text-[#003B73]/30">
              INDEPENDENT DIGITAL ASSET CONCEPT.
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <Link
              href="/treasury"
              className="text-[8px] font-black tracking-[0.13em] text-[#003B73]/40 transition hover:text-[#003B73]"
            >
              TREASURY
            </Link>

            <Link
              href="/transparency"
              className="text-[8px] font-black tracking-[0.13em] text-[#003B73]/40 transition hover:text-[#003B73]"
            >
              TRANSPARENCY
            </Link>

            <Link
              href="/dashboard"
              className="text-[8px] font-black tracking-[0.13em] text-[#003B73]/40 transition hover:text-[#003B73]"
            >
              DASHBOARD
            </Link>

            <Link
              href="/application"
              className="text-[8px] font-black tracking-[0.13em] text-[#003B73]/40 transition hover:text-[#003B73]"
            >
              APPLY
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

/* ================================================================
   COMPONENTS
================================================================ */

function ExampleRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-5 border-b border-[#003B73]/10 py-5 last:border-0">
      <span className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/40">
        {label}
      </span>

      <span
        className={`text-right text-sm font-black ${
          highlight
            ? "text-[#0057A8]"
            : "text-[#003B73]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}