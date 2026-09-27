import { createClient } from "@/lib/supabase/server";
import {
  ArrowUpRight,
  Coins,
  DollarSign,
  Users,
  Wallet,
} from "lucide-react";

const SALE_ALLOCATION = 2_050_000_000;
const LIQUIDITY_RATE = 0.5;

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [
    paymentsResult,
    purchasesResult,
    pendingPaymentsResult,
    failedPaymentsResult,
    pendingSettlementsResult,
    failedSettlementsResult,
    recentPurchasesResult,
  ] = await Promise.all([
    supabase
      .from("purchase_payments")
      .select("received_amount_usdc, user_id, wallet_address")
      .eq("status", "CONFIRMED")
      .eq("sale_environment", "LIVE"),

    supabase
      .from("purchases")
      .select(
        "id, purchase_reference, user_id, wallet_address, amount_ngn, token_amount, payment_status, dngt_settlement_status, created_at",
      )
      .eq("payment_status", "CONFIRMED")
      .eq("sale_environment", "LIVE"),

    supabase
      .from("purchase_payments")
      .select("id", { count: "exact", head: true })
      .eq("status", "PENDING")
      .eq("sale_environment", "LIVE"),

    supabase
      .from("purchase_payments")
      .select("id", { count: "exact", head: true })
      .eq("status", "FAILED")
      .eq("sale_environment", "LIVE"),

    supabase
      .from("purchases")
      .select("id", { count: "exact", head: true })
      .eq("sale_environment", "LIVE")
      .in("dngt_settlement_status", ["PENDING", "SUBMITTING"]),

    supabase
      .from("purchases")
      .select("id", { count: "exact", head: true })
      .eq("sale_environment", "LIVE")
      .eq("dngt_settlement_status", "FAILED"),

    supabase
      .from("purchases")
      .select(
        "id, purchase_reference, wallet_address, amount_ngn, token_amount, payment_status, dngt_settlement_status, created_at",
      )
      .eq("sale_environment", "LIVE")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const payments = paymentsResult.data ?? [];
  const purchases = purchasesResult.data ?? [];
  const recentPurchases = recentPurchasesResult.data ?? [];

  const totalRaisedUsdc = payments.reduce(
    (sum, payment) =>
      sum + Number(payment.received_amount_usdc ?? 0),
    0,
  );

  const dngtSold = purchases.reduce(
    (sum, purchase) =>
      sum + Number(purchase.token_amount ?? 0),
    0,
  );

  const buyers = new Set(
    purchases
      .map((purchase) =>
        purchase.user_id ??
        purchase.wallet_address?.toLowerCase(),
      )
      .filter(Boolean),
  ).size;

  const liquidityReserve = totalRaisedUsdc * LIQUIDITY_RATE;

  const saleProgress = Math.min(
    (dngtSold / SALE_ALLOCATION) * 100,
    100,
  );

  return (
    <div className="min-h-screen bg-[#F4F6F7]">
      <div className="p-5 md:p-8 lg:p-10">
        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-3 text-[9px] text-[#0057A8] tracking-[0.2em]">
              <span className="h-[2px] w-7 bg-[#F5E900]" />
              DNGT CONTROL CENTRE
            </div>

            <h1 className="text-4xl text-[#0057A8] tracking-[-0.05em] md:text-5xl">
              OVERVIEW.
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#003B73]/50">
              Monitor sales, payments, token settlements and liquidity.
            </p>
          </div>

          <div className="flex items-center gap-2 border border-[#003B73]/10 bg-white px-4 py-3">
            <span className="h-2 w-2 rounded-full bg-[#24A148]" />
            <span className="text-[9px] text-[#0057A8] tracking-[0.15em]">
              SYSTEM OPERATIONAL
            </span>
          </div>
        </div>

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="TOTAL RAISED"
            value={`$${totalRaisedUsdc.toLocaleString(undefined, {
              maximumFractionDigits: 2,
            })}`}
            detail="Confirmed LIVE USDC received"
            icon={DollarSign}
          />

          <StatCard
            label="DNGT SOLD"
            value={formatNumber(dngtSold)}
            detail="Of 2.05B sale allocation"
            icon={Coins}
          />

          <StatCard
            label="BUYERS"
            value={buyers.toLocaleString()}
            detail="Confirmed LIVE purchasers"
            icon={Users}
          />

          <StatCard
            label="LIQUIDITY RESERVE"
            value={`$${liquidityReserve.toLocaleString(undefined, {
              maximumFractionDigits: 2,
            })}`}
            detail="50% of confirmed LIVE sales"
            icon={Wallet}
          />
        </div>

        {/* SALE + LIQUIDITY */}
        <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
          {/* SALE */}
          <section className="border border-[#003B73]/10 bg-white p-6 md:p-8">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[8px] text-[#003B73]/40 tracking-[0.18em]">
                  PRIMARY SALE
                </div>

                <h2 className="mt-2 text-xl text-[#0057A8]">
                  SALE PROGRESS
                </h2>
              </div>

              <Coins size={18} className="text-[#0057A8]" />
            </div>

            <div className="mt-8 flex items-end justify-between">
              <div>
                <div className="text-3xl text-[#0057A8]">
                  {formatNumber(dngtSold)}
                </div>

                <div className="mt-1 text-[9px] text-[#003B73]/35 tracking-[0.12em]">
                  DNGT SOLD
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm text-[#0057A8]">
                  2.05B
                </div>

                <div className="mt-1 text-[9px] text-[#003B73]/35 tracking-[0.12em]">
                  SALE ALLOCATION
                </div>
              </div>
            </div>

            <div className="mt-5 h-4 bg-[#003B73]/8">
              <div
                className="h-full bg-[#0057A8]"
                style={{
                  width: `${saleProgress}%`,
                }}
              />
            </div>

            <div className="mt-3 flex justify-between text-[9px] text-[#003B73]/35 tracking-[0.1em]">
              <span>{saleProgress.toFixed(2)}% SOLD</span>
              <span>₦5.25 / DNGT</span>
            </div>
          </section>

          {/* LIQUIDITY */}
          <section className="border border-[#003B73]/10 bg-[#003B73] p-6 text-white md:p-8">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[8px] text-white/40 tracking-[0.18em]">
                  LIQUIDITY
                </div>

                <h2 className="mt-2 text-xl text-white">
                  LIQUIDITY RESERVE
                </h2>
              </div>

              <Wallet size={18} />
            </div>

            <div className="mt-8">
              <div className="text-4xl text-white">
                ${liquidityReserve.toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })}
              </div>

              <div className="mt-2 text-[9px] text-white/40 tracking-[0.12em]">
                50% OF CONFIRMED LIVE SALES
              </div>

              <div className="mt-8 space-y-4">
                <LiquidityRow
                  label="SALES RECEIVED"
                  value={`$${totalRaisedUsdc.toFixed(2)}`}
                />

                <LiquidityRow
                  label="LIQUIDITY ALLOCATION"
                  value={`$${liquidityReserve.toFixed(2)}`}
                />
              </div>
            </div>
          </section>
        </div>

        {/* RECENT PURCHASES */}
        <section className="mt-5 border border-[#003B73]/10 bg-white">
          <div className="border-b border-[#003B73]/10 p-5 md:p-6">
            <div className="text-[8px] text-[#003B73]/40 tracking-[0.18em]">
              SALES
            </div>

            <h2 className="mt-1 text-lg text-[#0057A8]">
              RECENT PURCHASES
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px]">
              <thead>
                <tr className="border-b border-[#003B73]/10 text-left">
                  <th className="px-6 py-4 text-[8px] text-[#003B73]/35 tracking-[0.12em]">
                    PURCHASE
                  </th>

                  <th className="px-6 py-4 text-[8px] text-[#003B73]/35 tracking-[0.12em]">
                    AMOUNT
                  </th>

                  <th className="px-6 py-4 text-[8px] text-[#003B73]/35 tracking-[0.12em]">
                    DNGT
                  </th>

                  <th className="px-6 py-4 text-[8px] text-[#003B73]/35 tracking-[0.12em]">
                    PAYMENT
                  </th>

                  <th className="px-6 py-4 text-[8px] text-[#003B73]/35 tracking-[0.12em]">
                    SETTLEMENT
                  </th>
                </tr>
              </thead>

              <tbody>
                {recentPurchases.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-[9px] text-[#003B73]/25 tracking-[0.12em]"
                    >
                      NO LIVE PURCHASES YET
                    </td>
                  </tr>
                ) : (
                  recentPurchases.map((purchase) => (
                    <tr
                      key={purchase.id}
                      className="border-b border-[#003B73]/7 last:border-0"
                    >
                      <td className="px-6 py-4">
                        <div className="text-[10px] text-[#0057A8]">
                          {purchase.purchase_reference}
                        </div>

                        <div className="mt-1 text-[8px] text-[#003B73]/35">
                          {shortWallet(purchase.wallet_address)}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-[10px] font-bold">
                        ₦{Number(
                          purchase.amount_ngn,
                        ).toLocaleString()}
                      </td>

                      <td className="px-6 py-4 text-[10px] text-[#0057A8]">
                        {formatNumber(
                          Number(purchase.token_amount),
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <Status status={purchase.payment_status} />
                      </td>

                      <td className="px-6 py-4">
                        <Status
                          status={
                            purchase.dngt_settlement_status
                          }
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* STATUS */}
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <StatusSection
            title="PAYMENT STATUS"
            label="LIVE PAYMENTS"
            items={[
              {
                label: "CONFIRMED",
                value: payments.length,
              },
              {
                label: "PENDING",
                value: pendingPaymentsResult.count ?? 0,
              },
              {
                label: "FAILED",
                value: failedPaymentsResult.count ?? 0,
              },
            ]}
          />

          <StatusSection
            title="SETTLEMENT QUEUE"
            label="LIVE BLOCKCHAIN"
            items={[
              {
                label: "PENDING",
                value: pendingSettlementsResult.count ?? 0,
              },
              {
                label: "FAILED",
                value: failedSettlementsResult.count ?? 0,
              },
              {
                label: "CONFIRMED",
                value: purchases.filter(
                  (p) =>
                    p.dngt_settlement_status ===
                    "CONFIRMED",
                ).length,
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof DollarSign;
}) {
  return (
    <div className="border border-[#003B73]/10 bg-white p-5 md:p-6">
      <div className="flex items-start justify-between">
        <div className="text-[8px] text-[#0057A8] tracking-[0.14em] text-[#003B73]/40">
          {label}
        </div>

        <Icon size={16} className="text-[#0057A8]" />
      </div>

      <div className="mt-5 text-3xl text-[#0057A8] tracking-[-0.05em]">
        {value}
      </div>

      <div className="mt-2 text-[9px] text-[#003B73]/35">
        {detail}
      </div>
    </div>
  );
}

function LiquidityRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-white/10 pb-3">
      <span className="text-[8px] text-white/40 tracking-[0.14em]">
        {label}
      </span>

      <span className="text-sm text-white">{value}</span>
    </div>
  );
}

function StatusSection({
  title,
  label,
  items,
}: {
  title: string;
  label: string;
  items: {
    label: string;
    value: number;
  }[];
}) {
  return (
    <section className="border border-[#003B73]/10 bg-white">
      <div className="border-b border-[#003B73]/10 p-5 md:p-6">
        <div className="text-[8px] text-[#003B73]/40 tracking-[0.18em]">
          {label}
        </div>

        <h2 className="mt-1 text-lg text-[#0057A8]">
          {title}
        </h2>
      </div>

      <div className="grid grid-cols-3 divide-x divide-[#003B73]/10">
        {items.map((item) => (
          <div key={item.label} className="p-5 md:p-6">
            <div className="text-2xl text-[#0057A8]">
              {item.value}
            </div>

            <div className="mt-2 text-[8px] text-[#003B73]/35 tracking-[0.12em]">
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Status({ status }: { status: string }) {
  const normalized = status.toUpperCase();

  const positive =
    normalized === "CONFIRMED";

  const negative =
    normalized === "FAILED";

  return (
    <span
      className={`inline-flex px-2 py-1 text-[8px] tracking-[0.08em] ${
        positive
          ? "bg-green-50 text-green-700"
          : negative
            ? "bg-red-50 text-red-600"
            : "bg-yellow-50 text-yellow-700"
      }`}
    >
      {normalized}
    </span>
  );
}

function formatNumber(value: number) {
  return value.toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });
}

function shortWallet(wallet: string | null) {
  if (!wallet) return "—";

  return `${wallet.slice(0, 6)}...${wallet.slice(-4)}`;
}
