"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Loader2, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const supabase = createClient();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setSent(false);

    const form = new FormData(event.currentTarget);

    const email = String(form.get("email") || "")
      .trim()
      .toLowerCase();

    if (!email) {
      setError("ENTER YOUR EMAIL ADDRESS.");
      setLoading(false);
      return;
    }

    try {
      const redirectTo =
        `${window.location.origin}/auth/callback?next=/auth/reset-password`;

      console.log("DNGT PASSWORD RESET REDIRECT:", redirectTo);

      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(email, {
          redirectTo,
        });

      if (resetError) {
        setError(resetError.message.toUpperCase());
        setLoading(false);
        return;
      }

      setSent(true);
      setLoading(false);
    } catch {
      setError("SOMETHING WENT WRONG. PLEASE TRY AGAIN.");
      setLoading(false);
    }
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
            className="group flex items-center gap-2 text-[9px] font-black tracking-[0.14em] text-[#003B73]"
          >
            <ArrowLeft
              size={13}
              className="transition-transform group-hover:-translate-x-1"
            />
            BACK TO LOGIN
          </Link>
        </div>
      </header>

      <section className="relative flex min-h-[calc(100vh-76px)] items-center justify-center overflow-hidden px-5 py-12">
        <div
          className="pointer-events-none absolute -right-32 top-16 h-96 w-96 rotate-12 bg-[#F5E900]/60"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute -left-40 bottom-[-120px] h-[500px] w-[500px] rounded-full bg-[#0057A8]/[0.06]"
          aria-hidden="true"
        />

        <div className="relative w-full max-w-[500px]">
          <div className="absolute -top-3 right-5 z-10 rotate-[3deg] bg-[#F5E900] px-4 py-2 text-[8px] font-black tracking-[0.15em] text-[#003B73] shadow-[4px_4px_0_#003B73]">
            ACCOUNT RECOVERY.
          </div>

          <div className="border-2 border-[#003B73] bg-white p-6 shadow-[12px_12px_0_#003B73] md:p-9">
            {!sent ? (
              <>
                <div className="mb-8">
                  <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                    <span className="h-2 w-2 rounded-full bg-[#F5E900]" />
                    PASSWORD RESET
                  </div>

                  <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-[#003B73]">
                    FORGOT IT?
                  </h1>

                  <p className="mt-3 text-xs leading-6 text-[#071A2F]/50">
                    Enter your email and we&apos;ll send you a secure
                    password reset link.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-[8px] font-black tracking-[0.16em] text-[#003B73]/55"
                    >
                      EMAIL ADDRESS
                    </label>

                    <div className="relative">
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        className="h-14 w-full border-2 border-[#003B73]/10 bg-[#F4F4F0] px-4 pr-12 text-sm outline-none transition placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
                      />

                      <Mail
                        size={16}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#003B73]/30"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="border-2 border-red-500/20 bg-red-50 px-4 py-3 text-[9px] font-black leading-5 tracking-[0.06em] text-red-600">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="group flex h-14 w-full items-center justify-center gap-3 bg-[#003B73] text-[9px] font-black tracking-[0.18em] text-white transition hover:bg-[#0057A8] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        SENDING EMAIL
                      </>
                    ) : (
                      <>
                        SEND RESET LINK
                        <ArrowRight
                          size={15}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center bg-[#F5E900] text-[#003B73]">
                  <Mail size={25} />
                </div>

                <div className="mt-7 text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                  CHECK YOUR INBOX
                </div>

                <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-[#003B73]">
                  EMAIL SENT.
                </h1>

                <p className="mx-auto mt-4 max-w-sm text-xs leading-6 text-[#071A2F]/50">
                  If an account exists for that email, you&apos;ll receive a
                  secure password reset link.
                </p>

                <Link
                  href="/login"
                  className="group mt-8 inline-flex items-center gap-2 bg-[#003B73] px-6 py-4 text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-[#0057A8]"
                >
                  BACK TO LOGIN
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            )}
          </div>

          <div className="mt-8 text-center text-[8px] font-black tracking-[0.15em] text-[#003B73]/30">
            DNGT · ACCOUNT RECOVERY
          </div>
        </div>
      </section>
    </main>
  );
}