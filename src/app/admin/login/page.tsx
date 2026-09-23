"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passkeyStep, setPasskeyStep] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    /*
     * STEP 1
     * Authenticate with email + password.
     */
    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (loginError || !data.user) {
      setError(
        loginError?.message ||
          "Invalid login credentials.",
      );
      setLoading(false);
      return;
    }

    /*
     * STEP 2
     * Confirm that this account is actually an ADMIN.
     */
    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

    if (
      profileError ||
      profile?.role !== "ADMIN"
    ) {
      await supabase.auth.signOut();

      setError(
        "You do not have administrator access.",
      );
      setLoading(false);
      return;
    }

    /*
     * STEP 3
     * Require the registered passkey.
     */
    setPasskeyStep(true);
    setError("");

    const { data: passkeyData, error: passkeyError } =
      await supabase.auth.signInWithPasskey();

    if (
      passkeyError ||
      !passkeyData?.session
    ) {
      await supabase.auth.signOut();

      setError(
        passkeyError?.message ||
          "Passkey verification failed.",
      );

      setPasskeyStep(false);
      setLoading(false);
      return;
    }

    /*
     * STEP 4
     * Passkey succeeded.
     */
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F6F7] px-6">
      <div className="w-full max-w-md">

        <div className="mb-8">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-black text-sm font-black text-white">
            D
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#111315]">
            Admin Portal
          </h1>

          <p className="mt-2 text-sm text-[#697177]">
            Sign in to the DNGT administration portal.
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="rounded-2xl border border-[#DDE2E5] bg-white p-6 shadow-sm"
        >
          <div className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-[#22272B]">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                required
                autoComplete="email"
                disabled={loading}
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-[#D8DEE2] px-4 py-3 text-sm outline-none transition focus:border-black disabled:bg-black/[0.03]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#22272B]">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                required
                autoComplete="current-password"
                disabled={loading}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#D8DEE2] px-4 py-3 text-sm outline-none transition focus:border-black disabled:bg-black/[0.03]"
              />
            </div>

            {passkeyStep && !error && (
              <div className="rounded-xl border border-black/10 bg-black/[0.03] px-4 py-4">
                <p className="text-sm font-semibold text-[#111315]">
                  Verify your passkey
                </p>

                <p className="mt-1 text-sm text-[#697177]">
                  Use Face ID, Touch ID, Windows Hello,
                  or your security key.
                </p>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#222] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? passkeyStep
                  ? "Waiting for passkey..."
                  : "Signing in..."
                : "Continue"}
            </button>

          </div>
        </form>

        <p className="mt-5 text-center text-xs text-black/35">
          Password + passkey authentication required.
        </p>
      </div>
    </main>
  );
}