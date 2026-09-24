"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Sparkles,
  Trophy,
} from "lucide-react";

import SiteHeader from "@/components/site/site-header";
import { createClient } from "@/lib/supabase/client";

type Mission = {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  reward_chairs: number;
  verification_type: string;
  requirements: Record<string, unknown>;
  repeatable: boolean;
  starts_at: string | null;
  ends_at: string | null;
};

type Completion = {
  mission_id: string;
  status:
    | "PENDING"
    | "COMPLETED"
    | "FAILED"
    | "REVOKED";
  completed_at: string | null;
};

type MissionProgress = {
  mission_id: string;
  mission_code: string;
  current_value: number;
  target_value: number;
  progress_percent: number;
};

const filters = [
  {
    key: "ALL",
    label: "ALL",
  },
  {
    key: "ACCOUNT",
    label: "ACCOUNT",
  },
  {
    key: "HOLDER",
    label: "HOLDER",
  },
  {
    key: "REFERRAL",
    label: "REFERRALS",
  },
  {
    key: "COMMUNITY",
    label: "COMMUNITY",
  },
];

function categoryLabel(category: string) {
  switch (category) {
    case "REFERRAL":
      return "CREW";

    case "HOLDER":
      return "HOLDER";

    case "ACCOUNT":
      return "ACCOUNT";

    case "COMMUNITY":
      return "COMMUNITY";

    case "DAILY":
      return "DAILY";

    case "SPECIAL":
      return "SPECIAL";

    default:
      return category;
  }
}

function progressLabel(
  verificationType: string,
) {
  switch (verificationType) {
    case "REFERRAL":
      return "REFERRALS";

    case "PURCHASE":
      return "PURCHASE";

    case "WALLET":
      return "CONNECTED";

    default:
      return "PROGRESS";
  }
}

function getMissionErrorMessage(message: string) {
  const normalized = message.toLowerCase();

  if (normalized.includes("wallet")) {
    return "Connect your wallet before completing this mission.";
  }

  if (normalized.includes("purchase")) {
    return "You need to make the required DNGT purchase before completing this mission.";
  }

  if (normalized.includes("referral")) {
    return "You have not met the referral requirement for this mission yet.";
  }

  if (normalized.includes("mission_requires_manual_verification")) {
    return "This mission requires manual verification.";
  }

  return message || "You have not met the requirements for this mission yet.";
}

