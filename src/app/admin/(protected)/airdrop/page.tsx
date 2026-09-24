"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, RefreshCw, ShieldCheck, Users, Wallet, Coins } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const AIRDROP_CAMPAIGN_ID = "0f6a5902-b1a0-4ef5-86e9-b82faf3a461e";
const AIRDROP_ALLOCATION = 410_000_000;

type Campaign = {
  id: string;
  name: string;
  description: string | null;
  allocation_pool: number | string;
  minimum_chairs: number | string;
  starts_at: string;
  ends_at: string;
  status: string;
  finalized_at: string | null;
};

type AllocationRow = {
  id: string;
  user_id: string;
  username: string | null;
  wallet_address: string | null;
  chairs_snapshot: number | string | null;
  token_amount: number | string;
  allocation_percentage: number | string | null;
  eligibility_status: string;
  claim_status: string;
  merkle_index: number | null;
  claim_transaction_hash: string | null;
  claimed_at: string | null;
};

type Overview = {
  campaign: Campaign;
  eligibility: {
    processed: number;
    eligible: number;
    ineligible: number;
  };
  allocation: {
    users: number;
    total_allocated: number | string;
    unclaimed: number;
    claimable: number;
    claimed: number;
  };
  allocations: AllocationRow[];
};

export default function AdminAirdropPage() {
  const supabase = useMemo(() => createClient(), []);

  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data: result, error: rpcError } = await supabase.rpc(
      "get_admin_airdrop_overview",
      { p_campaign_id: AIRDROP_CAMPAIGN_ID },
    );

    if (rpcError) {
      setError(rpcError.message);
      setData(null);
    } else {
      setData(result as Overview);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  const runAction = async (
    rpc: string,
    successMessage: string,
  ) => {
    setBusy(rpc);
    setError("");
    setMessage("");

    const { error: rpcError } = await supabase.rpc(rpc, {
      p_campaign_id: AIRDROP_CAMPAIGN_ID,
    });

    if (rpcError) {
      setError(rpcError.message);
    } else {
      setMessage(successMessage);
      await load();
    }

    setBusy(null);
  };

  const campaign = data?.campaign;
  const allocation = data?.allocation;
  const eligibility = data?.eligibility;

  const totalAllocated = Number(allocation?.total_allocated ?? 0);
  const pool = Number(campaign?.allocation_pool ?? AIRDROP_ALLOCATION);
  const remaining = Math.max(pool - totalAllocated, 0);
  const allocationProgress =
    pool > 0 ? Math.min((totalAllocated / pool) * 100, 100) : 0;

  const canGenerate =
    campaign?.status === "ACTIVE" &&
    (eligibility?.eligible ?? 0) > 0;

  const canFinalize =
    campaign?.status === "ACTIVE" &&
    (eligibility?.eligible ?? 0) > 0 &&
    (allocation?.users ?? 0) === (eligibility?.eligible ?? 0) &&
    totalAllocated === pool;

  const statusLabel = campaign?.status ?? "LOADING";

  const sortedRows = useMemo(
    () => data?.allocations ?? [],
    [data],
  );

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
            MANAGEMENT
          </p>

          <h1 className="mt-2 text-2xl font-black text-[#003B73]">
            Airdrop
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-[#003B73]/50">
            Manage eligibility, proportional DNGT allocations and finalization
            for the community airdrop.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 border border-[#003B73]/10 bg-white px-4 py-3 text-[9px] font-black tracking-[0.12em] text-[#003B73] disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          REFRESH
        </button>
      </div>

      {error && (
        <div className="mb-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-5 border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="AIRDROP POOL"
          value={formatNumber(pool)}
          suffix="DNGT"
          icon={<Coins size={15} />}
        />

        <Metric
          label="ELIGIBLE USERS"
          value={formatNumber(eligibility?.eligible ?? 0)}
          suffix={`${formatNumber(eligibility?.processed ?? 0)} PROCESSED`}
          icon={<Users size={15} />}
        />

        <Metric
          label="TOTAL ALLOCATED"
          value={formatNumber(totalAllocated)}
          suffix={`${allocationProgress.toFixed(2)}% OF POOL`}
          icon={<CheckCircle2 size={15} />}
        />

        <Metric
          label="REMAINING"
          value={formatNumber(remaining)}
          suffix="DNGT"
          icon={<Wallet size={15} />}
        />
      </div>

      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
              CAMPAIGN
            </p>

            <h2 className="mt-2 text-2xl font-black text-[#003B73]">
              {campaign?.name ?? "DNGT Genesis Airdrop"}
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#003B73]/50">
              {campaign?.description ??
                "The first DNGT community airdrop."}
            </p>
          </div>

          <div className="text-right">
            <StatusPill status={statusLabel} />
            <p className="mt-2 text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
              ENDS {campaign?.ends_at ? formatDate(campaign.ends_at) : "—"}
            </p>
          </div>
        </div>

        <div className="mt-6 h-3 bg-[#003B73]/8">
          <div
            className="h-full bg-[#0057A8]"
            style={{ width: `${allocationProgress}%` }}
          />
        </div>

        <div className="mt-2 flex justify-between text-[8px] font-black tracking-[0.1em] text-[#003B73]/35">
          <span>{allocationProgress.toFixed(2)}% ALLOCATED</span>
          <span>{formatNumber(pool)} DNGT POOL</span>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="mb-5">
          <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
            OPERATIONS
          </p>

          <h2 className="mt-2 text-lg font-black text-[#003B73]">
            Airdrop control
          </h2>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <ActionButton
            label="CALCULATE ELIGIBILITY"
            detail="Snapshot email, wallet and Chair eligibility."
            busy={busy === "calculate_airdrop_eligibility"}
            disabled={campaign?.status !== "ACTIVE"}
            onClick={() =>
              runAction(
                "calculate_airdrop_eligibility",
                "Eligibility calculated successfully.",
              )
            }
          />

          <ActionButton
            label="GENERATE ALLOCATIONS"
            detail="Distribute the 410M pool proportionally by Chairs."
            busy={busy === "generate_airdrop_allocations"}
            disabled={!canGenerate}
            onClick={() =>
              runAction(
                "generate_airdrop_allocations",
                "Airdrop allocations generated successfully.",
              )
            }
          />

          <ActionButton
            label="FINALIZE AIRDROP"
            detail="Lock the allocation before claim distribution."
            busy={busy === "finalize_airdrop_campaign"}
            disabled={!canFinalize}
            danger
            onClick={() => {
              if (
                window.confirm(
                  "Finalize this airdrop? Allocations will be locked for distribution.",
                )
              ) {
                runAction(
                  "finalize_airdrop_campaign",
                  "Airdrop finalized successfully.",
                );
              }
            }}
          />
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <MiniStat
            label="PROCESSED"
            value={eligibility?.processed ?? 0}
          />
          <MiniStat
            label="ELIGIBLE"
            value={eligibility?.eligible ?? 0}
          />
          <MiniStat
            label="INELIGIBLE"
            value={eligibility?.ineligible ?? 0}
          />
          <MiniStat
            label="CLAIMED"
            value={allocation?.claimed ?? 0}
          />
        </div>

        {campaign?.status === "FINALIZED" && (
          <div className="mt-5 flex items-start gap-3 border border-green-200 bg-green-50 p-4">
            <ShieldCheck size={18} className="mt-0.5 text-green-700" />
            <div>
              <p className="text-sm font-black text-green-800">
                AIRDROP FINALIZED
              </p>
              <p className="mt-1 text-sm text-green-700">
                The allocation is locked. The next stage is Merkle
                distribution and user claiming.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white">
        <div className="border-b border-[#003B73]/10 p-5 md:p-6">
          <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
            ALLOCATIONS
          </p>

          <h2 className="mt-1 text-lg font-black text-[#003B73]">
            Airdrop recipients
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-[#003B73]/10 text-left">
                {[
                  "USER",
                  "WALLET",
                  "CHAIRS",
                  "ALLOCATION",
                  "%",
                  "STATUS",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-6 py-4 text-[8px] font-black tracking-[0.12em] text-[#003B73]/35"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-[9px] font-black tracking-[0.12em] text-[#003B73]/25"
                  >
                    LOADING AIRDROP DATA
                  </td>
                </tr>
              ) : sortedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-[9px] font-black tracking-[0.12em] text-[#003B73]/25"
                  >
                    NO ALLOCATIONS GENERATED
                  </td>
                </tr>
              ) : (
                sortedRows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-[#003B73]/7 last:border-0"
                  >
                    <td className="px-6 py-4">
                      <div className="text-[10px] font-black text-[#003B73]">
                        {row.username ?? "—"}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-[9px] text-[#003B73]/50">
                      {shortWallet(row.wallet_address)}
                    </td>

                    <td className="px-6 py-4 text-[10px] font-bold text-[#003B73]">
                      {formatNumber(Number(row.chairs_snapshot ?? 0))}
                    </td>

                    <td className="px-6 py-4 text-[10px] font-black text-[#0057A8]">
                      {formatNumber(Number(row.token_amount))}
                    </td>

                    <td className="px-6 py-4 text-[10px] text-[#003B73]/50">
                      {Number(row.allocation_percentage ?? 0).toFixed(4)}%
                    </td>

                    <td className="px-6 py-4">
                      <StatusPill status={row.claim_status} />
                    </td>
                  </tr>
                ))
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
  suffix,
  icon,
}: {
  label: string;
  value: string;
  suffix: string;
  icon: import("react").ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
          {label}
        </div>
        <div className="text-[#0057A8]">{icon}</div>
      </div>

      <div className="mt-3 text-2xl font-black text-[#003B73]">
        {value}
      </div>

      <div className="mt-1 text-[8px] font-black tracking-[0.1em] text-[#003B73]/35">
        {suffix}
      </div>
    </div>
  );
}

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="border border-[#003B73]/8 bg-[#F4F6F7] p-4">
      <div className="text-xl font-black text-[#003B73]">
        {value.toLocaleString()}
      </div>
      <div className="mt-1 text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
        {label}
      </div>
    </div>
  );
}

function ActionButton({
  label,
  detail,
  busy,
  disabled,
  danger,
  onClick,
}: {
  label: string;
  detail: string;
  busy: boolean;
  disabled: boolean;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || busy}
      className={`text-left border p-5 transition disabled:cursor-not-allowed disabled:opacity-40 ${
        danger
          ? "border-red-200 bg-red-50 hover:bg-red-100"
          : "border-[#003B73]/10 bg-[#F4F6F7] hover:bg-[#eef1f3]"
      }`}
    >
      <div
        className={`text-[9px] font-black tracking-[0.12em] ${
          danger ? "text-red-700" : "text-[#003B73]"
        }`}
      >
        {busy ? "PROCESSING..." : label}
      </div>

      <div
        className={`mt-2 text-xs leading-5 ${
          danger ? "text-red-700/70" : "text-[#003B73]/50"
        }`}
      >
        {detail}
      </div>
    </button>
  );
}

function StatusPill({ status }: { status: string }) {
  const normalized = status.toUpperCase();

  const positive =
    normalized === "FINALIZED" ||
    normalized === "CLAIMED" ||
    normalized === "CONFIRMED";

  const negative =
    normalized === "FAILED" ||
    normalized === "REJECTED" ||
    normalized === "CANCELLED";

  return (
    <span
      className={`inline-flex px-2 py-1 text-[8px] font-black tracking-[0.08em] ${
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
    maximumFractionDigits: 4,
  });
}

function shortWallet(wallet: string | null) {
  if (!wallet) return "—";
  return `${wallet.slice(0, 6)}...${wallet.slice(-4)}`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
