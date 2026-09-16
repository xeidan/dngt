export default function Home() {
  return (
    <main className="min-h-screen bg-[#071A2F] text-white">
      <section className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-20">
        <div className="mb-6 inline-flex w-fit rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70">
          THE MEME IPO
        </div>

        <h1 className="max-w-5xl text-6xl font-black tracking-tight md:text-8xl">
          $DNGT
        </h1>

        <p className="mt-6 max-w-2xl text-xl leading-8 text-white/60 md:text-2xl">
          A meme token inspired by Nigeria&apos;s biggest IPO story.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <button className="rounded-xl bg-[#F5C542] px-6 py-3 font-bold text-[#071A2F] transition hover:scale-[1.02]">
            Join the Waitlist
          </button>

          <button className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold backdrop-blur transition hover:bg-white/10">
            Explore the Meme IPO
          </button>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          <Stat
            value="4.1B"
            label="Total $DNGT supply"
          />

          <Stat
            value="₦5.25"
            label="Proposed IPO price"
          />

          <Stat
            value="2B"
            label="Meme IPO allocation"
          />
        </div>

        <p className="mt-10 max-w-3xl text-sm leading-6 text-white/40">
          $DNGT is an independent digital asset inspired by the Dangote
          Refinery IPO. It is not issued by Dangote Industries Limited and is
          not a Dangote Refinery share.
        </p>
      </section>
    </main>
  );
}

function Stat({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
      <div className="text-3xl font-black">{value}</div>
      <div className="mt-2 text-sm text-white/50">{label}</div>
    </div>
  );
}