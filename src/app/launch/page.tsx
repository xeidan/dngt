"use client";

import { useState } from "react";

const jokes = [
  "IPO wey turn OIP.",
  "No allocation wahala.",
  "No prospectus wahala.",
  "No chairman approval.",
  "Just vibes.",
];

export default function LaunchPage() {
  const [joke, setJoke] = useState(jokes[0]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#003B73] text-white selection:bg-[#FFD447] selection:text-[#003B73]">
      {/* NAV */}
      <nav className="relative z-20 flex items-center justify-between px-6 py-6 md:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 rotate-[-6deg] items-center justify-center rounded-2xl border-2 border-white bg-[#FFD447] text-2xl font-black text-[#003B73] shadow-[4px_4px_0_#001f3d]">
            D
          </div>

          <span className="text-xl font-black tracking-[-0.04em]">
            DNGT
          </span>
        </div>

        <button className="rounded-full border-2 border-white bg-white px-5 py-2.5 text-sm font-black text-[#003B73] shadow-[4px_4px_0_#001f3d] transition hover:-translate-y-1 hover:shadow-[6px_6px_0_#001f3d]">
          BUY OIP
        </button>
      </nav>

      {/* HERO */}
      <section className="relative mx-auto flex min-h-[calc(100vh-90px)] max-w-7xl flex-col items-center justify-center px-6 pb-24 pt-10 text-center">
        {/* decorative blobs */}
        <div className="absolute left-[-100px] top-20 h-52 w-52 rounded-full bg-[#1C75BC] opacity-60 blur-2xl" />
        <div className="absolute right-[-100px] top-40 h-72 w-72 rounded-full bg-[#FFD447] opacity-20 blur-3xl" />

        {/* sticker */}
        <div className="absolute right-[5%] top-[10%] hidden rotate-12 rounded-2xl border-4 border-[#003B73] bg-[#FFD447] px-5 py-3 text-sm font-black text-[#003B73] shadow-[7px_7px_0_#001f3d] md:block">
          VERY SERIOUS
          <br />
          BUSINESS™
        </div>

        <div className="relative z-10">
          <div className="mb-7 inline-flex rotate-[-2deg] items-center gap-2 rounded-full border-2 border-white/80 bg-[#1C75BC] px-5 py-2 text-xs font-black uppercase tracking-widest shadow-[4px_4px_0_#001f3d]">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#FFD447]" />
            The unofficial IPO
          </div>

          <h1 className="mx-auto max-w-5xl text-[clamp(4.5rem,15vw,11rem)] font-black leading-[0.78] tracking-[-0.09em]">
            IPO
            <br />
            <span className="relative inline-block text-[#FFD447]">
              WEY
              <span className="absolute -right-4 -top-7 rotate-12 text-2xl tracking-normal md:-right-8 md:-top-5 md:text-5xl">
                🤡
              </span>
            </span>
            <br />
            TURN
            <br />
            <span className="text-white">OIP.</span>
          </h1>

          <p className="mx-auto mt-10 max-w-xl text-lg font-bold leading-relaxed text-white/80 md:text-2xl">
            They said IPO.
            <br />
            We said{" "}
            <span className="rounded-lg bg-[#FFD447] px-2 py-1 text-[#003B73]">
              OIP.
            </span>
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button className="group rounded-2xl border-4 border-[#001f3d] bg-[#FFD447] px-9 py-5 text-lg font-black text-[#003B73] shadow-[8px_8px_0_#001f3d] transition duration-150 hover:-translate-y-1 hover:translate-x-1 hover:shadow-[4px_4px_0_#001f3d] active:translate-x-2 active:translate-y-2 active:shadow-none">
              BUY THE OIP
              <span className="ml-2 inline-block transition group-hover:rotate-12">
                →
              </span>
            </button>

            <button className="rounded-2xl border-4 border-white bg-transparent px-9 py-5 text-lg font-black shadow-[6px_6px_0_rgba(0,0,0,0.25)] transition hover:bg-white hover:text-[#003B73]">
              X / TWITTER
            </button>
          </div>
        </div>

        {/* floating bottom sticker */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 rotate-[-3deg] whitespace-nowrap rounded-xl border-2 border-[#003B73] bg-white px-5 py-3 text-sm font-black text-[#003B73] shadow-[5px_5px_0_#001f3d]">
          🇳🇬 NA WHO SEND US?
        </div>
      </section>

      {/* YELLOW MARQUEE */}
      <section className="relative rotate-[-2deg] scale-105 border-y-4 border-[#003B73] bg-[#FFD447] py-5 text-[#003B73]">
        <div className="flex whitespace-nowrap text-2xl font-black uppercase tracking-tight md:text-4xl">
          <div className="animate-[marquee_18s_linear_infinite]">
            IPO WEY NO IPO ★ NO PRESALE ★ NO WAHALA ★ JUST OIP ★ IPO WEY NO IPO ★
            NO PRESALE ★ NO WAHALA ★ JUST OIP ★
          </div>
        </div>
      </section>

      {/* STORY */}
      <section className="relative bg-[#F5F1E8] px-6 py-28 text-[#003B73]">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2 md:items-center">
          <div>
            <div className="mb-5 inline-block rotate-[-3deg] rounded-lg bg-[#FF6B5F] px-4 py-2 text-sm font-black text-white shadow-[4px_4px_0_#003B73]">
              THE STORY
            </div>

            <h2 className="text-6xl font-black leading-[0.85] tracking-[-0.07em] md:text-8xl">
              WE JUST
              <br />
              WANTED
              <br />
              TO{" "}
              <span className="text-[#1C75BC] underline decoration-[#FFD447] decoration-8 underline-offset-4">
                IPO.
              </span>
            </h2>

            <p className="mt-8 max-w-lg text-lg font-bold leading-relaxed md:text-xl">
              Then things got complicated.
              <br />
              Forms. Queues. Allocations. Waiting.
              <br />
              <br />
              So naturally, we did the most reasonable thing possible.
            </p>
          </div>

          {/* fake product */}
          <div className="relative flex min-h-[420px] items-center justify-center">
            <div className="absolute right-10 top-5 rotate-12 rounded-full bg-[#FFD447] px-5 py-3 text-sm font-black shadow-[5px_5px_0_#003B73]">
              OOPS.
            </div>

            <div className="relative flex h-72 w-72 rotate-[-7deg] items-center justify-center rounded-[4rem] border-8 border-[#003B73] bg-[#1C75BC] shadow-[14px_14px_0_#003B73] md:h-80 md:w-80">
              <div className="text-center">
                <div className="text-8xl font-black tracking-[-0.1em] text-[#FFD447]">
                  OIP
                </div>
                <div className="mt-2 text-sm font-black uppercase tracking-[0.25em]">
                  Very Official
                </div>
              </div>

              <div className="absolute -bottom-8 -left-8 rotate-[-15deg] rounded-xl bg-[#FF6B5F] px-4 py-3 text-xs font-black text-white shadow-[5px_5px_0_#003B73]">
                NOT AN IPO
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NUMBERS */}
      <section className="bg-[#FFD447] px-6 py-24 text-[#003B73]">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="text-sm font-black uppercase tracking-[0.3em]">
              VERY IMPORTANT NUMBERS
            </p>
            <h2 className="mt-3 text-5xl font-black tracking-[-0.06em] md:text-7xl">
              WE DID THE MATH.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              ["4.1B", "TOTAL SUPPLY"],
              ["0%", "BORING"],
              ["100%", "MEME"],
            ].map(([number, label], index) => (
              <div
                key={label}
                className={`rounded-[2rem] border-4 border-[#003B73] bg-white p-8 shadow-[8px_8px_0_#003B73] ${
                  index === 1 ? "rotate-2" : index === 2 ? "-rotate-2" : ""
                }`}
              >
                <div className="text-6xl font-black tracking-[-0.07em] md:text-7xl">
                  {number}
                </div>
                <div className="mt-3 text-sm font-black tracking-widest">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RANDOM JOKE MACHINE */}
      <section className="bg-[#1C75BC] px-6 py-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-block rotate-2 rounded-lg bg-[#FFD447] px-4 py-2 text-xs font-black text-[#003B73] shadow-[4px_4px_0_#001f3d]">
            OIP MACHINE™
          </div>

          <h2 className="text-5xl font-black tracking-[-0.06em] md:text-7xl">
            PRESS THE BUTTON.
          </h2>

          <div className="mx-auto mt-10 min-h-[130px] max-w-2xl rounded-[2rem] border-4 border-white bg-[#003B73] p-8 shadow-[8px_8px_0_#001f3d]">
            <p className="text-2xl font-black md:text-4xl">“{joke}”</p>
          </div>

          <button
            onClick={() =>
              setJoke(jokes[Math.floor(Math.random() * jokes.length)])
            }
            className="mt-8 rounded-2xl border-4 border-[#003B73] bg-[#FFD447] px-8 py-4 font-black text-[#003B73] shadow-[7px_7px_0_#001f3d] transition hover:-translate-y-1 hover:shadow-[9px_9px_0_#001f3d] active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            GIVE ME ANOTHER ONE
          </button>
        </div>
      </section>

      {/* ROADMAP */}
      <section className="bg-[#F5F1E8] px-6 py-28 text-[#003B73]">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16">
            <div className="mb-5 inline-block rotate-2 rounded-lg bg-[#1C75BC] px-4 py-2 text-sm font-black text-white shadow-[4px_4px_0_#003B73]">
              ROADMAP
            </div>

            <h2 className="text-6xl font-black tracking-[-0.07em] md:text-8xl">
              WE HAVE
              <br />
              NO IDEA.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-4">
            {[
              ["01", "LAUNCH", "Press button."],
              ["02", "MEMES", "Make noise."],
              ["03", "COMMUNITY", "Cause wahala."],
              ["04", "???", "We go see."],
            ].map(([number, title, text], index) => (
              <div
                key={number}
                className={`rounded-[2rem] border-4 border-[#003B73] bg-white p-7 shadow-[7px_7px_0_#003B73] ${
                  index % 2 === 0 ? "rotate-[-2deg]" : "rotate-[2deg]"
                }`}
              >
                <div className="text-sm font-black opacity-40">{number}</div>
                <div className="mt-10 text-3xl font-black">{title}</div>
                <p className="mt-3 font-bold">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#003B73] px-6 py-32 text-center">
        <div className="absolute left-[-100px] top-20 h-64 w-64 rounded-full bg-[#1C75BC] opacity-40 blur-3xl" />
        <div className="absolute bottom-0 right-[-100px] h-72 w-72 rounded-full bg-[#FFD447] opacity-20 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-4xl">
          <div className="mb-8 text-7xl md:text-9xl">🫡</div>

          <h2 className="text-6xl font-black leading-[0.85] tracking-[-0.08em] md:text-9xl">
            WELCOME
            <br />
            TO THE
            <br />
            <span className="text-[#FFD447]">OIP.</span>
          </h2>

          <p className="mx-auto mt-8 max-w-xl text-lg font-bold text-white/70 md:text-xl">
            The unofficial IPO.
            <br />
            The official meme.
          </p>

          <button className="mt-10 rounded-2xl border-4 border-[#001f3d] bg-[#FFD447] px-10 py-5 text-xl font-black text-[#003B73] shadow-[9px_9px_0_#001f3d] transition hover:-translate-y-1 hover:translate-x-1 hover:shadow-[5px_5px_0_#001f3d]">
            BUY OIP →
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="flex flex-col items-center justify-between gap-5 bg-[#001f3d] px-6 py-8 text-sm font-bold text-white/60 md:flex-row md:px-10">
        <div className="font-black text-white">DNGT © 2026</div>

        <div className="flex gap-6">
          <a href="#" className="transition hover:text-[#FFD447]">
            X
          </a>
          <a href="#" className="transition hover:text-[#FFD447]">
            TELEGRAM
          </a>
          <a href="#" className="transition hover:text-[#FFD447]">
            DEX
          </a>
        </div>

        <div>NOT FINANCIAL ADVICE. OBVIOUSLY.</div>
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
      `}</style>
    </main>
  );
}