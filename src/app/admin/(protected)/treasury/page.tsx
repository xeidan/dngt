import { createClient } from "@/lib/supabase/server";

const TOTAL_SUPPLY = 4_100_000_000;
const TREASURY_ALLOCATION = 615_000_000;
const LIQUIDITY_ALLOCATION = 615_000_000;
const TEAM_ALLOCATION = 410_000_000;
const COMMUNITY_ALLOCATION = 410_000_000;
const SALE_ALLOCATION = 2_050_000_000;

export default async function AdminTreasuryPage() {
  const supabase = await createClient();

  const { data: confirmedPayments } = await supabase
    .from("purchase_payments")
    .select("received_amount_usdc")
    .eq("status", "CONFIRMED");

  const totalRaisedUsdc =
    confirmedPayments?.reduce(
      (sum, payment) =>
        sum + Number(payment.received_amount_usdc || 0),
      0,
    ) ?? 0;

  const liquidityReserve = totalRaisedUsdc * 0.15;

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
      <div className="grid gap-4 md:grid-cols-3">
        <Metric
          label="CONFIRMED USDC RAISED"
          value={`$${totalRaisedUsdc.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
        />

        <Metric
          label="LIQUIDITY RESERVE · 15%"
          value={`$${liquidityReserve.toLocaleString(undefined, {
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

      {/* LIQUIDITY */}
      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="mb-5">
          <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
            LIQUIDITY
          </p>

          <h2 className="mt-2 text-lg font-black text-[#003B73]">
            Liquidity reserve
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-[#F4F6F7] p-5">
            <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
              ACCUMULATED RESERVE
            </div>

            <div className="mt-2 text-2xl font-black text-[#003B73]">
              $
              {liquidityReserve.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>

            <p className="mt-2 text-xs text-[#003B73]/45">
              15% of confirmed USDC sale proceeds.
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F6F7] p-5">
            <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
              LIQUIDITY TOKEN ALLOCATION
            </div>

            <div className="mt-2 text-2xl font-black text-[#003B73]">
              {LIQUIDITY_ALLOCATION.toLocaleString()}
            </div>

            <p className="mt-2 text-xs text-[#003B73]/45">
              DNGT reserved for liquidity.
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
            Sale proceeds and the 15% liquidity reserve are being
            calculated from confirmed payment records.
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