"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [checkingSession, setCheckingSession] =
    useState(true);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [nextPath, setNextPath] =
    useState("/dashboard");

  /*
   * ============================================================
   * READ REDIRECT + STATUS MESSAGES
   * ============================================================
   *
   * Examples:
   *
   * /login
   * /login?next=/tokenomics
   * /login?next=/dashboard/airdrop
   * /login?signup=success
   * /login?verified=success
   *
   * We only allow internal paths for `next`.
   */

  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search,
    );

    const requestedPath =
      params.get("next");

    const safePath =
      requestedPath &&
      requestedPath.startsWith("/") &&
      !requestedPath.startsWith("//")
        ? requestedPath
        : "/dashboard";

    setNextPath(safePath);

    if (params.get("signup") === "success") {
      setMessage(
        "ACCOUNT CREATED. CHECK YOUR EMAIL TO VERIFY YOUR ACCOUNT.",
      );
    }

    if (params.get("verified") === "success") {
      setMessage(
        "EMAIL VERIFIED. YOU CAN NOW LOG IN.",
      );
    }
  }, []);

  /*
   * ============================================================
   * EXISTING SESSION
   * ============================================================
   *
   * If the user is already authenticated, don't show the
   * login form again.
   */

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (session?.user) {
        router.replace(nextPath);
        return;
      }

      setCheckingSession(false);
    }

    checkSession();

    return () => {
      mounted = false;
    };
  }, [
    nextPath,
    router,
    supabase,
  ]);

  /*
   * ============================================================
   * LOGIN
   * ============================================================
   */

  async function handleLogin(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    const form = new FormData(
      event.currentTarget,
    );

    const email = String(
      form.get("email") || "",
    )
      .trim()
      .toLowerCase();

    const password = String(
      form.get("password") || "",
    );

    if (!email || !password) {
      setError(
        "ENTER YOUR EMAIL AND PASSWORD.",
      );
      setLoading(false);
      return;
    }

    try {
      const {
        data,
        error: loginError,
      } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) {
        const errorMessage =
          loginError.message.toLowerCase();

        if (
          errorMessage.includes(
            "email not confirmed",
          ) ||
          errorMessage.includes(
            "email_not_confirmed",
          )
        ) {
          setError(
            "PLEASE VERIFY YOUR EMAIL BEFORE LOGGING IN.",
          );
        } else if (
          errorMessage.includes(
            "invalid login credentials",
          )
        ) {
          setError(
            "INCORRECT EMAIL OR PASSWORD.",
          );
        } else {
          setError(
            loginError.message.toUpperCase(),
          );
        }

        setLoading(false);
        return;
      }

      if (!data.user) {
        setError(
          "LOGIN COULD NOT BE COMPLETED.",
        );
        setLoading(false);
        return;
      }

      /*
       * IMPORTANT:
       * Return the user to the page they originally
       * requested instead of always forcing /dashboard.
       *
       * Example:
       *
       * /login?next=/tokenomics
       *          ↓
       *       successful login
       *          ↓
       * /tokenomics
       */

      router.replace(nextPath);
    } catch {
      setError(
        "SOMETHING WENT WRONG. PLEASE TRY AGAIN.",
      );

      setLoading(false);
    }
  }

  /*
   * ============================================================
   * CREATE ACCOUNT LINK
   * ============================================================
   *
   * Preserve the requested destination when moving from
   * Login → Signup.
   */

  const signupHref =
    nextPath !== "/dashboard"
      ? `/signup?next=${encodeURIComponent(
          nextPath,
        )}`
      : "/signup";

  /*
   * ============================================================
   * SESSION CHECK
   * ============================================================
   */

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F4F0] text-[#003B73]">
        <div className="flex items-center gap-3">
          <Loader2
            size={18}
            className="animate-spin"
          />

          <span className="text-[9px] font-black tracking-[0.18em]">
            CHECKING ACCOUNT
          </span>
        </div>
      </main>
    );
  }

  /*
   * ============================================================
   * PAGE
   * ============================================================
   */

  return (
    <main className="min-h-screen overflow-hidden bg-[#F4F4F0] text-[#071A2F]">

      {/* ==========================================================
          AUTH NAV
      ========================================================== */}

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


      {/* ==========================================================
          LOGIN EXPERIENCE
      ========================================================== */}

      <section className="relative min-h-[calc(100vh-76px)] overflow-hidden">

        {/* BACKGROUND */}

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
          $
        </div>


        <div className="relative mx-auto grid min-h-[calc(100vh-76px)] w-full max-w-[1280px] items-center gap-12 px-5 py-12 md:grid-cols-[1fr_480px] md:px-8 md:py-16 lg:gap-20">

          {/* ========================================================
              LEFT
          ======================================================== */}

          <div className="relative">

            <div className="mb-7 flex items-center gap-3 text-[9px] font-black tracking-[0.2em] text-[#003B73]">
              <span className="h-[3px] w-8 bg-[#F5E900]" />

              DNGT ACCOUNT
            </div>


            <h1 className="max-w-2xl text-[clamp(4rem,9vw,8rem)] font-black leading-[0.8] tracking-[-0.075em] text-[#003B73]">
              WELCOME
              <br />
              BACK
              <span className="text-[#F5E900]">
                .
              </span>
            </h1>


            <p className="mt-8 max-w-md text-sm leading-7 text-[#071A2F]/55 md:text-base">
              Your $DNGT account is where you
              manage your application, wallet and
              everything connected to your Meme IPO
              journey.
            </p>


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


            <div className="mt-8 border-l-2 border-[#003B73]/15 pl-4 md:hidden">

              <p className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/50">
                DNGT ACCOUNT ACCESS
              </p>

              <p className="mt-1 text-xs leading-5 text-[#071A2F]/40">
                Sign in to continue.
              </p>

            </div>

          </div>


          {/* ========================================================
              LOGIN CARD
          ======================================================== */}

          <div className="relative">

            <div className="absolute -top-3 right-5 z-10 rotate-[3deg] bg-[#F5E900] px-4 py-2 text-[8px] font-black tracking-[0.15em] text-[#003B73] shadow-[4px_4px_0_#003B73]">
              ACCOUNT ACCESS
            </div>


            <div className="border-2 border-[#003B73] bg-white p-6 shadow-[12px_12px_0_#003B73] md:p-9">

              {/* HEADER */}

              <div className="mb-8">

                <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">

                  <span className="h-2 w-2 rounded-full bg-[#F5E900]" />

                  MEMBER LOGIN

                </div>

                <h2 className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#003B73]">
                  SIGN IN.
                </h2>

                <p className="mt-2 text-xs leading-5 text-[#071A2F]/45">
                  Enter your details and get back in.
                </p>

              </div>


              {/* FORM */}

              <form
                onSubmit={handleLogin}
                className="space-y-5"
              >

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


                {/* PASSWORD */}

                <div>

                  <div className="mb-2 flex items-center justify-between">

                    <label
                      htmlFor="password"
                      className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/55"
                    >
                      PASSWORD
                    </label>

                    <Link
                      href="/auth/forgot-password"
                      className="text-[8px] font-black tracking-[0.1em] text-[#003B73] transition hover:text-[#0057A8]"
                    >
                      FORGOT PASSWORD?
                    </Link>

                  </div>


                  <div className="relative">

                    <input
                      id="password"
                      name="password"
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      required
                      className="h-14 w-full border-2 border-[#003B73]/10 bg-[#F4F4F0] px-4 pr-12 text-sm text-[#071A2F] outline-none transition placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          (value) => !value,
                        )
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

                </div>


                {/* SUCCESS / INFO */}

                {message && (
                  <div className="border-2 border-[#0057A8]/15 bg-[#0057A8]/5 px-4 py-3 text-[9px] font-black leading-5 tracking-[0.06em] text-[#0057A8]">
                    {message}
                  </div>
                )}


                {/* ERROR */}

                {error && (
                  <div className="border-2 border-red-500/20 bg-red-50 px-4 py-3 text-[9px] font-black leading-5 tracking-[0.06em] text-red-600">
                    {error}
                  </div>
                )}


                {/* LOGIN */}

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

                      SIGNING IN
                    </>
                  ) : (
                    <>
                      LOGIN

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


              {/* SIGN UP */}

              <div className="relative overflow-hidden border-2 border-[#003B73]/10 bg-[#F4F4F0] p-5">

                <div
                  className="absolute right-[-10px] top-[-18px] text-6xl font-black text-[#003B73]/[0.04]"
                  aria-hidden="true"
                >
                  +
                </div>

                <p className="relative text-[9px] font-black tracking-[0.08em] text-[#071A2F]/45">
                  NEW HERE?
                </p>

                <Link
                  href={signupHref}
                  className="group relative mt-3 inline-flex items-center gap-2 text-[9px] font-black tracking-[0.14em] text-[#003B73]"
                >
                  CREATE ACCOUNT

                  <ArrowRight
                    size={13}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

              </div>


              {/* TERMS */}

              <p className="mt-7 text-center text-[8px] leading-4 text-[#071A2F]/30">
                By continuing, you agree to the applicable
                DNGT account terms and privacy policy.
              </p>

            </div>


            {/* STICKER */}

            <div className="absolute -bottom-5 -left-4 rotate-[-4deg] bg-[#0057A8] px-4 py-3 text-[8px] font-black tracking-[0.14em] text-white shadow-[5px_5px_0_#F5E900]">
              INTERNET PEOPLE ONLY.
            </div>

          </div>

        </div>

      </section>

    </main>
  );
}