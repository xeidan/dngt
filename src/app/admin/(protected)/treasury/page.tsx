import { createClient } from "@/lib/supabase/server";

const TOTAL_SUPPLY = 4_100_000_000;
const TREASURY_ALLOCATION = 615_000_000;
const LIQUIDITY_ALLOCATION = 615_000_000;
const TEAM_ALLOCATION = 410_000_000;
const COMMUNITY_ALLOCATION = 410_000_000;
const SALE_ALLOCATION = 2_050_000_000;

const SALE_PROCEEDS_LIQUIDITY_RATE = 0.5;
const SALE_PROCEEDS_TREASURY_RATE = 0.5;

export default async function AdminTreasuryPage() {
  const supabase = await createClient();

  const { data: confirmedPayments } = await supabase
    .from("purchase_payments")
    .select("received_amount_usdc")
    .eq("status", "CONFIRMED")
    .eq("sale_environment", "LIVE");

  const totalRaisedUsdc =
    confirmedPayments?.reduce(
      (sum, payment) =>
        sum + Number(payment.received_amount_usdc || 0),
      0,
    ) ?? 0;

  const liquidityReserve =
    totalRaisedUsdc * SALE_PROCEEDS_LIQUIDITY_RATE;

  const treasuryProceeds =
    totalRaisedUsdc * SALE_PROCEEDS_TREASURY_RATE;

  const allocations = [
    {
      label: "PRIMARY SALE",
      amount: SALE_ALLOCATION,
      percentage: 50,
    },
    {
      label: "LIQUIDITY",
      amount: LIQUIDITY_ALLOCATION,
      percentage: 15,
    },
    {
      label: "TREASURY",
      amount: TREASURY_ALLOCATION,
      percentage: 15,
    },
    {
      label: "COMMUNITY / AIRDROP",
      amount: COMMUNITY_ALLOCATION,
      percentage: 10,
    },
    {
      label: "TEAM",
      amount: TEAM_ALLOCATION,
      percentage: 10,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      <div className="mb-8">
        <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
          MANAGEMENT
        </p>

        <h1 className="mt-2 text-2xl font-black text-[#003B73]">
          Treasury
        </h1>

        <p className="mt-2 text-sm text-[#003B73]/50">
          Monitor DNGT treasury, liquidity reserves and token
          allocation.
        </p>
      </div>

      {/* FINANCIAL OVERVIEW */}
      <div className="grid gap-4 md:grid-cols-4">
        <Metric
          label="LIVE USDC RAISED"
          value={`$${totalRaisedUsdc.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
        />

        <Metric
          label="LIQUIDITY · 50% OF SALE PROCEEDS"
          value={`$${liquidityReserve.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
        />

        <Metric
          label="TREASURY · 50% OF SALE PROCEEDS"
          value={`$${treasuryProceeds.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
        />

        <Metric
          label="TOTAL TOKEN SUPPLY"
          value={`${TOTAL_SUPPLY.toLocaleString()} DNGT`}
        />
      </div>

      {/* TOKEN ALLOCATION */}
      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="mb-6">
          <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
            TOKENOMICS
          </p>

          <h2 className="mt-2 text-lg font-black text-[#003B73]">
            DNGT allocation
          </h2>
        </div>

        <div className="space-y-4">
          {allocations.map((allocation) => (
            <div key={allocation.label}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[9px] font-black tracking-[0.1em] text-[#003B73]/60">
                  {allocation.label}
                </span>

                <span className="text-[10px] font-black text-[#003B73]">
                  {allocation.amount.toLocaleString()} DNGT
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-[#003B73]/5">
                <div
                  className="h-full rounded-full bg-[#003B73]"
                  style={{
                    width: `${allocation.percentage}%`,
                  }}
                />
              </div>

              <div className="mt-1 text-[8px] font-bold text-[#003B73]/35">
                {allocation.percentage}% OF TOTAL SUPPLY
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SALE PROCEEDS */}
      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="mb-5">
          <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
            SALE PROCEEDS
          </p>

          <h2 className="mt-2 text-lg font-black text-[#003B73]">
            50 / 50 proceeds allocation
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-[#F4F6F7] p-5">
            <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
              LIQUIDITY PROGRAM
            </div>

            <div className="mt-2 text-2xl font-black text-[#003B73]">
              $
              {liquidityReserve.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>

            <p className="mt-2 text-xs leading-5 text-[#003B73]/45">
              50% of confirmed LIVE USDC sale proceeds is allocated
              to the liquidity program.
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F7] p-5">
            <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
              TREASURY PROGRAM
            </div>

            <div className="mt-2 text-2xl font-black text-[#003B73]">
              $
              {treasuryProceeds.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>

            <p className="mt-2 text-xs leading-5 text-[#003B73]/45">
              50% of confirmed LIVE USDC sale proceeds is allocated
              to the treasury.
            </p>
          </div>
        </div>
      </section>

      {/* TREASURY STATUS */}
      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
          TREASURY STATUS
        </p>

        <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-5">
          <div className="text-sm font-black text-green-800">
            Treasury monitoring active
          </div>

          <p className="mt-2 text-sm leading-6 text-green-700">
            LIVE sale proceeds are tracked separately from TEST
            records. Confirmed LIVE USDC proceeds are accounted for
            using the 50% liquidity / 50% treasury model.
          </p>
        </div>
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-5">
      <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </div>

      <div className="mt-2 text-2xl font-black text-[#003B73]">
        {value}
      </div>
    </div>
  );
}
