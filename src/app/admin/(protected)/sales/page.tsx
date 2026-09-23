import { createClient } from "@/lib/supabase/server";

const TOTAL_SALE_ALLOCATION = 2_050_000_000;
const TOKEN_PRICE_NGN = 5.25;
const LIQUIDITY_RATE = 0.15;

export default async function TokenSalePage() {
  const supabase = await createClient();

  const [
    { data: payments },
    { data: purchases },
    { count: buyerCount },
  ] = await Promise.all([
    supabase
      .from("purchase_payments")
      .select(
        "id, received_amount_usdc, expected_amount_usdc, status, created_at",
      )
      .order("created_at", { ascending: false }),

    supabase
      .from("purchases")
      .select(
        `
          id,
          purchase_reference,
          wallet_address,
          amount_ngn,
          token_amount,
          payment_status,
          token_status,
          dngt_settlement_status,
          created_at
        `,
      )
      .order("created_at", { ascending: false }),

    supabase
      .from("purchases")
      .select("wallet_address", {
        count: "exact",
        head: true,
      }),
  ]);

  const allPayments = payments ?? [];
  const allPurchases = purchases ?? [];

  const confirmedPayments = allPayments.filter(
    (payment) => payment.status === "CONFIRMED",
  );

  const pendingPayments = allPayments.filter(
    (payment) => payment.status === "PENDING",
  );

  const failedPayments = allPayments.filter(
    (payment) => payment.status === "FAILED",
  );

  const confirmedPurchases = allPurchases.filter(
    (purchase) =>
      purchase.payment_status === "CONFIRMED",
  );

  const settledPurchases = allPurchases.filter(
    (purchase) =>
      purchase.dngt_settlement_status === "CONFIRMED",
  );

  const pendingSettlements = allPurchases.filter(
    (purchase) =>
      purchase.payment_status === "CONFIRMED" &&
      purchase.dngt_settlement_status !== "CONFIRMED",
  );

  const dngtSold = confirmedPurchases.reduce(
    (sum, purchase) =>
      sum + Number(purchase.token_amount ?? 0),
    0,
  );

  const totalNgn = confirmedPurchases.reduce(
    (sum, purchase) =>
      sum + Number(purchase.amount_ngn ?? 0),
    0,
  );

  const totalRaisedUsdc = confirmedPayments.reduce(
    (sum, payment) =>
      sum + Number(payment.received_amount_usdc ?? 0),
    0,
  );

  const liquidityReserve =
    totalRaisedUsdc * LIQUIDITY_RATE;

  const saleProgress =
    (dngtSold / TOTAL_SALE_ALLOCATION) * 100;

  const settlementRate =
    confirmedPurchases.length > 0
      ? (settledPurchases.length /
          confirmedPurchases.length) *
        100
      : 0;

  const averagePurchase =
    confirmedPurchases.length > 0
      ? totalNgn / confirmedPurchases.length
      : 0;

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      {/* HEADER */}

      <div className="mb-8">
        <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
          SALES
        </p>

        <h1 className="mt-2 text-2xl font-black text-[#003B73]">
          DNGT Token Sale
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#003B73]/50">
          Monitor the DNGT primary token sale, payments,
          allocations and settlement activity.
        </p>
      </div>

      {/* PRIMARY KPIs */}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="TOTAL RAISED"
          value={`$${formatUsdc(
            totalRaisedUsdc,
          )}`}
          description="Confirmed USDC payments"
        />

        <Metric
          label="DNGT SOLD"
          value={formatNumber(dngtSold)}
          description="Confirmed token purchases"
        />

        <Metric
          label="BUYERS"
          value={(buyerCount ?? 0).toLocaleString()}
          description="Purchase records"
        />

        <Metric
          label="SALE PROGRESS"
          value={`${Math.min(
            saleProgress,
            100,
          ).toFixed(2)}%`}
          description="Against 2.05B DNGT allocation"
        />
      </div>

      {/* SALE PROGRESS */}

      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
              PRIMARY SALE
            </p>

            <h2 className="mt-2 text-lg font-black text-[#003B73]">
              Sale Allocation
            </h2>
          </div>

          <div className="text-right">
            <p className="text-xl font-black text-[#003B73]">
              {formatNumber(dngtSold)}
            </p>

            <p className="text-[9px] text-[#003B73]/40">
              of {formatNumber(TOTAL_SALE_ALLOCATION)} DNGT
            </p>
          </div>
        </div>

        <div className="mt-6 h-4 overflow-hidden rounded-full bg-[#003B73]/10">
          <div
            className="h-full rounded-full bg-[#F5E900]"
            style={{
              width: `${Math.min(
                saleProgress,
                100,
              )}%`,
            }}
          />
        </div>

        <div className="mt-3 flex justify-between text-[9px] font-bold text-[#003B73]/40">
          <span>
            {saleProgress.toFixed(2)}% SOLD
          </span>

          <span>
            {formatNumber(
              Math.max(
                TOTAL_SALE_ALLOCATION - dngtSold,
                0,
              ),
            )}{" "}
            DNGT REMAINING
          </span>
        </div>
      </section>

      {/* FINANCIAL OVERVIEW */}

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InfoCard
          label="TOKEN PRICE"
          value={`₦${TOKEN_PRICE_NGN.toFixed(2)}`}
          detail="Per DNGT"
        />

        <InfoCard
          label="NGN SALES VALUE"
          value={`₦${formatNaira(totalNgn)}`}
          detail="Confirmed purchases"
        />

        <InfoCard
          label="LIQUIDITY RESERVE"
          value={`$${formatUsdc(
            liquidityReserve,
          )}`}
          detail="15% of confirmed USDC"
        />

        <InfoCard
          label="AVERAGE PURCHASE"
          value={`₦${formatNaira(
            averagePurchase,
          )}`}
          detail="Per confirmed purchase"
        />
      </div>

      {/* OPERATIONS */}

      <section className="mt-6">
        <div className="mb-4">
          <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
            OPERATIONS
          </p>

          <h2 className="mt-2 text-lg font-black text-[#003B73]">
            Sale Operations
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <OperationCard
            label="CONFIRMED PAYMENTS"
            value={confirmedPayments.length}
            status="CONFIRMED"
          />

          <OperationCard
            label="PENDING PAYMENTS"
            value={pendingPayments.length}
            status="PENDING"
          />

          <OperationCard
            label="FAILED PAYMENTS"
            value={failedPayments.length}
            status="FAILED"
          />

          <OperationCard
            label="PENDING SETTLEMENTS"
            value={pendingSettlements.length}
            status="PENDING"
          />
        </div>
      </section>

      {/* SETTLEMENT */}

      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
              TOKEN DELIVERY
            </p>

            <h2 className="mt-2 text-lg font-black text-[#003B73]">
              Settlement Status
            </h2>
          </div>

          <div className="text-right">
            <p className="text-2xl font-black text-[#003B73]">
              {settlementRate.toFixed(1)}%
            </p>

            <p className="text-[9px] text-[#003B73]/40">
              {settledPurchases.length} of{" "}
              {confirmedPurchases.length} purchases settled
            </p>
          </div>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#003B73]/10">
          <div
            className="h-full rounded-full bg-green-500"
            style={{
              width: `${Math.min(
                settlementRate,
                100,
              )}%`,
            }}
          />
        </div>
      </section>

      {/* RECENT SALES */}

      <section className="mt-6 overflow-hidden rounded-2xl border border-[#003B73]/10 bg-white">
        <div className="flex items-center justify-between border-b border-[#003B73]/10 px-6 py-5">
          <div>
            <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
              RECENT SALES
            </p>

            <h2 className="mt-1 text-sm font-black text-[#003B73]">
              Latest Token Purchases
            </h2>
          </div>

          <a
            href="/admin/sales/purchases"
            className="text-[8px] font-black tracking-[0.1em] text-[#003B73] hover:text-[#0057A8]"
          >
            VIEW ALL
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-[#003B73]/10 text-left">
                <Th>PURCHASE</Th>
                <Th>WALLET</Th>
                <Th>AMOUNT</Th>
                <Th>DNGT</Th>
                <Th>PAYMENT</Th>
                <Th>SETTLEMENT</Th>
                <Th>DATE</Th>
              </tr>
            </thead>

            <tbody>
              {allPurchases
                .slice(0, 10)
                .map((purchase) => (
                  <tr
                    key={purchase.id}
                    className="border-b border-[#003B73]/5 last:border-0"
                  >
                    <Td>
                      <span className="font-black text-[#003B73]">
                        {purchase.purchase_reference}
                      </span>
                    </Td>

                    <Td>
                      <span className="font-mono text-[8px]">
                        {shorten(
                          purchase.wallet_address,
                        )}
                      </span>
                    </Td>

                    <Td>
                      ₦
                      {formatNaira(
                        Number(
                          purchase.amount_ngn ?? 0,
                        ),
                      )}
                    </Td>

                    <Td>
                      {formatNumber(
                        Number(
                          purchase.token_amount ?? 0,
                        ),
                      )}
                    </Td>

                    <Td>
                      <StatusBadge
                        value={
                          purchase.payment_status
                        }
                      />
                    </Td>

                    <Td>
                      <StatusBadge
                        value={
                          purchase.dngt_settlement_status
                        }
                      />
                    </Td>

                    <Td>
                      {new Date(
                        purchase.created_at,
                      ).toLocaleDateString()}
                    </Td>
                  </tr>
                ))}

              {!allPurchases.length && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-16 text-center text-sm text-[#003B73]/40"
                  >
                    No token sales yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-5">
      <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </p>

      <p className="mt-3 text-2xl font-black text-[#003B73]">
        {value}
      </p>

      <p className="mt-2 text-[9px] text-[#003B73]/35">
        {description}
      </p>
    </div>
  );
}

function InfoCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-5">
      <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </p>

      <p className="mt-3 text-xl font-black text-[#003B73]">
        {value}
      </p>

      <p className="mt-2 text-[9px] text-[#003B73]/35">
        {detail}
      </p>
    </div>
  );
}

