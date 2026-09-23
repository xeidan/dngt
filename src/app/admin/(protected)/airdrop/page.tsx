import { createClient } from "@/lib/supabase/server";

const AIRDROP_ALLOCATION = 410_000_000;

export default async function AdminAirdropPage() {
  const supabase = await createClient();

  // We currently don't have a confirmed airdrop allocation table
  // in the database schema, so this page only exposes the
  // configured allocation and a placeholder operational state.

  const { count: userCount } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true });

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      <div className="mb-8">
        <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
          MANAGEMENT
        </p>

        <h1 className="mt-2 text-2xl font-black text-[#003B73]">
          Airdrop
        </h1>

        <p className="mt-2 text-sm text-[#003B73]/50">
          Manage the DNGT community allocation and airdrop operations.
        </p>
      </div>

      {/* OVERVIEW */}
      <div className="grid gap-4 md:grid-cols-3">
        <Metric
          label="AIRDROP ALLOCATION"
          value={AIRDROP_ALLOCATION.toLocaleString()}
          suffix="DNGT"
        />

        <Metric
          label="REGISTERED USERS"
          value={(userCount ?? 0).toLocaleString()}
        />

        <Metric
          label="DISTRIBUTION STATUS"
          value="NOT CONFIGURED"
        />
      </div>

      {/* ALLOCATION CARD */}
      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
              COMMUNITY ALLOCATION
            </p>

            <h2 className="mt-2 text-3xl font-black text-[#003B73]">
              410,000,000 DNGT
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#003B73]/50">
              This represents 10% of the fixed 4.1 billion DNGT
              total supply allocated to the community and airdrop.
            </p>
          </div>

          <div className="rounded-xl bg-[#F5E900] px-5 py-4 text-center">
            <div className="text-2xl font-black text-[#003B73]">
              10%
            </div>

            <div className="mt-1 text-[8px] font-black tracking-[0.15em] text-[#003B73]/60">
              OF TOTAL SUPPLY
            </div>
          </div>
        </div>
      </section>

      {/* OPERATIONS */}
      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="mb-5">
          <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
            OPERATIONS
          </p>

          <h2 className="mt-2 text-lg font-black text-[#003B73]">
            Airdrop distribution
          </h2>
        </div>

        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5">
          <p className="text-sm font-bold text-yellow-800">
            Distribution system not configured
          </p>

          <p className="mt-2 text-sm leading-6 text-yellow-700">
            No verified airdrop allocation table or distribution
            workflow is currently connected to this admin page.
            Distribution controls will remain disabled until the
            allocation schema is implemented.
          </p>
        </div>
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
  suffix,
}: {
  label: string;
  value: string;
  suffix?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-5">
      <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </div>

      <div className="mt-2 text-2xl font-black text-[#003B73]">
        {value}
      </div>

      {suffix && (
        <div className="mt-1 text-[9px] font-bold text-[#003B73]/40">
          {suffix}
        </div>
      )}
    </div>
  );
}