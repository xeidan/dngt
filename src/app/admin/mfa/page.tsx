"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminMfaPage() {
  const router = useRouter();
  const supabase = createClient();

  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    async function loadFactor() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "ADMIN") {
        await supabase.auth.signOut();
        router.replace("/");
        return;
      }

      const { data: aal } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      if (aal?.currentLevel === "aal2") {
        router.replace("/admin");
        return;
      }

      const { data: factors, error: factorsError } =
        await supabase.auth.mfa.listFactors();

      if (factorsError) {
        setError(factorsError.message);
        setLoading(false);
        return;
      }

      const factor = factors.totp.find(
        (item) => item.status === "verified",
      );

      if (!factor) {
        router.replace("/admin/setup-mfa");
        return;
      }

      setFactorId(factor.id);
      setLoading(false);
    }

    loadFactor();
  }, [router, supabase]);

  async function verifyCode() {
    setError("");
    setVerifying(true);

    const { data: challenge, error: challengeError } =
      await supabase.auth.mfa.challenge({
        factorId,
      });

    if (challengeError || !challenge) {
      setError(
        challengeError?.message ||
          "Could not create verification challenge.",
      );
      setVerifying(false);
      return;
    }

    const { error: verifyError } =
      await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.id,
        code,
      });

    if (verifyError) {
      setError(verifyError.message);
      setVerifying(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#07110F] flex items-center justify-center text-white">
        Preparing verification...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07110F] flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8">
          <div className="mb-8">
            <div className="text-2xl font-bold text-white">
              Verify your identity
            </div>

            <p className="mt-2 text-sm leading-6 text-white/50">
              Open your authenticator app and enter the
              6-digit DNGT Admin code.
            </p>
          </div>

          <input
            value={code}
            onChange={(e) =>
              setCode(
                e.target.value
                  .replace(/\D/g, "")
                  .slice(0, 6),
              )
            }
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            placeholder="000000"
            className="mb-4 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-5 text-center text-3xl tracking-[0.45em] text-white outline-none"
          />

          {error && (
            <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            onClick={verifyCode}
            disabled={verifying || code.length !== 6}
            className="w-full rounded-xl bg-white px-4 py-3 font-semibold text-black disabled:opacity-40"
          >
            {verifying ? "Verifying..." : "Verify"}
          </button>
        </div>
      </div>
    </main>
  );
}