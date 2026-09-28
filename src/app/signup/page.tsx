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
  Check,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
  Wallet,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();

  const supabase = useMemo(
    () => createClient(),
    [],
  );


  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [checkingSession, setCheckingSession] =
    useState(true);

  const [error, setError] =
    useState("");

  const [referralUsername, setReferralUsername] =
    useState("");

  const [nextPath, setNextPath] =
    useState("/dashboard");

  /*
   * ============================================================
   * READ URL PARAMETERS
   * ============================================================
   *
   * Supported:
   *
   * /signup
   * /signup?next=/tokenomics
   * /signup?ref=daniel
   *
   * Public referral URLs will eventually use:
   *
   * /@daniel
   *
   * which will redirect here with:
   *
   * /signup?ref=daniel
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

    const ref =
      params.get("ref");

    if (ref) {
      const cleanRef = ref
        .trim()
        .replace(/^@/, "")
        .toLowerCase();

      setReferralUsername(cleanRef);
    }
  }, []);

  /*
   * ============================================================
   * EXISTING SESSION
   * ============================================================
   */

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (session?.user) {
        if (session.user.email_confirmed_at) {
          router.replace(nextPath);
          return;
        }

        await supabase.auth.signOut();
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
   * SIGNUP
   * ============================================================
   */

  async function handleSignup(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setLoading(true);

    const form = new FormData(
      event.currentTarget,
    );

    const username = String(
      form.get("username") || "",
    ).trim();

    const email = String(
      form.get("email") || "",
    )
      .trim()
      .toLowerCase();

    const password = String(
      form.get("password") || "",
    );

    const confirmPassword = String(
      form.get("confirmPassword") || "",
    );

    const normalizedUsername =
      username.toLowerCase();

    /*
     * ==========================================================
     * BASIC VALIDATION
     * ==========================================================
     */

    if (
      !username ||
      !email ||
      !password ||
      !confirmPassword
    ) {
      setError(
        "PLEASE COMPLETE ALL FIELDS.",
      );
      setLoading(false);
      return;
    }

    /*
     * USERNAME
     */

    if (
      !/^[A-Za-z][A-Za-z0-9_]{2,19}$/.test(
        username,
      )
    ) {
      setError(
        "USERNAME MUST BE 3-20 CHARACTERS, START WITH A LETTER, AND USE ONLY LETTERS, NUMBERS OR UNDERSCORES.",
      );
      setLoading(false);
      return;
    }


    /*
     * PASSWORD
     */

    if (password.length < 8) {
      setError(
        "PASSWORD MUST BE AT LEAST 8 CHARACTERS.",
      );
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError(
        "PASSWORDS DO NOT MATCH.",
      );
      setLoading(false);
      return;
    }

    /*
     * ==========================================================
     * USERNAME AVAILABILITY
     * ==========================================================
     *
     * This is only a UX check.
     *
     * The unique database index remains the final protection
     * against two users attempting to claim the same username
     * simultaneously.
     */

    const {
      data: usernameAvailable,
      error: usernameCheckError,
    } = await supabase.rpc(
      "is_username_available",
      {
        input: normalizedUsername,
      },
    );

    if (
      usernameCheckError ||
      usernameAvailable !== true
    ) {
      setError(
        "THAT USERNAME IS NOT AVAILABLE.",
      );
      setLoading(false);
      return;
    }

    /*
     * ==========================================================
     * EMAIL VERIFICATION CALLBACK
     * ==========================================================
     */

    const callbackUrl =
      new URL(
        "/auth/callback",
        window.location.origin,
      );

    callbackUrl.searchParams.set(
      "next",
      nextPath,
    );

    try {
      /*
        * ========================================================
        * CREATE SUPABASE ACCOUNT
        * ========================================================
        *
        * The database trigger handle_new_user()
        * consumes:
        *
        * username
        * referral_username
        *
        * and creates:
        *
        * profile
        * token balance
        *
        * Wallet connection happens separately after signup.
        */

      const { data, error: signupError } =
        await supabase.auth.signUp({
          email,
          password,

          options: {
            data: {
              username,
              referral_username: referralUsername || null,
            },

            emailRedirectTo: callbackUrl.toString(),
          },
        });

      /*
       * ========================================================
       * SIGNUP ERROR
       * ========================================================
       */

      if (signupError) {
        const message =
          signupError.message.toLowerCase();

        if (
          message.includes(
            "already registered",
          ) ||
          message.includes(
            "already been registered",
          ) ||
          message.includes(
            "user already exists",
          )
        ) {
          setError(
            "AN ACCOUNT WITH THIS EMAIL ALREADY EXISTS. TRY LOGGING IN.",
          );
        } else if (
          message.includes(
            "username is already taken",
          )
        ) {
          setError(
            "THAT USERNAME IS ALREADY TAKEN.",
          );
        } else if (
          message.includes(
            "username is reserved",
          )
        ) {
          setError(
            "THAT USERNAME IS RESERVED.",
          );
        } else if (
          message.includes(
            "wallet",
          ) &&
          message.includes(
            "already",
          )
        ) {
          setError(
            "THIS WALLET IS ALREADY CONNECTED TO AN ACCOUNT.",
          );
        } else {
          setError(
            signupError.message.toUpperCase(),
          );
        }

        setLoading(false);
        return;
      }

      /*
       * ========================================================
       * EMAIL CONFIRMATION ENABLED
       * ========================================================
       */

      if (
        data.user &&
        !data.session
      ) {
        const loginParams =
          new URLSearchParams();

        loginParams.set(
          "signup",
          "success",
        );

        loginParams.set(
          "next",
          nextPath,
        );

        router.replace(
          `/login?${loginParams.toString()}`,
        );

        return;
      }

      /*
       * ========================================================
       * EMAIL CONFIRMATION DISABLED
       * ========================================================
       */

      if (
        data.user &&
        data.session
      ) {
        if (data.user.email_confirmed_at) {
          router.replace(nextPath);
          return;
        }

        await supabase.auth.signOut();

        const loginParams = new URLSearchParams();
        loginParams.set("signup", "success");
        loginParams.set("next", nextPath);

        router.replace(
          `/login?${loginParams.toString()}`,
        );
        return;
      }

      setError(
        "ACCOUNT COULD NOT BE CREATED.",
      );

      setLoading(false);
    } catch (signupException) {
      console.error(
        "DNGT SIGNUP ERROR:",
        signupException,
      );

      setError(
        "SOMETHING WENT WRONG. PLEASE TRY AGAIN.",
      );

      setLoading(false);
    }
  }

  /*
   * ============================================================
   * LOGIN LINK
   * ============================================================
   */

  const loginHref =
    nextPath !== "/dashboard"
      ? `/login?next=${encodeURIComponent(
          nextPath,
        )}`
      : "/login";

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

  return (
    <main className="min-h-screen overflow-hidden bg-[#F4F4F0] text-[#071A2F]">

      {/* ========================================================
          AUTH NAVIGATION
      ======================================================== */}

      <header className="sticky top-0 z-50 border-b border-[#003B73]/10 bg-white/95 backdrop-blur-xl">

        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-8">

          <Link
            href="/"
            className="flex shrink-0 items-center"
          >
            <Image
              src="/logo-1.png"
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


      {/* ========================================================
          SIGNUP EXPERIENCE
      ======================================================== */}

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
          +
        </div>


        <div className="relative mx-auto grid min-h-[calc(100vh-76px)] w-full max-w-[1280px] items-center gap-12 px-5 py-12 md:grid-cols-[1fr_480px] md:px-8 md:py-16 lg:gap-20">

          {/* ======================================================
              LEFT
          ====================================================== */}

          <div className="relative">

            <div className="mb-7 flex items-center gap-3 text-[9px] font-black tracking-[0.2em] text-[#003B73]">

              <span className="h-[3px] w-8 bg-[#F5E900]" />

              DNGT ACCOUNT

            </div>


            <h1 className="max-w-2xl text-[clamp(4rem,9vw,8rem)] font-black leading-[0.8] tracking-[-0.075em] text-[#003B73]">

              LET&apos;S
              <br />

              GO

              <span className="text-[#F5E900]">
                .
              </span>

            </h1>


            <p className="mt-8 max-w-md text-sm leading-7 text-[#071A2F]/55 md:text-base">
              Create your DNGT account, verify your email
              and connect your wallet when you are ready.
            </p>


            <div className="mt-10 inline-flex rotate-[-2deg] bg-[#F5E900] px-5 py-4 shadow-[6px_6px_0_#003B73]">

              <div>

                <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/55">
                  THE SIMPLE VERSION
                </div>

                <div className="mt-1 text-sm font-black tracking-[-0.02em] text-[#003B73]">
                  JOIN. CONNECT. BUILD.
                </div>

              </div>

              <Sparkles
                size={16}
                className="ml-4 mt-1 text-[#003B73]"
              />

            </div>


            <div className="mt-10 hidden border-l-2 border-[#003B73]/15 pl-4 md:block">

              <p className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/50">
                ONE ACCOUNT
              </p>

              <p className="mt-1 max-w-sm text-xs leading-5 text-[#071A2F]/40">
                Your username, wallet and DNGT
                activity stay connected to one account.
              </p>

            </div>

          </div>


          {/* ======================================================
              SIGNUP CARD
          ====================================================== */}

          <div className="relative">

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
                  Choose your username and create your account.
                </p>

              </div>


              {/* FORM */}

              <form
                onSubmit={handleSignup}
                className="space-y-5"
              >

                {/* USERNAME */}

                <div>

                  <label
                    htmlFor="username"
                    className="mb-2 block text-[8px] font-black tracking-[0.16em] text-[#003B73]/55"
                  >
                    USERNAME
                  </label>

                  <div className="relative">

                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-[#003B73]/35">
                      @
                    </span>

                    <input
                      id="username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      placeholder="yourusername"
                      required
                      minLength={3}
                      maxLength={20}
                      autoCapitalize="none"
                      spellCheck={false}
                      className="h-14 w-full border-2 border-[#003B73]/10 bg-[#F4F4F0] pl-9 pr-4 text-sm text-[#071A2F] outline-none transition placeholder:text-[#071A2F]/25 focus:border-[#003B73] focus:bg-white"
                    />

                  </div>

                  <p className="mt-2 text-[7px] leading-4 text-[#071A2F]/35">
                    3–20 characters. Letters, numbers and underscores.
                  </p>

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


                {/* REFERRAL */}

                {referralUsername && (
                  <div className="border-2 border-[#F5E900] bg-[#F5E900]/20 p-4">

                    <p className="text-[8px] font-black tracking-[0.16em] text-[#003B73]/55">
                      REFERRED BY
                    </p>

                    <p className="mt-1 text-sm font-black text-[#003B73]">
                      @{referralUsername}
                    </p>

                  </div>
                )}


                {/* WALLET */}

                <div>

                  <label className="mb-2 block text-[8px] font-black tracking-[0.16em] text-[#003B73]/55">
                    WALLET
                  </label>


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
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      autoComplete="new-password"
                      placeholder="Create a password"
                      required
                      minLength={8}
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
                  <div className="border-2 border-red-500/20 bg-red-50 px-4 py-3 text-[9px] font-black leading-5 tracking-[0.06em] text-red-600">
                    {error}
                  </div>
                )}


                {/* CREATE ACCOUNT */}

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
                  href={loginHref}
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
                By creating an account, you agree to
                the applicable DNGT account terms and
                privacy policy.
              </p>

            </div>


            {/* STICKER */}

            <div className="absolute -bottom-5 -left-4 rotate-[-4deg] bg-[#0057A8] px-4 py-3 text-[8px] font-black tracking-[0.14em] text-white shadow-[5px_5px_0_#F5E900]">
              LET&apos;S DO THIS.
            </div>

          </div>

        </div>

      </section>

    </main>
  );
}