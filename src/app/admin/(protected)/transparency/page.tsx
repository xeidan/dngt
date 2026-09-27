import { createClient } from "@/lib/supabase/server";

const TOTAL_SUPPLY = 4_100_000_000;
const SALE_ALLOCATION = 2_050_000_000;
const LIQUIDITY_ALLOCATION = 615_000_000;
const TREASURY_ALLOCATION = 615_000_000;
const COMMUNITY_ALLOCATION = 410_000_000;
const TEAM_ALLOCATION = 410_000_000;

const SALE_PROCEEDS_LIQUIDITY_RATE = 0.5;
const SALE_PROCEEDS_TREASURY_RATE = 0.5;

export default async function TransparencyPage() {
  const supabase = await createClient();

  const { data: payments } = await supabase
    .from("purchase_payments")
    .select("received_amount_usdc, status")
    .eq("status", "CONFIRMED")
    .eq("sale_environment", "LIVE");

  const { data: purchases } = await supabase
    .from("purchases")
    .select("token_amount, payment_status, dngt_settlement_status")
    .eq("payment_status", "CONFIRMED")
    .eq("sale_environment", "LIVE");

  const totalRaisedUsdc = (payments ?? []).reduce(
    (sum, payment) =>
      sum + Number(payment.received_amount_usdc ?? 0),
    0,
  );

  const dngtSold = (purchases ?? []).reduce(
    (sum, purchase) =>
      sum + Number(purchase.token_amount ?? 0),
    0,
  );

  // Sale proceeds are split 50/50 between liquidity and treasury.
  // This is separate from the fixed 15% DNGT tokenomics allocation.
  const liquidityReserve =
    totalRaisedUsdc * SALE_PROCEEDS_LIQUIDITY_RATE;

  const treasuryProceeds =
    totalRaisedUsdc * SALE_PROCEEDS_TREASURY_RATE;

  const settledTokens = (purchases ?? [])
    .filter(
      (purchase) =>
        purchase.dngt_settlement_status === "CONFIRMED",
    )
    .reduce(
      (sum, purchase) =>
        sum + Number(purchase.token_amount ?? 0),
      0,
    );

  const saleProgress =
    (dngtSold / SALE_ALLOCATION) * 100;

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      <div className="mb-8">
        <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
          TRANSPARENCY
        </p>

        <h1 className="mt-2 text-2xl font-black text-[#003B73]">
          Transparency
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-[#003B73]/50">
          Public-facing supply, allocation and LIVE sale
          information reflected from the DNGT system.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="TOTAL SUPPLY"
          value={`${TOTAL_SUPPLY.toLocaleString()} DNGT`}
        />

        <Metric
          label="DNGT SOLD"
          value={`${dngtSold.toLocaleString()} DNGT`}
        />

        <Metric
          label="TOKENS SETTLED"
          value={`${settledTokens.toLocaleString()} DNGT`}
        />

        <Metric
          label="LIVE RAISED"
          value={`$${totalRaisedUsdc.toLocaleString(
            undefined,
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            },
          )}`}
        />
      </div>

      <section className="mt-8 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
              PRIMARY SALE
            </p>

            <h2 className="mt-2 text-lg font-black text-[#003B73]">
              Sale allocation
            </h2>
          </div>

          <span className="text-sm font-black text-[#003B73]">
            {Math.min(saleProgress, 100).toFixed(2)}%
          </span>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#003B73]/10">
          <div
            className="h-full rounded-full bg-[#F5E900]"
            style={{
              width: `${Math.min(saleProgress, 100)}%`,
            }}
          />
        </div>

        <div className="mt-3 flex justify-between text-[9px] font-bold text-[#003B73]/40">
          <span>{dngtSold.toLocaleString()} DNGT</span>

          <span>
            {SALE_ALLOCATION.toLocaleString()} DNGT
          </span>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="mb-6">
          <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
            TOKENOMICS
          </p>

          <h2 className="mt-2 text-lg font-black text-[#003B73]">
            Fixed supply allocation
          </h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <Allocation
            label="Primary Sale"
            amount={SALE_ALLOCATION}
            percentage="50%"
          />

          <Allocation
            label="Liquidity"
            amount={LIQUIDITY_ALLOCATION}
            percentage="15%"
          />

          <Allocation
            label="Treasury"
            amount={TREASURY_ALLOCATION}
            percentage="15%"
          />

          <Allocation
            label="Community"
            amount={COMMUNITY_ALLOCATION}
            percentage="10%"
          />

          <Allocation
            label="Team"
            amount={TEAM_ALLOCATION}
            percentage="10%"
          />
        </div>
      </section>

      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        <InfoCard
          title="Liquidity proceeds"
          value={`$${liquidityReserve.toLocaleString(
            undefined,
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            },
          )}`}
          description="50% of confirmed LIVE USDC sale proceeds is allocated to the liquidity program."
        />

        <InfoCard
          title="Treasury proceeds"
          value={`$${treasuryProceeds.toLocaleString(
            undefined,
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            },
          )}`}
          description="50% of confirmed LIVE USDC sale proceeds is allocated to the treasury."
        />
      </section>

      <section className="mt-5">
        <InfoCard
          title="Supply integrity"
          value="4.1B DNGT"
          description="The DNGT token contract defines a fixed total supply of 4.1 billion tokens across the documented allocations."
        />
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
      <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </p>

      <p className="mt-3 text-xl font-black text-[#003B73]">
        {value}
      </p>
    </div>
  );
}

function Allocation({
  label,
  amount,
  percentage,
}: {
  label: string;
  amount: number;
  percentage: string;
}) {
  return (
    <div className="rounded-xl border border-[#003B73]/10 p-4">
      <p className="text-[9px] font-black text-[#003B73]">
        {label}
      </p>

      <p className="mt-3 text-lg font-black text-[#003B73]">
        {percentage}
      </p>

      <p className="mt-1 text-[9px] text-[#003B73]/40">
        {amount.toLocaleString()} DNGT
      </p>
    </div>
  );
}

function InfoCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-6">
      <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
        {title.toUpperCase()}
      </p>

      <p className="mt-3 text-2xl font-black text-[#003B73]">
        {value}
      </p>

      <p className="mt-3 text-xs leading-5 text-[#003B73]/45">
        {description}
      </p>
    </div>
  );
}
