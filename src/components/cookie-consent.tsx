"use client";

import { useEffect, useState } from "react";

type CookiePreferences = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
};

const STORAGE_KEY = "dngt-cookie-preferences";

const DEFAULT_PREFERENCES: CookiePreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
};

export default function CookieConsent() {
  const [preferences, setPreferences] =
    useState<CookiePreferences | null>(null);

  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  /* ============================================================
     LOAD SAVED COOKIE PREFERENCES
  ============================================================ */

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        setPreferences({
          necessary: true,
          analytics: Boolean(parsed.analytics),
          marketing: Boolean(parsed.marketing),
        });
      } catch {
        localStorage.removeItem(STORAGE_KEY);
        setPreferences(DEFAULT_PREFERENCES);
        setShowBanner(true);
      }
    } else {
      setPreferences(DEFAULT_PREFERENCES);
      setShowBanner(true);
    }
  }, []);

  /* ============================================================
     FOOTER → COOKIE PREFERENCES
  ============================================================ */

  useEffect(() => {
    const openPreferences = () => {
      setPreferences((current) => current ?? DEFAULT_PREFERENCES);
      setShowBanner(false);
      setShowSettings(true);
    };

    window.addEventListener(
      "open-cookie-preferences",
      openPreferences
    );

    return () => {
      window.removeEventListener(
        "open-cookie-preferences",
        openPreferences
      );
    };
  }, []);

  /* ============================================================
     SAVE
  ============================================================ */

  function savePreferences(next: CookiePreferences) {
    const cleanPreferences: CookiePreferences = {
      necessary: true,
      analytics: Boolean(next.analytics),
      marketing: Boolean(next.marketing),
    };

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(cleanPreferences)
    );

    setPreferences(cleanPreferences);
    setShowBanner(false);
    setShowSettings(false);
  }

  /* ============================================================
     ACCEPT ALL
  ============================================================ */

  function acceptAll() {
    savePreferences({
      necessary: true,
      analytics: true,
      marketing: true,
    });
  }

  /* ============================================================
     REJECT OPTIONAL
  ============================================================ */

  function rejectOptional() {
    savePreferences({
      necessary: true,
      analytics: false,
      marketing: false,
    });
  }

  /* ============================================================
     OPEN SETTINGS
  ============================================================ */

  function openSettings() {
    setPreferences((current) => current ?? DEFAULT_PREFERENCES);
    setShowBanner(false);
    setShowSettings(true);
  }

  return (
    <>
      {/* ============================================================
          COOKIE BANNER
      ============================================================ */}

      {showBanner && (
        <div className="fixed inset-x-0 bottom-0 z-[100] border-t-2 border-[#003B73] bg-white text-[#003B73] shadow-2xl">

          <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-5 md:flex-row md:items-center md:justify-between md:px-8">

            <div className="max-w-3xl">

              <p className="mb-1 text-xs font-black uppercase tracking-[0.18em]">
                COOKIE PREFERENCES
              </p>

              <p className="text-sm leading-6 text-[#003B73]/75">
                We use necessary cookies to make DNGT work.
                Optional analytics and marketing cookies help us
                understand usage and improve the experience.
              </p>

            </div>

            <div className="flex shrink-0 flex-wrap gap-2">

              <button
                type="button"
                onClick={rejectOptional}
                className="border border-[#003B73] px-4 py-3 text-xs font-black uppercase tracking-wide transition hover:bg-[#003B73] hover:text-white"
              >
                Reject Optional
              </button>

              <button
                type="button"
                onClick={openSettings}
                className="border border-[#003B73] px-4 py-3 text-xs font-black uppercase tracking-wide transition hover:bg-[#003B73] hover:text-white"
              >
                Preferences
              </button>

              <button
                type="button"
                onClick={acceptAll}
                className="bg-[#F5E900] px-4 py-3 text-xs font-black uppercase tracking-wide transition hover:bg-[#003B73] hover:text-white"
              >
                Accept All
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ============================================================
          COOKIE SETTINGS MODAL
      ============================================================ */}

      {showSettings && (
        <div
          className="fixed inset-0 z-[110] flex items-end justify-center bg-[#003B73]/60 p-4 md:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-preferences-title"
        >

          <div className="w-full max-w-lg border-2 border-[#003B73] bg-white text-[#003B73] shadow-2xl">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-[#003B73]/15 px-6 py-5">

              <div>

                <p className="text-xs font-black uppercase tracking-[0.18em]">
                  PRIVACY
                </p>

                <h2
                  id="cookie-preferences-title"
                  className="mt-1 text-2xl font-black uppercase tracking-tight"
                >
                  Cookie Preferences
                </h2>

              </div>

              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="text-2xl font-bold leading-none"
                aria-label="Close cookie preferences"
              >
                ×
              </button>

            </div>

            {/* OPTIONS */}

            <div className="divide-y divide-[#003B73]/10">

              {/* NECESSARY */}

              <div className="flex items-center justify-between gap-6 px-6 py-5">

                <div>

                  <h3 className="font-black uppercase">
                    Necessary
                  </h3>

                  <p className="mt-1 text-sm leading-5 text-[#003B73]/65">
                    Required for the website to function.
                  </p>

                </div>

                <span className="shrink-0 text-xs font-black uppercase">
                  Always on
                </span>

              </div>

              {/* ANALYTICS */}

              <div className="flex items-center justify-between gap-6 px-6 py-5">

                <div>

                  <h3 className="font-black uppercase">
                    Analytics
                  </h3>

                  <p className="mt-1 text-sm leading-5 text-[#003B73]/65">
                    Helps us understand how visitors use the site.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    setPreferences((current) => ({
                      necessary: true,
                      analytics: !(current?.analytics ?? false),
                      marketing: current?.marketing ?? false,
                    }))
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    preferences?.analytics
                      ? "bg-[#003B73]"
                      : "bg-[#003B73]/20"
                  }`}
                  aria-label="Toggle analytics cookies"
                  aria-pressed={preferences?.analytics ?? false}
                >

                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                      preferences?.analytics
                        ? "left-6"
                        : "left-1"
                    }`}
                  />

                </button>

              </div>

              {/* MARKETING */}

              <div className="flex items-center justify-between gap-6 px-6 py-5">

                <div>

                  <h3 className="font-black uppercase">
                    Marketing
                  </h3>

                  <p className="mt-1 text-sm leading-5 text-[#003B73]/65">
                    Used for relevant communications and advertising.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    setPreferences((current) => ({
                      necessary: true,
                      analytics: current?.analytics ?? false,
                      marketing: !(current?.marketing ?? false),
                    }))
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    preferences?.marketing
                      ? "bg-[#003B73]"
                      : "bg-[#003B73]/20"
                  }`}
                  aria-label="Toggle marketing cookies"
                  aria-pressed={preferences?.marketing ?? false}
                >

                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                      preferences?.marketing
                        ? "left-6"
                        : "left-1"
                    }`}
                  />

                </button>

              </div>

            </div>

            {/* FOOTER */}

            <div className="flex gap-2 border-t border-[#003B73]/15 p-5">

              <button
                type="button"
                onClick={rejectOptional}
                className="flex-1 border border-[#003B73] px-4 py-3 text-xs font-black uppercase transition hover:bg-[#003B73] hover:text-white"
              >
                Reject Optional
              </button>

              <button
                type="button"
                onClick={() =>
                  savePreferences(
                    preferences ?? DEFAULT_PREFERENCES
                  )
                }
                className="flex-1 bg-[#F5E900] px-4 py-3 text-xs font-black uppercase transition hover:bg-[#003B73] hover:text-white"
              >
                Save Preferences
              </button>

            </div>

          </div>

        </div>
      )}
    </>
  );
}