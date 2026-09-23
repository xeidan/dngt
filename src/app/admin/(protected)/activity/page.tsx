import { createClient } from "@/lib/supabase/server";

export default async function AdminActivityPage() {
  const supabase = await createClient();

  const [
    { data: purchases },
    { data: payments },
  ] = await Promise.all([
    supabase
      .from("purchases")
      .select(
        "id, purchase_reference, wallet_address, token_amount, amount_ngn, payment_status, dngt_settlement_status, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(50),

    supabase
      .from("purchase_payments")
      .select(
        "id, wallet_address, received_amount_usdc, status, transaction_hash, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const activities = [
    ...(purchases ?? []).map((purchase) => ({
      id: `purchase-${purchase.id}`,
      type: "PURCHASE",
      title: "DNGT purchase",
      detail: purchase.purchase_reference,
      amount: `₦${Number(
        purchase.amount_ngn || 0,
      ).toLocaleString()}`,
      status: purchase.payment_status,
      wallet: purchase.wallet_address,
      createdAt: purchase.created_at,
    })),

    ...(payments ?? []).map((payment) => ({
      id: `payment-${payment.id}`,
      type: "PAYMENT",
      title: "USDC payment",
      detail: payment.transaction_hash
        ? `${payment.transaction_hash.slice(
            0,
            8,
          )}...${payment.transaction_hash.slice(-6)}`
        : "Payment verification",
      amount:
        payment.received_amount_usdc != null
          ? `$${Number(
              payment.received_amount_usdc,
            ).toFixed(6)}`
          : "—",
      status: payment.status,
      wallet: payment.wallet_address,
      createdAt: payment.created_at,
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime(),
    )
    .slice(0, 100);

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      <div className="mb-8">
        <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
          CONTROL
        </p>

        <h1 className="mt-2 text-2xl font-black text-[#003B73]">
          Activity
        </h1>

        <p className="mt-2 text-sm text-[#003B73]/50">
          Recent purchase and payment activity across DNGT.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#003B73]/10 bg-white">
        <div className="divide-y divide-[#003B73]/5">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex flex-col gap-4 p-5 md:flex-row md:items-center"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#003B73]/5 text-[8px] font-black text-[#003B73]">
                {activity.type === "PURCHASE"
                  ? "BUY"
                  : "PAY"}
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-xs font-black text-[#003B73]">
                  {activity.title}
                </div>

                <div className="mt-1 font-mono text-[9px] text-[#003B73]/40">
                  {activity.detail}
                </div>

                {activity.wallet && (
                  <div className="mt-1 font-mono text-[9px] text-[#003B73]/30">
                    {activity.wallet.slice(0, 6)}...
                    {activity.wallet.slice(-4)}
                  </div>
                )}
              </div>

              <div className="text-left md:text-right">
                <div className="text-xs font-black text-[#003B73]">
                  {activity.amount}
                </div>

                <div className="mt-1">
                  <StatusBadge value={activity.status} />
                </div>
              </div>

              <div className="whitespace-nowrap text-[9px] text-[#003B73]/35">
                {new Date(
                  activity.createdAt,
                ).toLocaleString()}
              </div>
            </div>
          ))}

          {!activities.length && (
            <div className="px-5 py-16 text-center text-sm text-[#003B73]/40">
              No activity yet.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function StatusBadge({
  value,
}: {
  value: string | null;
}) {
  const status = value || "UNKNOWN";
  const normalized = status.toUpperCase();

  const styles =
    normalized === "CONFIRMED" ||
    normalized === "COMPLETED"
      ? "bg-green-50 text-green-700"
      : normalized === "FAILED" ||
          normalized === "CANCELLED"
        ? "bg-red-50 text-red-700"
        : "bg-yellow-50 text-yellow-700";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[8px] font-black tracking-[0.08em] ${styles}`}
    >
      {normalized}
    </span>
  );
}