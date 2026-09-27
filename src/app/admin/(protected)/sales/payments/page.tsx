import { createClient } from "@/lib/supabase/server";

export default async function AdminPaymentsPage() {
  const supabase = await createClient();

  const { data: payments, error } = await supabase
    .from("purchase_payments")
    .select(
      `
        id,
        quote_id,
        purchase_id,
        wallet_address,
        network,
        token_symbol,
        expected_amount_usdc,
        received_amount_usdc,
        recipient_address,
        transaction_hash,
        block_number,
        confirmations,
        status,
        failure_reason,
        verified_at,
        created_at
      `,
    )
    .eq("sale_environment", "LIVE")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return (
      <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="font-bold text-red-800">
            Failed to load payments
          </h1>
          <p className="mt-2 text-sm text-red-600">
            {error.message}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      <div className="mb-8">
        <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
          SALES
        </p>

        <h1 className="mt-2 text-2xl font-black text-[#003B73]">
          Payments
        </h1>

        <p className="mt-2 text-sm text-[#003B73]/50">
          Monitor LIVE USDC payments, verification and transaction status.
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Metric
          label="LIVE TOTAL"
          value={payments?.length ?? 0}
        />

        <Metric
          label="LIVE CONFIRMED"
          value={
            payments?.filter(
              (payment) =>
                payment.status === "CONFIRMED",
            ).length ?? 0
          }
        />

        <Metric
          label="LIVE PENDING / FAILED"
          value={
            payments?.filter(
              (payment) =>
                payment.status !== "CONFIRMED",
            ).length ?? 0
          }
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#003B73]/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] text-left">
            <thead className="border-b border-[#003B73]/10 bg-[#F8F9FA]">
              <tr>
                {[
                  "Payment",
                  "Wallet",
                  "Expected",
                  "Received",
                  "Network",
                  "Status",
                  "Transaction",
                  "Verified",
                  "Date",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 text-[8px] font-black tracking-[0.15em] text-[#003B73]/40"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {payments?.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-b border-[#003B73]/5 last:border-0"
                >
                  <td className="px-5 py-5">
                    <div className="font-mono text-[9px] text-[#003B73]/60">
                      {payment.id.slice(0, 8)}...
                    </div>
                    <div className="mt-1 text-[9px] text-[#003B73]/35">
                      {payment.token_symbol}
                    </div>
                  </td>

                  <td className="px-5 py-5 font-mono text-[10px] text-[#003B73]/60">
                    {payment.wallet_address
                      ? `${payment.wallet_address.slice(
                          0,
                          6,
                        )}...${payment.wallet_address.slice(-4)}`
                      : "—"}
                  </td>

                  <td className="px-5 py-5 text-xs font-bold text-[#003B73]">
                    $
                    {Number(
                      payment.expected_amount_usdc,
                    ).toFixed(6)}
                  </td>

                  <td className="px-5 py-5 text-xs font-bold text-[#003B73]">
                    {payment.received_amount_usdc != null
                      ? `$${Number(
                          payment.received_amount_usdc,
                        ).toFixed(6)}`
                      : "—"}
                  </td>

                  <td className="px-5 py-5">
                    <span className="rounded-full bg-[#003B73]/5 px-2.5 py-1 text-[8px] font-black text-[#003B73]">
                      {payment.network || "—"}
                    </span>
                  </td>

                  <td className="px-5 py-5">
                    <StatusBadge value={payment.status} />
                  </td>

                  <td className="px-5 py-5">
                    {payment.transaction_hash ? (
                      <a
                        href={`${
                          process.env.NEXT_PUBLIC_DNGT_CHAIN ===
                          "base-mainnet"
                            ? "https://basescan.org/tx"
                            : "https://sepolia.basescan.org/tx"
                        }/${payment.transaction_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[9px] text-[#003B73] underline"
                      >
                        {payment.transaction_hash.slice(0, 8)}
                        ...
                        {payment.transaction_hash.slice(-6)}
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>

                  <td className="px-5 py-5 text-[10px] text-[#003B73]/50">
                    {payment.verified_at
                      ? new Date(
                          payment.verified_at,
                        ).toLocaleString()
                      : "—"}
                  </td>

                  <td className="whitespace-nowrap px-5 py-5 text-[10px] text-[#003B73]/50">
                    {new Date(
                      payment.created_at,
                    ).toLocaleString()}
                  </td>
                </tr>
              ))}

              {!payments?.length && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-16 text-center text-sm text-[#003B73]/40"
                  >
                    No LIVE payments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-5">
      <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </div>

      <div className="mt-2 text-2xl font-black text-[#003B73]">
        {value.toLocaleString()}
      </div>
    </div>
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
    normalized === "CONFIRMED"
      ? "bg-green-50 text-green-700"
      : normalized === "FAILED"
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