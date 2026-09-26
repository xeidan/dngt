import { createClient } from "@/lib/supabase/server";

export default async function AdminSettlementsPage() {
  const supabase = await createClient();

  const { data: purchases, error } = await supabase
    .from("purchases")
    .select(
      `
        id,
        purchase_reference,
        wallet_address,
        token_amount,
        amount_ngn,
        payment_status,
        dngt_settlement_status,
        dngt_settlement_tx_hash,
        dngt_settlement_attempts,
        dngt_settled_at,
        created_at
      `,
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return (
      <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="font-bold text-red-800">
            Failed to load settlements
          </h1>

          <p className="mt-2 text-sm text-red-600">
            {error.message}
          </p>
        </div>
      </main>
    );
  }

  const total = purchases?.length ?? 0;

  const confirmed =
    purchases?.filter(
      (purchase) =>
        purchase.dngt_settlement_status === "CONFIRMED",
    ).length ?? 0;

  const pending =
    purchases?.filter(
      (purchase) =>
        purchase.dngt_settlement_status === "PENDING",
    ).length ?? 0;

  const failed =
    purchases?.filter(
      (purchase) =>
        purchase.dngt_settlement_status === "FAILED",
    ).length ?? 0;

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      <div className="mb-8">
        <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
          SALES
        </p>

        <h1 className="mt-2 text-2xl font-black text-[#003B73]">
          Settlements
        </h1>

        <p className="mt-2 text-sm text-[#003B73]/50">
          Monitor DNGT token releases and on-chain settlement status.
        </p>
      </div>

      {/* METRICS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="TOTAL" value={total} />
        <Metric label="CONFIRMED" value={confirmed} />
        <Metric label="PENDING" value={pending} />
        <Metric label="FAILED" value={failed} />
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-[#003B73]/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] text-left">
            <thead className="border-b border-[#003B73]/10 bg-[#F8F9FA]">
              <tr>
                {[
                  "Purchase",
                  "Wallet",
                  "DNGT",
                  "Status",
                  "Attempts",
                  "Settlement TX",
                  "Settled",
                  "Created",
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
              {purchases?.map((purchase) => (
                <tr
                  key={purchase.id}
                  className="border-b border-[#003B73]/5 last:border-0"
                >
                  {/* PURCHASE */}
                  <td className="px-5 py-5">
                    <div className="text-xs font-black text-[#003B73]">
                      {purchase.purchase_reference}
                    </div>

                    <div className="mt-1 text-[9px] text-[#003B73]/40">
                      ₦
                      {Number(
                        purchase.amount_ngn,
                      ).toLocaleString()}
                    </div>
                  </td>

                  {/* WALLET */}
                  <td className="px-5 py-5">
                    <span className="font-mono text-[10px] text-[#003B73]/60">
                      {purchase.wallet_address
                        ? `${purchase.wallet_address.slice(
                            0,
                            6,
                          )}...${purchase.wallet_address.slice(-4)}`
                        : "—"}
                    </span>
                  </td>

                  {/* DNGT */}
                  <td className="px-5 py-5">
                    <span className="text-xs font-black text-[#003B73]">
                      {Number(
                        purchase.token_amount,
                      ).toLocaleString()}
                    </span>
                  </td>

                  {/* STATUS */}
                  <td className="px-5 py-5">
                    <StatusBadge
                      value={
                        purchase.dngt_settlement_status
                      }
                    />
                  </td>

                  {/* ATTEMPTS */}
                  <td className="px-5 py-5">
                    <span className="text-xs font-bold text-[#003B73]">
                      {purchase.dngt_settlement_attempts ?? 0}
                    </span>
                  </td>

                  {/* TX */}
                  <td className="px-5 py-5">
                    {purchase.dngt_settlement_tx_hash ? (
                      <a
                        href={`${process.env.NEXT_PUBLIC_DNGT_CHAIN === "base-mainnet" ? "https://basescan.org/tx" : "https://sepolia.basescan.org/tx"}/${purchase.dngt_settlement_tx_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[9px] text-[#003B73] underline"
                      >
                        {purchase.dngt_settlement_tx_hash.slice(
                          0,
                          8,
                        )}
                        ...
                        {purchase.dngt_settlement_tx_hash.slice(
                          -6,
                        )}
                      </a>
                    ) : (
                      <span className="text-[10px] text-[#003B73]/35">
                        Not settled
                      </span>
                    )}
                  </td>

                  {/* SETTLED */}
                  <td className="px-5 py-5 text-[10px] text-[#003B73]/50">
                    {purchase.dngt_settled_at
                      ? new Date(
                          purchase.dngt_settled_at,
                        ).toLocaleString()
                      : "—"}
                  </td>

                  {/* CREATED */}
                  <td className="whitespace-nowrap px-5 py-5 text-[10px] text-[#003B73]/50">
                    {new Date(
                      purchase.created_at,
                    ).toLocaleString()}
                  </td>
                </tr>
              ))}

              {!purchases?.length && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-16 text-center text-sm text-[#003B73]/40"
                  >
                    No settlements found.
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