export default function MissionsPage() {
  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const [missions, setMissions] = useState<
    Mission[]
  >([]);

  const [completions, setCompletions] =
    useState<Completion[]>([]);

  const [progress, setProgress] =
    useState<MissionProgress[]>([]);

  const [chairs, setChairs] = useState(0);

  const [loading, setLoading] =
    useState(true);

  const [completing, setCompleting] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState<string | null>(null);

  const [missionErrors, setMissionErrors] =
    useState<Record<string, string>>({});

  const [filter, setFilter] =
    useState("ALL");

  async function loadPage() {
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const now =
        new Date().toISOString();

      const [
        {
          data: missionData,
          error: missionError,
        },
        {
          data: completionData,
          error: completionError,
        },
        {
          data: chairData,
          error: chairError,
        },
        {
          data: progressData,
          error: progressError,
        },
      ] = await Promise.all([
        /*
          MISSIONS
        */
        supabase
          .from("missions")
          .select(
            `
              id,
              code,
              title,
              description,
              category,
              reward_chairs,
              verification_type,
              requirements,
              repeatable,
              starts_at,
              ends_at
            `,
          )
          .eq("active", true)
          .or(
            `starts_at.is.null,starts_at.lte.${now}`,
          )
          .or(
            `ends_at.is.null,ends_at.gte.${now}`,
          )
          .order(
            "created_at",
            {
              ascending: true,
            },
          ),

        /*
          USER COMPLETIONS
        */
        supabase
          .from("mission_completions")
          .select(
            `
              mission_id,
              status,
              completed_at
            `,
          )
          .eq(
            "user_id",
            user.id,
          ),

        /*
          CHAIR BALANCE
        */
        supabase
          .from("chair_balances")
          .select(
            "total_chairs",
          )
          .eq(
            "user_id",
            user.id,
          )
          .maybeSingle(),

        /*
          VERIFIED PROGRESS
        */
        supabase.rpc(
          "get_my_mission_progress",
        ),
      ]);

      if (missionError) {
        console.error(
          "DNGT MISSIONS ERROR:",
          missionError,
        );

        setMessage(
          "Could not load missions.",
        );

        return;
      }

      if (completionError) {
        console.error(
          "DNGT COMPLETIONS ERROR:",
          completionError,
        );

        setMessage(
          "Could not load your mission progress.",
        );

        return;
      }

      if (chairError) {
        console.error(
          "DNGT CHAIRS ERROR:",
          chairError,
        );
      }

      if (progressError) {
        console.error(
          "DNGT MISSION PROGRESS ERROR:",
          progressError,
        );

        setMessage(
          "Could not load mission progress.",
        );
      }

      setMissions(
        (missionData ??
          []) as Mission[],
      );

      setCompletions(
        (completionData ??
          []) as Completion[],
      );

      setProgress(
        (progressData ??
          []).map(
            (
              item: MissionProgress,
            ) => ({
              mission_id:
                item.mission_id,

              mission_code:
                item.mission_code,

              current_value:
                Number(
                  item.current_value,
                ),

              target_value:
                Number(
                  item.target_value,
                ),

              progress_percent:
                Number(
                  item.progress_percent,
                ),
            }),
          ),
      );

      setChairs(
        Number(
          chairData?.total_chairs ??
            0,
        ),
      );
    } catch (error) {
      console.error(
        "DNGT MISSIONS ERROR:",
        error,
      );

      setMessage(
        "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPage();
  }, []);

  function getCompletion(
    missionId: string,
  ) {
    return completions.find(
      (item) =>
        item.mission_id ===
        missionId,
    );
  }

  function getProgress(
    missionCode: string,
  ) {
    return progress.find(
      (item) =>
        item.mission_code ===
        missionCode,
    );
  }

  async function completeMission(
    missionCode: string,
  ) {
    setCompleting(missionCode);
    setMessage(null);
    setMissionErrors((current) => {
      const next = { ...current };
      delete next[missionCode];
      return next;
    });

    try {
      const {
        data,
        error,
      } = await supabase.rpc(
        "verify_and_complete_mission",
        {
          p_mission_code:
            missionCode,
        },
      );

      if (error) {
        console.error(
          "DNGT MISSION COMPLETION ERROR:",
          error,
        );

        if (
          error.message.includes(
            "MISSION_REQUIRES_MANUAL_VERIFICATION",
          )
        ) {
          setMissionErrors((current) => ({
            ...current,
            [missionCode]: "This mission requires manual verification.",
          }));
        } else {
          setMissionErrors((current) => ({
            ...current,
            [missionCode]: getMissionErrorMessage(error.message),
          }));
        }

        return;
      }

      const result =
        data as {
          success?: boolean;
          already_completed?: boolean;
          reward_chairs?: number;
        };

      if (
        result?.already_completed
      ) {
        setMissionErrors((current) => ({
          ...current,
          [missionCode]: "You have already completed this mission.",
        }));
      } else if (
        result?.success
      ) {
        setMessage(
          `Mission complete — +${Number(
            result.reward_chairs ??
              0,
          ).toLocaleString()} Chairs`,
        );

        await loadPage();
      } else {
        setMissionErrors((current) => ({
          ...current,
          [missionCode]: "Mission could not be completed. Please check the requirements and try again.",
        }));
      }
    } finally {
      setCompleting(null);
    }
  }

  const filteredMissions =
    filter === "ALL"
      ? missions
      : missions.filter(
          (mission) =>
            mission.category ===
            filter,
        );

  const completedCount =
    missions.filter(
      (mission) =>
        getCompletion(
          mission.id,
        )?.status ===
        "COMPLETED",
    ).length;

  if (loading) {
    return (
      <main className="min-h-screen overflow-x-hidden bg-[#F7F7F2]">
        <SiteHeader active="missions" />

        <div className="mx-auto max-w-7xl px-5 pb-20 pt-[115px] md:px-8">
          <div className="h-3 w-32 animate-pulse bg-[#003B73]/10" />

          <div className="mt-6 h-28 w-full max-w-2xl animate-pulse bg-white" />

          <div className="mt-8 grid gap-3 md:grid-cols-2">
            <div className="h-64 animate-pulse bg-white" />
            <div className="h-64 animate-pulse bg-white" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F7F2] text-[#003B73]">
      <SiteHeader active="missions" />

      {/* HERO */}
      <section className="border-b border-[#003B73]/10 bg-white">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-[115px] md:px-8 md:pb-16">
          <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
            <div className="min-w-0">
              <div className="mb-5 flex items-center gap-3 text-[9px] font-black tracking-[0.22em] text-[#0057A8]">
                <span className="h-[3px] w-8 bg-[#F5E900]" />

                THE MISSION BOARD
              </div>

              <h1 className="max-w-3xl text-5xl font-black leading-[0.85] tracking-[-0.065em] md:text-7xl">
                COMPLETE.
                <br />

                <span className="text-[#0057A8]">
                  EARN CHAIRS.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-sm leading-6 text-[#003B73]/55 md:text-base">
                Complete missions, get verified
                and build your Chair balance.
              </p>
            </div>

            <div className="bg-[#003B73] p-6 text-white">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[8px] font-black tracking-[0.18em] text-white/40">
                    YOUR CHAIRS
                  </div>

                  <div className="mt-2 text-5xl font-black leading-none tracking-[-0.06em] text-[#F5E900]">
                    {chairs.toLocaleString()}
                  </div>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#F5E900] text-[#003B73]">
                  <ChairIcon size={18} />
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4 text-[8px] font-black tracking-[0.14em] text-white/40">
                {completedCount} OF{" "}
                {missions.length}{" "}
                MISSIONS COMPLETED
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MISSIONS */}
      <section className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
        <div className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-[8px] font-black tracking-[0.22em] text-[#0057A8]">
              01 — MISSIONS
            </div>

            <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] md:text-4xl">
              PICK YOUR MOVE.
            </h2>
          </div>

          <div className="flex max-w-full gap-1.5 overflow-x-auto pb-1">
            {filters.map(
              (item) => {
                const active =
                  filter ===
                  item.key;

                return (
                  <button
                    key={
                      item.key
                    }
                    type="button"
                    onClick={() =>
                      setFilter(
                        item.key,
                      )
                    }
                    className={`shrink-0 px-3.5 py-2.5 text-[8px] font-black tracking-[0.13em] ${
                      active
                        ? "bg-[#003B73] text-white"
                        : "border border-[#003B73]/10 bg-white text-[#003B73]/45"
                    }`}
                  >
                    {
                      item.label
                    }
                  </button>
                );
              },
            )}
          </div>
        </div>

        {message && (
          <div className="mb-5 border border-[#0057A8]/20 bg-[#0057A8]/[0.05] px-4 py-3 text-[9px] font-black tracking-[0.08em] text-[#0057A8]">
            {message}
          </div>
        )}

        {/* MISSION CARDS */}
        <div className="grid min-w-0 gap-3 md:grid-cols-2">
          {filteredMissions.map(
            (
              mission,
              index,
            ) => {
              const completion =
                getCompletion(
                  mission.id,
                );

              const missionProgress =
                getProgress(
                  mission.code,
                );

              const completed =
                completion?.status ===
                "COMPLETED";

              const pending =
                completion?.status ===
                "PENDING";

              const missionError = missionErrors[mission.code];

              const current =
                missionProgress?.current_value ??
                0;

              const target =
                missionProgress?.target_value ??
                1;

              const percent =
                missionProgress?.progress_percent ??
                0;

              return (
                <article
                  key={mission.id}
                  className={`min-w-0 overflow-hidden border p-5 md:p-6 ${
                    completed
                      ? "border-[#0057A8] bg-[#0057A8] text-white"
                      : "border-[#003B73]/10 bg-white"
                  }`}
                >
                  <div className="flex min-w-0 items-start justify-between gap-4">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center text-[8px] font-black ${
                        completed
                          ? "bg-[#F5E900] text-[#003B73]"
                          : "bg-[#003B73] text-[#F5E900]"
                      }`}
                    >
                      {completed ? (
                        <Check size={14} />
                      ) : (
                        String(
                          index + 1,
                        ).padStart(
                          2,
                          "0",
                        )
                      )}
                    </div>

                    <div
                      className={`truncate text-[7px] font-black tracking-[0.15em] ${
                        completed
                          ? "text-white/45"
                          : "text-[#0057A8]"
                      }`}
                    >
                      {categoryLabel(
                        mission.category,
                      )}
                    </div>
                  </div>

                  <h3 className="mt-6 break-words text-xl font-black tracking-[-0.04em] md:text-2xl">
                    {
                      mission.title
                    }
                  </h3>

                  <p
                    className={`mt-2 min-w-0 text-xs leading-5 ${
                      completed
                        ? "text-white/55"
                        : "text-[#003B73]/45"
                    }`}
                  >
                    {
                      mission.description
                    }
                  </p>

                  {/* PROGRESS */}
                  <div
                    className={`mt-6 border-t pt-5 ${
                      completed
                        ? "border-white/10"
                        : "border-[#003B73]/10"
                    }`}
                  >
                    <div className="flex items-end justify-between gap-4">
                      <div className="min-w-0">
                        <div
                          className={`text-[7px] font-black tracking-[0.14em] ${
                            completed
                              ? "text-white/35"
                              : "text-[#003B73]/30"
                          }`}
                        >
                          PROGRESS
                        </div>

                        <div className="mt-1 text-sm font-black">
                          {current.toLocaleString()}

                          <span
                            className={`mx-1 ${
                              completed
                                ? "text-white/30"
                                : "text-[#003B73]/25"
                            }`}
                          >
                            /
                          </span>

                          {target.toLocaleString()}

                          <span
                            className={`ml-1 text-[7px] tracking-[0.1em] ${
                              completed
                                ? "text-white/35"
                                : "text-[#003B73]/30"
                            }`}
                          >
                            {progressLabel(
                              mission.verification_type,
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <div
                          className={`text-[7px] font-black tracking-[0.14em] ${
                            completed
                              ? "text-white/35"
                              : "text-[#003B73]/30"
                          }`}
                        >
                          REWARD
                        </div>

                        <div
                          className={`mt-1 text-lg font-black ${
                            completed
                              ? "text-[#F5E900]"
                              : "text-[#0057A8]"
                          }`}
                        >
                          <ChairIcon size={13} />
                          +
                          {mission.reward_chairs.toLocaleString()}

                          <span
                            className={`ml-1 text-[7px] tracking-[0.1em] ${
                              completed
                                ? "text-white/35"
                                : "text-[#003B73]/30"
                            }`}
                          >
                            CHAIRS
                          </span>
                        </div>
                      </div>
                    </div>

                    {missionError && (
                      <div className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-[#9B1C1C]">
                        <div className="flex items-start gap-2">
                          <span className="mt-[2px] text-[10px] font-black">⚠</span>
                          <div>
                            <div className="text-[7px] font-black tracking-[0.14em]">
                              MISSION NOT COMPLETED
                            </div>
                            <div className="mt-1 text-[10px] font-bold leading-4">
                              {missionError}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PROGRESS BAR */}
                    <div
                      className={`mt-4 h-2 overflow-hidden ${
                        completed
                          ? "bg-white/10"
                          : "bg-[#003B73]/[0.06]"
                      }`}
                    >
                      <div
                        className={`h-full transition-all duration-500 ${
                          completed
                            ? "bg-[#F5E900]"
                            : "bg-[#0057A8]"
                        }`}
                        style={{
                          width: `${percent}%`,
                        }}
                      />
                    </div>

                    <div className="mt-4 flex min-w-0 items-center justify-between gap-3">
                      <div
                        className={`text-[7px] font-black tracking-[0.12em] ${
                          completed
                            ? "text-white/35"
                            : "text-[#003B73]/30"
                        }`}
                      >
                        {
                          percent
                        }
                        % COMPLETE
                      </div>

                      <div className="shrink-0">
                        {completed ? (
                          <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.12em] text-[#F5E900]">
                            <Check
                              size={
                                13
                              }
                            />

                            COMPLETED
                          </div>
                        ) : pending ? (
                          <div className="text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
                            VERIFICATION
                            PENDING
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={
                              completing ===
                              mission.code
                            }
                            onClick={() =>
                              completeMission(
                                mission.code,
                              )
                            }
                            className="flex items-center justify-center gap-2 bg-[#003B73] px-5 py-3 text-[8px] font-black tracking-[0.13em] text-white transition hover:bg-[#0057A8] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {completing ===
                            mission.code
                              ? "VERIFYING"
                              : "DO MISSION"}

                            <ArrowRight
                              size={
                                13
                              }
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            },
          )}
        </div>

        {filteredMissions.length ===
          0 && (
          <div className="border border-[#003B73]/10 bg-white p-12 text-center">
            <Sparkles
              size={20}
              className="mx-auto text-[#003B73]/20"
            />

            <p className="mt-4 text-[8px] font-black tracking-[0.16em] text-[#003B73]/35">
              NO MISSIONS HERE YET
            </p>
          </div>
        )}

        {/* HOW IT WORKS — SMALL */}
        <div className="mt-10 grid gap-3 md:grid-cols-3">
          <Info
            number="01"
            title="COMPLETE"
            text="Do what the mission asks."
          />

          <Info
            number="02"
            title="VERIFY"
            text="DNGT checks the relevant data."
          />

          <Info
            number="03"
            title="EARN"
            text="Verified missions add Chairs."
          />
        </div>
      </section>
    </main>
  );
}

function ChairIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M7 5.5C7 4.672 7.672 4 8.5 4h7C16.328 4 17 4.672 17 5.5v5H7v-5Z" fill="currentColor" />
      <path d="M5 10.5h14c1.105 0 2 .895 2 2v1.5H3v-1.5c0-1.105.895-2 2-2Z" fill="currentColor" />
      <path d="M5 14h14v1.5c0 .828-.672 1.5-1.5 1.5h-11C5.672 17 5 16.328 5 15.5V14Z" fill="currentColor" />
      <path d="M6 17v3M18 17v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Info({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <div className="border border-[#003B73]/10 bg-white p-5">
      <div className="flex h-7 w-7 items-center justify-center bg-[#003B73] text-[7px] font-black text-[#F5E900]">
        {number}
      </div>

      <div className="mt-5 text-[10px] font-black tracking-[0.08em]">
        {title}
      </div>

      <p className="mt-1 text-[11px] leading-5 text-[#003B73]/40">
        {text}
      </p>
    </div>
  );
}