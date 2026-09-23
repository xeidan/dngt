"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Passkey = {
  id: string;
  friendly_name?: string;
  created_at: string;
  last_used_at?: string;
};

export default function AdminSecurityPage() {
  const supabase = createClient();

  const [passkeys, setPasskeys] = useState<Passkey[]>([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadPasskeys() {
    setError("");

    const { data, error } =
      await supabase.auth.passkey.list();

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setPasskeys(data ?? []);
    setLoading(false);
  }

  async function registerPasskey() {
    setRegistering(true);
    setError("");
    setMessage("");

    const { data, error } =
      await supabase.auth.registerPasskey();

    if (error) {
      setError(error.message);
      setRegistering(false);
      return;
    }

    setMessage(
      `Passkey registered successfully${
        data?.friendly_name
          ? `: ${data.friendly_name}`
          : "."
      }`,
    );

    await loadPasskeys();
    setRegistering(false);
  }

  async function deletePasskey(id: string) {
    setError("");
    setMessage("");

    const { error } =
      await supabase.auth.passkey.delete({
        passkeyId: id,
      });

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Passkey removed.");
    await loadPasskeys();
  }

  useEffect(() => {
    loadPasskeys();
  }, []);

  return (
    <main className="min-h-screen bg-[#F4F6F7] px-6 py-10 text-[#003B73] lg:px-10">
      <div className="mx-auto max-w-4xl">

        {/* HEADER */}
        <div className="mb-8">
          <p className="text-xs font-black tracking-[0.2em] text-[#003B73]/40">
            SECURITY
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-tight text-[#003B73]">
            Admin Security
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#003B73]/50">
            Manage the passkeys that can access the DNGT
            administration portal.
          </p>
        </div>

        {/* SUCCESS */}
        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            {message}
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {/* PASSKEY CARD */}
        <section className="rounded-2xl border border-[#003B73]/10 bg-white p-6 shadow-sm">

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

            <div>
              <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
                AUTHENTICATION
              </p>

              <h2 className="mt-2 text-lg font-black text-[#003B73]">
                Passkeys
              </h2>

              <p className="mt-1 text-sm text-[#003B73]/50">
                Use Face ID, Touch ID, Windows Hello, or a
                security key.
              </p>
            </div>

            <button
              type="button"
              onClick={registerPasskey}
              disabled={registering}
              className="rounded-xl bg-[#003B73] px-5 py-3 text-sm font-black text-white transition hover:bg-[#0057A8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {registering
                ? "Waiting for passkey..."
                : "Add passkey"}
            </button>
          </div>

          {/* PASSKEY LIST */}
          <div className="mt-6 border-t border-[#003B73]/10 pt-5">

            {loading ? (
              <p className="text-sm text-[#003B73]/40">
                Loading passkeys...
              </p>
            ) : passkeys.length === 0 ? (
              <div className="rounded-xl bg-[#003B73]/[0.03] p-5">
                <p className="text-sm font-black text-[#003B73]">
                  No passkeys registered
                </p>

                <p className="mt-1 text-sm leading-6 text-[#003B73]/45">
                  Add your first passkey before enabling
                  passkey-only admin access.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {passkeys.map((passkey) => (
                  <div
                    key={passkey.id}
                    className="flex flex-col gap-4 rounded-xl border border-[#003B73]/10 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-black text-[#003B73]">
                        {passkey.friendly_name ||
                          "Passkey"}
                      </p>

                      <p className="mt-1 text-xs text-[#003B73]/40">
                        Added{" "}
                        {new Date(
                          passkey.created_at,
                        ).toLocaleString()}
                      </p>

                      {passkey.last_used_at && (
                        <p className="mt-1 text-xs text-[#003B73]/40">
                          Last used{" "}
                          {new Date(
                            passkey.last_used_at,
                          ).toLocaleString()}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        deletePasskey(passkey.id)
                      }
                      className="text-sm font-black text-red-600 transition hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

      </div>
    </main>
  );
}