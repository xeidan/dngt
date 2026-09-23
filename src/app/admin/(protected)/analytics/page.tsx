import { createClient } from "@/lib/supabase/server";

export default async function AdminAnalyticsPage() {
  const supabase = await createClient();

  const [
    { data: payments },
    { data: purchases },
    { count: users },
  ] = await Promise.all([
    supabase
      .from("purchase_payments")
      .select("received_amount_usdc, status, created_at"),

    supabase
      .from("purchases")
      .select(
        "token_amount, amount_ngn, payment_status, dngt_settlement_status, created_at",
      ),

    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true }),
  ]);

  const confirmedPayments =
    payments?.filter(
      (payment) => payment.status === "CONFIRMED",
    ) ?? [];

  const confirmedPurchases =
    purchases?.filter(
      (purchase) =>
        purchase.payment_status === "CONFIRMED",
    ) ?? [];

  const settledPurchases =
    purchases?.filter(
      (purchase) =>
        purchase.dngt_settlement_status === "CONFIRMED",
    ) ?? [];

  const totalRaisedUsdc = confirmedPayments.reduce(
    (sum, payment) =>
      sum + Number(payment.received_amount_usdc || 0),
    0,
  );

  const totalNgn = confirmedPurchases.reduce(
    (sum, purchase) =>
      sum + Number(purchase.amount_ngn || 0),
    0,
  );

  const totalDngt = confirmedPurchases.reduce(
    (sum, purchase) =>
      sum + Number(purchase.token_amount || 0),
    0,
  );

  const liquidityReserve = totalRaisedUsdc * 0.15;

  const settlementRate =
    confirmedPurchases.length > 0
      ? (settledPurchases.length /
          confirmedPurchases.length) *
        100
      : 0;

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      <div className="mb-8">
        <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
          MANAGEMENT
        </p>

        <h1 className="mt-2 text-2xl font-black text-[#003B73]">
          Analytics
        </h1>

        <p className="mt-2 text-sm text-[#003B73]/50">
          Live analytics from DNGT payment, purchase and settlement data.
        </p>
      </div>

      {/* PRIMARY METRICS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="USDC RAISED"
          value={`$${totalRaisedUsdc.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
        />

        <Metric
          label="NGN SALES"
          value={`₦${totalNgn.toLocaleString()}`}
        />

        <Metric
          label="DNGT SOLD"
          value={totalDngt.toLocaleString()}
        />

        <Metric
          label="USERS"
          value={(users ?? 0).toLocaleString()}
        />
      </div>

      {/* PERFORMANCE */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#003B73]/10 bg-white p-6">
          <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
            SALES PERFORMANCE
          </p>

          <div className="mt-6 space-y-5">
            <Stat
              label="Confirmed payments"
              value={confirmedPayments.length.toLocaleString()}
            />

            <Stat
              label="Confirmed purchases"
              value={confirmedPurchases.length.toLocaleString()}
            />

            <Stat
              label="Settled purchases"
              value={settledPurchases.length.toLocaleString()}
            />

            <Stat
              label="Settlement rate"
              value={`${settlementRate.toFixed(1)}%`}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-[#003B73]/10 bg-white p-6">
          <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
            LIQUIDITY
          </p>

          <div className="mt-6">
            <div className="text-3xl font-black text-[#003B73]">
              $
              {liquidityReserve.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>

            <p className="mt-2 text-sm text-[#003B73]/45">
              Calculated liquidity reserve from 15% of confirmed
              USDC proceeds.
            </p>

            <div className="mt-6 h-3 overflow-hidden rounded-full bg-[#003B73]/5">
              <div
                className="h-full rounded-full bg-[#F5E900]"
                style={{
                  width: "15%",
                }}
              />
            </div>

            <div className="mt-2 flex justify-between text-[8px] font-black tracking-[0.1em] text-[#003B73]/35">
              <span>LIQUIDITY RESERVE</span>
              <span>15%</span>
            </div>
          </div>
        </section>
      </div>

      {/* STATUS BREAKDOWN */}
      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
          OPERATIONAL STATUS
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <StatusCard
            label="PAYMENTS"
            value={confirmedPayments.length}
            total={payments?.length ?? 0}
          />

          <StatusCard
            label="PURCHASES"
            value={confirmedPurchases.length}
            total={purchases?.length ?? 0}
          />

          <StatusCard
            label="SETTLEMENTS"
            value={settledPurchases.length}
            total={confirmedPurchases.length}
          />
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

function Stat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-[#003B73]/5 pb-4 last:border-0">
      <span className="text-sm text-[#003B73]/55">
        {label}
      </span>

      <span className="text-sm font-black text-[#003B73]">
        {value}
      </span>
    </div>
  );
}

function StatusCard({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const percentage =
    total > 0 ? (value / total) * 100 : 0;

  return (
    <div className="rounded-xl bg-[#F4F6F7] p-5">
      <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </div>

      <div className="mt-2 text-2xl font-black text-[#003B73]">
        {value.toLocaleString()}
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#003B73]/5">
        <div
          className="h-full rounded-full bg-[#003B73]"
          style={{
            width: `${Math.min(percentage, 100)}%`,
          }}
        />
      </div>

      <div className="mt-2 text-[8px] font-bold text-[#003B73]/35">
        {percentage.toFixed(1)}% OF TOTAL
      </div>
    </div>
  );
}