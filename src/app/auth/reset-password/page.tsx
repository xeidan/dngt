"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    let mounted = true;
    let recoveryDetected = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "PASSWORD_RECOVERY" && session) {
        recoveryDetected = true;
        setError("");
        setChecking(false);
        return;
      }

      if (event === "SIGNED_IN" && session) {
        setError("");
        setChecking(false);
      }
    });

    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (session) {
        setError("");
        setChecking(false);
        return;
      }

      // Give Supabase's browser client time to process the recovery URL
      // and emit PASSWORD_RECOVERY.
      window.setTimeout(async () => {
        if (!mounted || recoveryDetected) return;

        const {
          data: { session: latestSession },
        } = await supabase.auth.getSession();

        if (!mounted) return;

        if (latestSession) {
          setError("");
        } else {
          setError(
            "THIS PASSWORD RESET LINK IS INVALID OR HAS EXPIRED.",
          );
        }

        setChecking(false);
      }, 1200);
    }

    checkSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    if (password.length < 8) {
      setError("PASSWORD MUST BE AT LEAST 8 CHARACTERS.");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("PASSWORDS DO NOT MATCH.");
      setLoading(false);
      return;
    }

    const { error: updateError } =
      await supabase.auth.updateUser({
        password,
      });

    if (updateError) {
      setError(updateError.message.toUpperCase());
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F4F0]">
        <Loader2
          size={22}
          className="animate-spin text-[#003B73]"
        />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-[#071A2F]">

      <header className="border-b border-[#003B73]/10 bg-white">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-8">
          <Link href="/" className="flex items-center">
            <Image
              src="/dngt-header-logo.png"
              alt="DNGT"
              width={150}
              height={150}
              priority
              className="h-auto w-[85px] object-contain md:w-[100px]"
            />
          </Link>

          <Link
            href="/login"
            className="text-[9px] font-black tracking-[0.14em] text-[#003B73]"
          >
            BACK TO LOGIN
          </Link>
        </div>
      </header>

      <section className="flex min-h-[calc(100vh-76px)] items-center justify-center px-5 py-12">
        <div className="w-full max-w-[500px]">

          <div className="border-2 border-[#003B73] bg-white p-6 shadow-[12px_12px_0_#003B73] md:p-9">

            {!success ? (
              <>
                <div className="mb-8">
                  <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                    ACCOUNT RECOVERY
                  </div>

                  <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-[#003B73]">
                    NEW PASSWORD.
                  </h1>

                  <p className="mt-3 text-xs leading-6 text-[#071A2F]/50">
                    Choose a new password for your DNGT account.
                  </p>
                </div>

                {error ? (
                  <div className="space-y-5">
                    <div className="border-2 border-red-500/20 bg-red-50 px-4 py-3 text-[9px] font-black leading-5 tracking-[0.06em] text-red-600">
                      {error}
                    </div>

                    <Link
                      href="/auth/forgot-password"
                      className="group flex h-14 w-full items-center justify-center gap-3 bg-[#003B73] text-[9px] font-black tracking-[0.18em] text-white transition hover:bg-[#0057A8]"
                    >
                      REQUEST A NEW LINK
                      <ArrowRight
                        size={15}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                  >
                    <div>
                      <label
                        htmlFor="password"
                        className="mb-2 block text-[8px] font-black tracking-[0.16em] text-[#003B73]/55"
                      >
                        NEW PASSWORD
                      </label>

                      <div className="relative">
                        <input
                          id="password"
                          type={
                            showPassword
                              ? "text"
                              : "password"
                          }
                          value={password}
                          onChange={(event) =>
                            setPassword(event.target.value)
                          }
                          required
                          minLength={8}
                          autoComplete="new-password"
                          className="h-14 w-full border-2 border-[#003B73]/10 bg-[#F4F4F0] px-4 pr-12 text-sm outline-none focus:border-[#003B73] focus:bg-white"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowPassword(
                              (value) => !value,
                            )
                          }
                          className="absolute right-0 top-0 flex h-14 w-12 items-center justify-center text-[#003B73]/40"
                        >
                          {showPassword ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="confirmPassword"
                        className="mb-2 block text-[8px] font-black tracking-[0.16em] text-[#003B73]/55"
                      >
                        CONFIRM PASSWORD
                      </label>

                      <div className="relative">
                        <input
                          id="confirmPassword"
                          type={
                            showConfirmPassword
                              ? "text"
                              : "password"
                          }
                          value={confirmPassword}
                          onChange={(event) =>
                            setConfirmPassword(
                              event.target.value,
                            )
                          }
                          required
                          minLength={8}
                          autoComplete="new-password"
                          className="h-14 w-full border-2 border-[#003B73]/10 bg-[#F4F4F0] px-4 pr-12 text-sm outline-none focus:border-[#003B73] focus:bg-white"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(
                              (value) => !value,
                            )
                          }
                          className="absolute right-0 top-0 flex h-14 w-12 items-center justify-center text-[#003B73]/40"
                        >
                          {showConfirmPassword ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="text-[8px] text-[#071A2F]/35">
                      PASSWORD MUST BE AT LEAST 8 CHARACTERS.
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="group flex h-14 w-full items-center justify-center gap-3 bg-[#003B73] text-[9px] font-black tracking-[0.18em] text-white transition hover:bg-[#0057A8] disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <Loader2
                            size={15}
                            className="animate-spin"
                          />
                          UPDATING PASSWORD
                        </>
                      ) : (
                        <>
                          UPDATE PASSWORD
                          <ArrowRight
                            size={15}
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </>
            ) : (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center bg-[#F5E900] text-[#003B73]">
                  ✓
                </div>

                <div className="mt-7 text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                  PASSWORD UPDATED
                </div>

                <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-[#003B73]">
                  YOU&apos;RE BACK.
                </h1>

                <p className="mt-4 text-xs leading-6 text-[#071A2F]/50">
                  Your password has been updated successfully.
                </p>

                <Link
                  href="/login"
                  className="group mt-8 inline-flex items-center gap-3 bg-[#003B73] px-6 py-4 text-[9px] font-black tracking-[0.16em] text-white hover:bg-[#0057A8]"
                >
                  LOGIN
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            )}

          </div>
        </div>
      </section>
    </main>
  );
}