function OperationCard({
  label,
  value,
  status,
}: {
  label: string;
  value: number;
  status: string;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-[8px] font-black tracking-[0.12em] text-[#003B73]/40">
          {label}
        </p>

        <StatusBadge value={status} />
      </div>

      <p className="mt-4 text-2xl font-black text-[#003B73]">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

function StatusBadge({
  value,
}: {
  value: string | null;
}) {
  const status = (
    value ?? "UNKNOWN"
  ).toUpperCase();

  const styles: Record<string, string> = {
    CONFIRMED: "bg-green-50 text-green-700",
    COMPLETED: "bg-green-50 text-green-700",
    PENDING: "bg-yellow-50 text-yellow-700",
    RUNNING: "bg-blue-50 text-blue-700",
    FAILED: "bg-red-50 text-red-700",
    CANCELLED: "bg-gray-100 text-gray-600",
    LOCKED: "bg-blue-50 text-blue-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[8px] font-black tracking-[0.06em] ${
        styles[status] ??
        "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

function Th({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <th className="px-6 py-4 text-[8px] font-black tracking-[0.12em] text-[#003B73]/40">
      {children}
    </th>
  );
}

function Td({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <td className="px-6 py-4 text-[9px] text-[#003B73]/60">
      {children}
    </td>
  );
}

function formatNumber(value: number) {
  return value.toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });
}

function formatNaira(value: number) {
  return value.toLocaleString("en-NG", {
    maximumFractionDigits: 2,
  });
}

function formatUsdc(value: number) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });
}

function shorten(
  value: string | null,
) {
  if (!value) return "—";

  if (value.length <= 14) return value;

  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}