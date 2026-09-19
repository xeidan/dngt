"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="min-h-screen bg-[#F7F7F2] text-[#003B73]">
      <header className="border-b border-[#003B73]/10 bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:px-8">
          <Link href="/">
            <img
              src="/dngt-header-logo.png"
              alt="DNGT"
              className="h-9 w-auto"
            />
          </Link>

          <div className="flex items-center gap-2 text-[9px] font-black tracking-[0.18em] text-[#003B73]/40">
            <Lock size={13} />
            ADMIN ACCESS
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-5 py-16">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <div className="mb-5 flex items-center gap-3 text-[9px] font-black tracking-[0.22em] text-[#0057A8]">
              <span className="h-[2px] w-8 bg-[#F5E900]" />
              DNGT CONTROL CENTRE
            </div>

            <h1 className="text-5xl font-black leading-[0.9] tracking-[-0.055em]">
              ADMIN
              <br />
              LOGIN.
            </h1>

            <p className="mt-5 text-sm leading-6 text-[#003B73]/55">
              Sign in to access the DNGT administrative control centre.
            </p>
          </div>

          <div className="border border-[#003B73]/10 bg-white p-6 md:p-8">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                window.location.href = "/admin";
              }}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-[9px] font-black tracking-[0.16em] text-[#003B73]/55">
                  ADMIN EMAIL
                </label>

                <input
                  type="email"
                  placeholder="admin@dngt.xyz"
                  className="h-13 w-full border border-[#003B73]/15 bg-[#F7F7F2] px-4 text-sm font-medium outline-none transition placeholder:text-[#003B73]/25 focus:border-[#0057A8]"
                />
              </div>

              <div>
                <label className="mb-2 block text-[9px] font-black tracking-[0.16em] text-[#003B73]/55">
                  PASSWORD
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    className="h-13 w-full border border-[#003B73]/15 bg-[#F7F7F2] px-4 pr-12 text-sm font-medium outline-none transition placeholder:text-[#003B73]/25 focus:border-[#0057A8]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 top-0 flex h-13 w-12 items-center justify-center text-[#003B73]/40 hover:text-[#003B73]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-[9px] font-black tracking-[0.12em] text-[#003B73]/40">
                  <input type="checkbox" className="accent-[#003B73]" />
                  REMEMBER ME
                </label>

                <button
                  type="button"
                  className="text-[9px] font-black tracking-[0.12em] text-[#0057A8] hover:underline"
                >
                  RESET ACCESS
                </button>
              </div>

              <button
                type="submit"
                className="flex h-14 w-full items-center justify-center bg-[#003B73] text-[10px] font-black tracking-[0.18em] text-white transition hover:bg-[#0057A8]"
              >
                ENTER CONTROL CENTRE
              </button>
            </form>

            <div className="mt-6 border-t border-[#003B73]/10 pt-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 h-2 w-2 shrink-0 bg-[#F5E900]" />

                <p className="text-[10px] leading-5 text-[#003B73]/45">
                  Demo access only. Authentication and role-based access
                  control will be connected before production.
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/"
            className="mt-6 flex items-center justify-center gap-2 text-[9px] font-black tracking-[0.15em] text-[#003B73]/40 hover:text-[#003B73]"
          >
            <ArrowLeft size={13} />
            RETURN TO DNGT
          </Link>
        </div>
      </div>
    </main>
  );
}