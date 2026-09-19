"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [referralCode, setReferralCode] = useState("");

  const supabase = createClient();

  /*
   * Read referral code from:
   *
   * /signup?ref=ABC12345
   *
   * If a referral code exists, automatically
   * populate the referral field.
   */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");

    if (ref) {
      setReferralCode(ref.trim().toUpperCase());
    }
  }, []);

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);

    const fullName = String(form.get("fullName") || "").trim();
    const email = String(form.get("email") || "")
      .trim()
      .toLowerCase();
    const password = String(form.get("password") || "");
    const confirmPassword = String(
      form.get("confirmPassword") || "",
    );

    const cleanReferralCode = referralCode.trim().toUpperCase();

    if (!fullName || !email || !password || !confirmPassword) {
      setError("PLEASE COMPLETE ALL FIELDS.");
      setLoading(false);
      return;
    }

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

    if (cleanReferralCode && cleanReferralCode.length !== 8) {
      setError("INVALID REFERRAL CODE.");
      setLoading(false);
      return;
    }

    try {
      const { data, error: signupError } =
        await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              referral_code: cleanReferralCode || null,
            },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

      if (signupError) {
        setError(signupError.message.toUpperCase());
        setLoading(false);
        return;
      }

      /*
       * Supabase may return a user with no session when
       * email confirmation is enabled.
       *
       * That is exactly what we want:
       *
       * SIGNUP
       * ↓
       * VERIFICATION EMAIL
       * ↓
       * USER CLICKS EMAIL
       * ↓
       * AUTH CALLBACK
       * ↓
       * DASHBOARD
       */

      if (data.user) {
        setLoading(false);

        window.location.href = `/login?signup=success&email=${encodeURIComponent(
          email,
        )}`;
        return;
      }

      setError("ACCOUNT COULD NOT BE CREATED.");
      setLoading(false);
    } catch {
      setError("SOMETHING WENT WRONG. PLEASE TRY AGAIN.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#F4F4F0] text-[#071A2F]">

      {/* ============================================================
          NAVIGATION
      ============================================================ */}

      <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-8">

          {/* BRAND */}

          <Link
            href="/"
            className="flex shrink-0 items-center"
          >
            <Image
              src="/dngt-header-logo.png"
              alt="DNGT"
              width={150}
              height={150}
              priority
              className="h-auto w-[85px] object-contain md:w-[100px]"
            />
          </Link>

          {/* BACK */}

          <Link
            href="/"
            className="group flex items-center gap-2 text-[9px] font-black tracking-[0.14em] text-[#003B73]"
          >
            <ArrowLeft
              size={13}
              className="transition-transform group-hover:-translate-x-1"
            />

            BACK TO DNGT
          </Link>

        </div>
      </header>

      {/* ============================================================
          SIGN UP EXPERIENCE
      ============================================================ */}

      <section className="relative min-h-[calc(100vh-76px)] overflow-hidden">

        {/* BACKGROUND SHAPES */}

        <div
          className="pointer-events-none absolute -right-32 top-16 h-96 w-96 rotate-12 bg-[#F5E900]/60"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute -left-40 bottom-[-120px] h-[500px] w-[500px] rounded-full bg-[#0057A8]/[0.06]"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute right-[12%] top-[18%] hidden text-7xl font-black text-[#003B73]/[0.04] md:block"
          aria-hidden="true"
        >
          +
        </div>

        <div className="relative mx-auto grid min-h-[calc(100vh-76px)] w-full max-w-[1280px] items-center gap-12 px-5 py-12 md:grid-cols-[1fr_480px] md:px-8 md:py-16 lg:gap-20">

          {/* ========================================================
              LEFT SIDE
          ======================================================== */}

          <div className="relative">

            {/* EYEBROW */}

            <div className="mb-7 flex items-center gap-3 text-[9px] font-black tracking-[0.2em] text-[#003B73]">
              <span className="h-[3px] w-8 bg-[#F5E900]" />

              DNGT ACCOUNT
            </div>

            {/* HEADLINE */}

            <h1 className="max-w-2xl text-[clamp(4rem,9vw,8rem)] font-black leading-[0.8] tracking-[-0.075em] text-[#003B73]">
              LET&apos;S
              <br />
              GO<span className="text-[#F5E900]">.</span>
            </h1>

            {/* DESCRIPTION */}

            <p className="mt-8 max-w-md text-sm leading-7 text-[#071A2F]/55 md:text-base">
              Create your DNGT account. Then choose how much $DNGT
              you want to buy and where we should send it.
            </p>

            {/* YELLOW STATEMENT */}

            <div className="mt-10 inline-flex rotate-[-2deg] bg-[#F5E900] px-5 py-4 shadow-[6px_6px_0_#003B73]">
              <div>
                <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/55">
                  THE SIMPLE VERSION
                </div>

                <div className="mt-1 text-sm font-black tracking-[-0.02em] text-[#003B73]">
                  BUY. GET $DNGT. WAIT.
                </div>
              </div>

              <Sparkles
                size={16}
                className="ml-4 mt-1 text-[#003B73]"
              />
            </div>

            {/* ACCOUNT NOTE */}

            <div className="mt-10 hidden border-l-2 border-[#003B73]/15 pl-4 md:block">
              <p className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/50">
                ONE ACCOUNT
              </p>

              <p className="mt-1 max-w-sm text-xs leading-5 text-[#071A2F]/40">
                Your account keeps your application, wallet and
                DNGT activity together.
              </p>
            </div>

          </div>

          {/* ========================================================
              SIGNUP CARD
          ======================================================== */}

          <div className="relative">

            {/* CARD LABEL */}

            <div className="absolute -top-3 right-5 z-10 rotate-[3deg] bg-[#F5E900] px-4 py-2 text-[8px] font-black tracking-[0.15em] text-[#003B73] shadow-[4px_4px_0_#003B73]">
              FIRST THINGS FIRST.
            </div>

            <div className="border-2 border-[#003B73] bg-white p-6 shadow-[12px_12px_0_#003B73] md:p-9">

              {/* HEADER */}

              <div className="mb-8">

                <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                  <span className="h-2 w-2 rounded-full bg-[#F5E900]" />

                  CREATE ACCOUNT
                </div>

                <h2 className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#003B73]">
                  JOIN DNGT.
                </h2>

                <p className="mt-2 text-xs leading-5 text-[#071A2F]/45">
                  Create your account to get started.
                </p>

              </div>

              {/* FORM */}

              <form
                onSubmit={handleSignup}
                className="space-y-5"
              >

                {/* FULL NAME */}

                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-[8px] font-black tracking-[0.16em] text-[#003B73]/55"
                  >
                    FULL NAME
                  </label>

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    required
                    className="h-14 w-full border-2 border-[#003B73]/10 bg-[#F4F4F0] px-4 text-sm text-[#071A2F] outline-none transition placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
                  />
                </div>

                {/* EMAIL */}

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-[8px] font-black tracking-[0.16em] text-[#003B73]/55"
                  >
                    EMAIL ADDRESS
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                    className="h-14 w-full border-2 border-[#003B73]/10 bg-[#F4F4F0] px-4 text-sm text-[#071A2F] outline-none transition placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
                  />
                </div>

                {/* REFERRAL CODE */}

                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label
                      htmlFor="referralCode"
                      className="block text-[8px] font-black tracking-[0.16em] text-[#003B73]/55"
                    >
                      REFERRAL CODE
                    </label>

                    <span className="text-[7px] font-black tracking-[0.12em] text-[#003B73]/30">
                      OPTIONAL
                    </span>
                  </div>

                  <input
                    id="referralCode"
                    name="referralCode"
                    type="text"
                    value={referralCode}
                    onChange={(event) =>
                      setReferralCode(
                        event.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9]/g, "")
                          .slice(0, 8),
                      )
                    }
                    autoComplete="off"
                    placeholder="ENTER CODE"
                    maxLength={8}
                    className="h-14 w-full border-2 border-[#003B73]/10 bg-[#F4F4F0] px-4 text-sm font-black uppercase tracking-[0.12em] text-[#071A2F] outline-none transition placeholder:font-normal placeholder:tracking-normal placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
                  />

                  <p className="mt-2 text-[7px] leading-4 text-[#071A2F]/35">
                    Have a referral link? Your code will be filled in automatically.
                  </p>
                </div>

                {/* PASSWORD */}

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-[8px] font-black tracking-[0.16em] text-[#003B73]/55"
                  >
                    PASSWORD
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Create a password"
                      required
                      minLength={8}
                      className="h-14 w-full border-2 border-[#003B73]/10 bg-[#F4F4F0] px-4 pr-12 text-sm text-[#071A2F] outline-none transition placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
                      className="absolute right-0 top-0 flex h-14 w-12 items-center justify-center text-[#003B73]/40 transition hover:text-[#003B73]"
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  <div className="mt-2 flex items-center gap-2 text-[8px] text-[#071A2F]/35">
                    <Check size={11} />
                    Minimum 8 characters
                  </div>
                </div>

                {/* CONFIRM PASSWORD */}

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
                      name="confirmPassword"
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      autoComplete="new-password"
                      placeholder="Confirm your password"
                      required
                      minLength={8}
                      className="h-14 w-full border-2 border-[#003B73]/10 bg-[#F4F4F0] px-4 pr-12 text-sm text-[#071A2F] outline-none transition placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(
                          (value) => !value,
                        )
                      }
                      className="absolute right-0 top-0 flex h-14 w-12 items-center justify-center text-[#003B73]/40 transition hover:text-[#003B73]"
                      aria-label={
                        showConfirmPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>

                {/* ERROR */}

                {error && (
                  <div className="border-2 border-red-500/20 bg-red-50 px-4 py-3 text-[9px] font-black tracking-[0.08em] text-red-600">
                    {error}
                  </div>
                )}

                {/* CREATE ACCOUNT BUTTON */}

                <button
                  type="submit"
                  disabled={loading}
                  className="group flex h-14 w-full items-center justify-center gap-3 bg-[#003B73] text-[9px] font-black tracking-[0.18em] text-white transition hover:bg-[#0057A8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2
                        size={15}
                        className="animate-spin"
                      />

                      CREATING ACCOUNT
                    </>
                  ) : (
                    <>
                      CREATE ACCOUNT

                      <ArrowRight
                        size={15}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>

              </form>

              {/* DIVIDER */}

              <div className="my-7 flex items-center gap-4">
                <div className="h-px flex-1 bg-[#003B73]/10" />

                <span className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/30">
                  OR
                </span>

                <div className="h-px flex-1 bg-[#003B73]/10" />
              </div>

              {/* LOGIN */}

              <div className="relative overflow-hidden border-2 border-[#003B73]/10 bg-[#F4F4F0] p-5">

                <div
                  className="absolute right-[-10px] top-[-18px] text-6xl font-black text-[#003B73]/[0.04]"
                  aria-hidden="true"
                >
                  →
                </div>

                <p className="relative text-[9px] font-black tracking-[0.08em] text-[#071A2F]/45">
                  ALREADY A MEMBER?
                </p>

                <Link
                  href="/login"
                  className="group relative mt-3 inline-flex items-center gap-2 text-[9px] font-black tracking-[0.14em] text-[#003B73]"
                >
                  LOGIN

                  <ArrowRight
                    size={13}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

              </div>

              {/* TERMS */}

              <p className="mt-7 text-center text-[8px] leading-4 text-[#071A2F]/30">
                By creating an account, you agree to the applicable
                DNGT account terms and privacy policy.
              </p>

            </div>

            {/* BOTTOM STICKER */}

            <div className="absolute -bottom-5 -left-4 rotate-[-4deg] bg-[#0057A8] px-4 py-3 text-[8px] font-black tracking-[0.14em] text-white shadow-[5px_5px_0_#F5E900]">
              LET&apos;S DO THIS.
            </div>

          </div>

        </div>
      </section>
    </main>
  );
}