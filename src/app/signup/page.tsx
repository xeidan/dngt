"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Check,
} from "lucide-react";

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);

    const fullName = String(form.get("fullName") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const confirmPassword = String(
      form.get("confirmPassword") || ""
    );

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

    // DEMO MODE
    // Supabase Auth will be connected here.
    setTimeout(() => {
      setLoading(false);
      window.location.href = "/dashboard";
    }, 800);
  }

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-[#071A2F]">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-8">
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

          <Link
            href="/"
            className="flex items-center gap-2 text-[9px] font-black tracking-[0.14em] text-[#003B73] transition hover:opacity-60"
          >
            BACK TO DNGT
            <ArrowRight size={13} />
          </Link>
        </div>
      </header>

      {/* SIGNUP */}
      <section className="flex min-h-[calc(100vh-76px)] items-center">
        <div className="mx-auto grid w-full max-w-[1180px] gap-12 px-5 py-14 md:grid-cols-[1fr_460px] md:px-8 md:py-20">
          {/* LEFT */}
          <div className="flex flex-col justify-center">
            <div className="mb-7 flex items-center gap-3 text-[9px] font-black tracking-[0.2em] text-[#003B73]">
              <span className="h-[2px] w-8 bg-[#F5E900]" />
              $DNGT MEME IPO
            </div>

            <h1 className="max-w-xl text-[clamp(3.5rem,8vw,7rem)] font-black leading-[0.84] tracking-[-0.06em] text-[#003B73]">
              GET
              <br />
              STARTED.
            </h1>

            <p className="mt-8 max-w-md text-sm leading-7 text-[#071A2F]/55">
              Create your DNGT account and get access to your application,
              allocation and account dashboard.
            </p>

            <div className="mt-10 border-l-2 border-[#F5E900] pl-5">
              <p className="text-[9px] font-black tracking-[0.16em] text-[#003B73]">
                THE INTERNET GETS AN IPO.
              </p>

              <p className="mt-2 max-w-sm text-xs leading-5 text-[#071A2F]/45">
                One account for your entire DNGT experience.
              </p>
            </div>
          </div>

          {/* SIGNUP CARD */}
          <div>
            <div className="border border-[#003B73]/10 bg-white p-7 shadow-[0_25px_80px_rgba(0,59,115,0.10)] md:p-10">
              <div className="mb-8">
                <div className="text-[9px] font-black tracking-[0.18em] text-[#003B73]/45">
                  CREATE ACCOUNT
                </div>

                <h2 className="mt-3 text-2xl font-black tracking-[-0.03em] text-[#003B73]">
                  JOIN DNGT
                </h2>

                <p className="mt-2 text-xs leading-5 text-[#071A2F]/45">
                  Create your account to continue.
                </p>
              </div>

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
                    className="h-14 w-full border border-[#003B73]/15 bg-[#F4F4F0] px-4 text-sm text-[#071A2F] outline-none transition placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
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
                    className="h-14 w-full border border-[#003B73]/15 bg-[#F4F4F0] px-4 text-sm text-[#071A2F] outline-none transition placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
                  />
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
                      className="h-14 w-full border border-[#003B73]/15 bg-[#F4F4F0] px-4 pr-12 text-sm text-[#071A2F] outline-none transition placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
                      className="absolute right-0 top-0 flex h-14 w-12 items-center justify-center text-[#003B73]/45 transition hover:text-[#003B73]"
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
                      className="h-14 w-full border border-[#003B73]/15 bg-[#F4F4F0] px-4 pr-12 text-sm text-[#071A2F] outline-none transition placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(
                          (value) => !value
                        )
                      }
                      className="absolute right-0 top-0 flex h-14 w-12 items-center justify-center text-[#003B73]/45 transition hover:text-[#003B73]"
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
                  <div className="border border-red-500/20 bg-red-50 px-4 py-3 text-[9px] font-black tracking-[0.08em] text-red-600">
                    {error}
                  </div>
                )}

                {/* CREATE ACCOUNT */}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-14 w-full items-center justify-center gap-3 bg-[#003B73] text-[9px] font-black tracking-[0.16em] text-white transition hover:bg-[#0057A8] disabled:cursor-not-allowed disabled:opacity-60"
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
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </form>

              {/* LOGIN */}
              <div className="mt-7 border border-[#003B73]/10 bg-[#F4F4F0] p-5 text-center">
                <p className="text-[9px] font-black tracking-[0.08em] text-[#071A2F]/45">
                  ALREADY HAVE AN ACCOUNT?
                </p>

                <Link
                  href="/login"
                  className="mt-3 inline-flex items-center gap-2 text-[9px] font-black tracking-[0.14em] text-[#003B73] transition hover:text-[#0057A8]"
                >
                  LOGIN
                  <ArrowRight size={13} />
                </Link>
              </div>

              <p className="mt-7 text-center text-[8px] leading-4 text-[#071A2F]/30">
                By creating an account, you agree to the applicable
                DNGT account terms and privacy policy.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}