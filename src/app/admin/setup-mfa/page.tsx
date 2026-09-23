"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SetupMfaPage() {
  const router = useRouter();
  const supabase = createClient();

  const [qrCode, setQrCode] = useState("");
  const [secret, setSecret] = useState("");
  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function setup() {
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

      const verifiedTotp = factors.totp.find(
        (factor) => factor.status === "verified",
      );

      if (verifiedTotp) {
        router.replace("/admin/mfa");
        return;
      }


      const { data, error: enrollError } =
        await supabase.auth.mfa.enroll({
          factorType: "totp",
          friendlyName: "DNGT Admin Authenticator",
        });

      if (enrollError || !data) {
        setError(
          enrollError?.message ||
            "Could not create authenticator setup.",
        );
        setLoading(false);
        return;
      }

      setFactorId(data.id);
      setQrCode(data.totp?.qr_code || "");
      setSecret(data.totp?.secret || "");
      setLoading(false);
    }

    setup();
  }, [router, supabase]);

  async function verifyCode() {
    if (!factorId || code.length !== 6) {
      setError("Enter the 6-digit code from your authenticator app.");
      return;
    }

    setError("");
    setVerifying(true);

    const { data: challenge, error: challengeError } =
      await supabase.auth.mfa.challenge({
        factorId,
      });

    if (challengeError || !challenge) {
      setError(
        challengeError?.message ||
          "Could not create MFA challenge.",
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
        Setting up authenticator...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07110F] flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8">
          <div className="mb-6">
            <div className="text-2xl font-bold text-white">
              Secure your admin account
            </div>

            <p className="mt-2 text-sm leading-6 text-white/50">
              Scan this QR code with Google Authenticator,
              Microsoft Authenticator, or another TOTP
              authenticator app.
            </p>
          </div>

          {qrCode && (
            <div className="mb-6 flex justify-center rounded-2xl bg-white p-5">
              <img
                src={`data:image/svg+xml;utf8,${encodeURIComponent(
                  qrCode,
                )}`}
                alt="Authenticator QR code"
                className="h-56 w-56"
              />
            </div>
          )}

          <div className="mb-6">
            <p className="mb-2 text-xs uppercase tracking-wider text-white/40">
              Manual setup key
            </p>

            <div className="break-all rounded-xl border border-white/10 bg-black/20 p-4 font-mono text-sm text-white/80">
              {secret}
            </div>
          </div>

          <div className="mb-4">
            <label className="mb-2 block text-sm text-white/70">
              6-digit verification code
            </label>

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
              placeholder="000000"
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-4 text-center text-2xl tracking-[0.4em] text-white outline-none"
            />
          </div>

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
            {verifying ? "Verifying..." : "Enable Authenticator"}
          </button>
        </div>
      </div>
    </main>
  );
}