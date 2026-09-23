"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ExternalLink, CheckCircle2, Clock3, XCircle } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Purchase = {
  id: string;
  purchase_reference: string;
  amount_ngn: number | string;
  token_price_ngn: number | string;
  token_amount: number | string;
  payment_method: string;
  payment_status: string;
  token_status: string;
  transaction_reference: string | null;
  created_at: string;
  quote_id: string | null;
  payment_id: string | null;
  wallet_address: string | null;
  dngt_settlement_status: string;
  dngt_settlement_tx_hash: string | null;
  dngt_settlement_attempts: number;
  dngt_settled_at: string | null;
};

function formatNumber(value: number | string) {
  return new Intl.NumberFormat("en-NG", {
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function shortenHash(value: string) {
  return `${value.slice(0, 8)}...${value.slice(-6)}`;
}

function statusIcon(status: string) {
  const normalized = status.toUpperCase();

  if (normalized === "CONFIRMED") {
    return <CheckCircle2 size={17} />;
  }

  if (normalized === "FAILED") {
    return <XCircle size={17} />;
  }

  return <Clock3 size={17} />;
}

export default function ActivityPage() {
  const supabase = useMemo(() => createClient(), []);

  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadActivity() {
      setLoading(true);
      setError("");

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          throw new Error("You must be logged in.");
        }

        const { data, error: purchasesError } = await supabase
          .from("purchases")
          .select(`
            id,
            purchase_reference,
            amount_ngn,
            token_price_ngn,
            token_amount,
            payment_method,
            payment_status,
            token_status,
            transaction_reference,
            created_at,
            quote_id,
            payment_id,
            wallet_address,
            dngt_settlement_status,
            dngt_settlement_tx_hash,
            dngt_settlement_attempts,
            dngt_settled_at
          `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (purchasesError) {
          throw purchasesError;
        }

        setPurchases(data ?? []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load activity.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadActivity();
  }, [supabase]);

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-[#003B73]">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-[#003B73]/60 hover:text-[#003B73]"
        >
          <ArrowLeft size={15} />
          Back to dashboard
        </Link>

        <div className="mb-8">
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#003B73]/50">
            ACCOUNT
          </p>

          <h1 className="mt-2 text-3xl font-black uppercase tracking-tight sm:text-4xl">
            All Activity
          </h1>

          <p className="mt-2 max-w-xl text-sm font-medium text-[#003B73]/60">
            Complete history of your DNGT purchases and settlement activity.
          </p>
        </div>

        {loading && (
          <div className="border border-[#003B73]/10 bg-white p-8 text-center text-sm font-bold">
            LOADING ACTIVITY...
          </div>
        )}

        {!loading && error && (
          <div className="border border-red-300 bg-red-50 p-6 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && purchases.length === 0 && (
          <div className="border border-[#003B73]/10 bg-white p-10 text-center">
            <p className="text-sm font-black uppercase">
              No activity yet
            </p>

            <p className="mt-2 text-sm text-[#003B73]/50">
              Your DNGT purchases will appear here.
            </p>
          </div>
        )}

        {!loading && !error && purchases.length > 0 && (
          <div className="space-y-4">
            {purchases.map((purchase) => {
              const paymentConfirmed =
                purchase.payment_status.toUpperCase() === "CONFIRMED";

              const settlementConfirmed =
                purchase.dngt_settlement_status.toUpperCase() ===
                "CONFIRMED";

              return (
                <div
                  key={purchase.id}
                  className="border border-[#003B73]/10 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#F5E900] text-[#003B73]">
                        {statusIcon(
                          purchase.dngt_settlement_status,
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-black uppercase">
                          $DNGT PURCHASE
                        </p>

                        <p className="mt-1 font-mono text-xs text-[#003B73]/50">
                          {purchase.purchase_reference}
                        </p>

                        <p className="mt-2 text-xs font-medium text-[#003B73]/50">
                          {formatDate(purchase.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="lg:text-right">
                      <p className="text-xl font-black">
                        +{formatNumber(purchase.token_amount)} DNGT
                      </p>

                      <p className="mt-1 text-xs font-bold text-[#003B73]/50">
                        ₦{formatNumber(purchase.amount_ngn)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 border-t border-[#003B73]/10 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#003B73]/40">
                        Payment
                      </p>
                      <p className="mt-1 text-xs font-black uppercase">
                        {purchase.payment_status}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#003B73]/40">
                        Settlement
                      </p>
                      <p className="mt-1 text-xs font-black uppercase">
                        {purchase.dngt_settlement_status}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#003B73]/40">
                        Token status
                      </p>
                      <p className="mt-1 text-xs font-black uppercase">
                        {purchase.token_status}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#003B73]/40">
                        Price
                      </p>
                      <p className="mt-1 text-xs font-black">
                        ₦{formatNumber(purchase.token_price_ngn)}
                      </p>
                    </div>
                  </div>

                  {purchase.wallet_address && (
                    <div className="mt-5 border-t border-[#003B73]/10 pt-5">
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#003B73]/40">
                        Wallet
                      </p>

                      <p className="mt-1 break-all font-mono text-xs">
                        {purchase.wallet_address}
                      </p>
                    </div>
                  )}

                  {purchase.dngt_settlement_tx_hash && (
                    <div className="mt-5 flex flex-col gap-2 border-t border-[#003B73]/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-wider text-[#003B73]/40">
                          DNGT settlement transaction
                        </p>

                        <p className="mt-1 font-mono text-xs">
                          {shortenHash(
                            purchase.dngt_settlement_tx_hash,
                          )}
                        </p>
                      </div>

                      <a
                        href={`https://sepolia.basescan.org/tx/${purchase.dngt_settlement_tx_hash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-black uppercase underline"
                      >
                        View transaction
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  )}

                  {!settlementConfirmed && paymentConfirmed && (
                    <div className="mt-5 border-t border-[#003B73]/10 pt-5 text-xs font-bold text-[#003B73]/60">
                      Payment confirmed. DNGT settlement is still processing.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}