"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Sparkles,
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
  repeat_period: string | null;
  starts_at: string | null;
  ends_at: string | null;
};

type Completion = {
  mission_id: string;
  period_key: string | null;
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

const FILTERS = [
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

function categoryLabel(
  category: string,
) {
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

function getMissionErrorMessage(
  message: string,
) {
  const normalized =
    message.toLowerCase();

  if (
    normalized.includes("wallet")
  ) {
    return "Connect your wallet before completing this mission.";
  }

  if (
    normalized.includes("purchase")
  ) {
    return "You need to make the required DNGT purchase before completing this mission.";
  }

  if (
    normalized.includes("referral")
  ) {
    return "You have not met the referral requirement for this mission yet.";
  }

  if (
    normalized.includes(
      "mission_requires_manual_verification",
    )
  ) {
    return "This mission requires manual verification.";
  }

  return (
    message ||
    "You have not met the requirements for this mission yet."
  );
}

export default function MissionsPage() {
  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const [missions, setMissions] =
    useState<Mission[]>([]);

  const [completions, setCompletions] =
    useState<Completion[]>([]);

  const [progress, setProgress] =
    useState<MissionProgress[]>([]);

  const [chairs, setChairs] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [completing, setCompleting] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState<string | null>(null);

  const [missionErrors, setMissionErrors] =
    useState<Record<string, string>>(
      {},
    );

  const [filter, setFilter] =
    useState("ALL");

  /*
   * ----------------------------------------------------
   * LOAD
   * ----------------------------------------------------
   */

  const loadPage = useCallback(
    async (
      options: {
        silent?: boolean;
      } = {},
    ) => {
      if (options.silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const {
          data: { user },
        } =
          await supabase.auth.getUser();

        if (!user) {
          setMissions([]);
          setCompletions([]);
          setProgress([]);
          setChairs(0);
          return;
        }

        const now =
          new Date().toISOString();

        const [
          missionResponse,
          completionResponse,
          chairResponse,
          progressResponse,
        ] = await Promise.all([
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
                repeat_period,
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

          supabase
            .from("mission_completions")
            .select(
              `
                mission_id,
                period_key,
                status,
                completed_at
              `,
            )
            .eq(
              "user_id",
              user.id,
            ),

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

          supabase.rpc(
            "get_my_mission_progress",
          ),
        ]);

        if (
          missionResponse.error
        ) {
          throw missionResponse.error;
        }

        if (
          completionResponse.error
        ) {
          throw completionResponse.error;
        }

        if (
          chairResponse.error
        ) {
          throw chairResponse.error;
        }

        if (
          progressResponse.error
        ) {
          throw progressResponse.error;
        }

        setMissions(
          ((missionResponse.data ??
            []) as Mission[]).map(
            (mission) => ({
              ...mission,
              reward_chairs:
                Number(
                  mission.reward_chairs,
                ),
            }),
          ),
        );

        setCompletions(
          ((completionResponse.data ??
            []) as Completion[]).map(
            (item) => ({
              ...item,
              status:
                item.status,
            }),
          ),
        );

        setProgress(
          Array.isArray(
            progressResponse.data,
          )
            ? progressResponse.data.map(
                (item) => ({
                  mission_id:
                    item.mission_id,
                  mission_code:
                    item.mission_code,
                  current_value:
                    Number(
                      item.current_value ??
                        0,
                    ),
                  target_value:
                    Number(
                      item.target_value ??
                        0,
                    ),
                  progress_percent:
                    Math.min(
                      100,
                      Math.max(
                        0,
                        Number(
                          item.progress_percent ??
                            0,
                        ),
                      ),
                    ),
                }),
              )
            : [],
        );

        setChairs(
          Number(
            chairResponse.data
              ?.total_chairs ??
              0,
          ),
        );
      } catch (error) {
        console.error(
          "DNGT MISSIONS ERROR:",
          error,
        );

        setMessage(
          "Something went wrong while loading missions.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [supabase],
  );

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  /*
   * ----------------------------------------------------
   * LOOKUPS
   * ----------------------------------------------------
   */

  function getCompletion(
    mission: Mission,
  ) {
    const items = completions.filter(
      (item) => item.mission_id === mission.id,
    );

    if (!mission.repeatable) {
      return items.find(
        (item) => item.status === "COMPLETED",
      );
    }

    let period: string | null = null;

    if (mission.repeat_period === "DAILY") {
      period = new Date().toISOString().slice(0, 10);
    } else if (mission.repeat_period === "WEEKLY") {
      const now = new Date();
      const day = now.getUTCDay() || 7;
      const thursday = new Date(
        Date.UTC(
          now.getUTCFullYear(),
          now.getUTCMonth(),
          now.getUTCDate() + 4 - day,
        ),
      );
      const yearStart = new Date(
        Date.UTC(thursday.getUTCFullYear(), 0, 1),
      );
      const week = Math.ceil(
        (((thursday.getTime() - yearStart.getTime()) / 86400000) + 1) / 7,
      );
      period = `${thursday.getUTCFullYear()}-${String(week).padStart(2, "0")}`;
    }

    return items.find(
      (item) =>
        item.status === "COMPLETED" &&
        item.period_key === period,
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

  /*
   * ----------------------------------------------------
   * COMPLETE
   * ----------------------------------------------------
   */

  function canAttemptMission(
    mission: Mission,
    missionProgress: MissionProgress | undefined,
  ) {
    if (mission.verification_type === "COMMUNITY" ||
        mission.verification_type === "SOCIAL" ||
        mission.verification_type === "ADMIN") {
      return false;
    }

    if (!missionProgress) {
      return false;
    }

    return missionProgress.current_value >= missionProgress.target_value;
  }

  async function completeMission(
    missionCode: string,
  ) {
    const mission = missions.find(
      (item) => item.code === missionCode,
    );
    const missionProgress = mission
      ? getProgress(mission.code)
      : undefined;

    if (!mission || !canAttemptMission(mission, missionProgress)) {
      return;
    }

    setCompleting(missionCode);
    setMessage(null);

    setMissionErrors(
      (current) => {
        const next = {
          ...current,
        };

        delete next[
          missionCode
        ];

        return next;
      },
    );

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

        setMissionErrors(
          (current) => ({
            ...current,
            [missionCode]:
              getMissionErrorMessage(
                error.message,
              ),
          }),
        );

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
        setMissionErrors(
          (current) => ({
            ...current,
            [missionCode]:
              "You have already completed this mission.",
          }),
        );

        return;
      }

      if (result?.success) {
        setMessage(
          `Mission complete — +${Number(
            result.reward_chairs ??
              0,
          ).toLocaleString()} Chairs`,
        );

        await loadPage({
          silent: true,
        });

        return;
      }

      setMissionErrors(
        (current) => ({
          ...current,
          [missionCode]:
            "Mission could not be completed. Please check the requirements and try again.",
        }),
      );
    } catch (error) {
      console.error(
        "DNGT MISSION ERROR:",
        error,
      );

      setMissionErrors(
        (current) => ({
          ...current,
          [missionCode]:
            "Unable to verify this mission right now.",
        }),
      );
    } finally {
      setCompleting(null);
    }
  }

  /*
   * ----------------------------------------------------
   * DERIVED
   * ----------------------------------------------------
   */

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
        getCompletion(mission)?.status ===
        "COMPLETED",
    ).length;

  /*
   * ----------------------------------------------------
   * LOADING
   * ----------------------------------------------------
   */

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
            <div>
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
                Complete missions, get
                verified and build your Chair
                balance.
              </p>
            </div>

            <div className="bg-[#003B73] p-6 text-white">
              <div className="flex items-center justify-between gap-4">
                <div>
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
                {missions.length} MISSIONS
                COMPLETED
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
            {FILTERS.map(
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
          <div className="mb-5 flex items-center justify-between gap-4 border border-[#0057A8]/20 bg-[#0057A8]/[0.05] px-4 py-3 text-[9px] font-black tracking-[0.08em] text-[#0057A8]">
            <span>{message}</span>

            <button
              type="button"
              onClick={() =>
                setMessage(null)
              }
              className="text-[#0057A8]/50"
            >
              ×
            </button>
          </div>
        )}

        {refreshing && (
          <div className="mb-4 text-[7px] font-black tracking-[0.14em] text-[#003B73]/30">
            REFRESHING CHAIR BALANCE…
          </div>
        )}

        <div className="grid min-w-0 gap-3 md:grid-cols-2">
          {filteredMissions.map(
            (
              mission,
              index,
            ) => {
              const completion =
                getCompletion(mission);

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

              const missionError =
                missionErrors[
                  mission.code
                ];

              const current =
                missionProgress?.current_value ??
                0;

              const target =
                missionProgress?.target_value ??
                1;

              const percent = Math.min(
                100,
                Math.max(
                  0,
                  missionProgress?.progress_percent ??
                    0,
                ),
              );

              const canAttempt = canAttemptMission(
                mission,
                missionProgress,
              );

              const manualVerification =
                mission.verification_type === "COMMUNITY" ||
                mission.verification_type === "SOCIAL" ||
                mission.verification_type === "ADMIN";

              return (
                <article
                  key={
                    mission.id
                  }
                  className={`min-w-0 overflow-hidden border p-5 md:p-6 ${
                    completed
                      ? "border-[#0057A8] bg-[#0057A8] text-white"
                      : "border-[#003B73]/10 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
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
                    {mission.title}
                  </h3>

                  <p
                    className={`mt-2 text-xs leading-5 ${
                      completed
                        ? "text-white/55"
                        : "text-[#003B73]/45"
                    }`}
                  >
                    {
                      mission.description
                    }
                  </p>

                  <div
                    className={`mt-6 border-t pt-5 ${
                      completed
                        ? "border-white/10"
                        : "border-[#003B73]/10"
                    }`}
                  >
                    <div className="flex items-end justify-between gap-4">
                      <div>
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

                      <div className="text-right">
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
                          className={`mt-1 flex items-center gap-1 text-lg font-black ${
                            completed
                              ? "text-[#F5E900]"
                              : "text-[#0057A8]"
                          }`}
                        >
                          <ChairIcon size={13} />
                          +
                          {mission.reward_chairs.toLocaleString()}

                          <span className="text-[7px] tracking-[0.1em] opacity-50">
                            CHAIRS
                          </span>
                        </div>
                      </div>
                    </div>

                    {missionError && (
                      <div className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-[#9B1C1C]">
                        <div className="text-[7px] font-black tracking-[0.14em]">
                          MISSION NOT COMPLETED
                        </div>

                        <div className="mt-1 text-[10px] font-bold leading-4">
                          {missionError}
                        </div>
                      </div>
                    )}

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

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div
                        className={`text-[7px] font-black tracking-[0.12em] ${
                          completed
                            ? "text-white/35"
                            : "text-[#003B73]/30"
                        }`}
                      >
                        {percent}%
                        COMPLETE
                      </div>

                      {completed ? (
                        <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.12em] text-[#F5E900]">
                          <Check size={13} />
                          COMPLETED
                        </div>
                      ) : pending ? (
                        <div className="text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
                          VERIFICATION
                          PENDING
                        </div>
                      ) : manualVerification ? (
                        <div className="text-right text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
                          MANUAL
                          <br />
                          VERIFICATION
                        </div>
                      ) : !canAttempt ? (
                        <div className="text-right text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
                          REQUIREMENTS
                          <br />
                          NOT MET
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
                            size={13}
                          />
                        </button>
                      )}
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

function ChairIcon({
  size = 20,
}: {
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M7 5.5C7 4.672 7.672 4 8.5 4h7C16.328 4 17 4.672 17 5.5v5H7v-5Z"
        fill="currentColor"
      />

      <path
        d="M5 10.5h14c1.105 0 2 .895 2 2v1.5H3v-1.5c0-1.105.895-2 2-2Z"
        fill="currentColor"
      />

      <path
        d="M5 14h14v1.5c0 .828-.672 1.5-1.5 1.5h-11C5.672 17 5 16.328 5 15.5V14Z"
        fill="currentColor"
      />

      <path
        d="M6 17v3M18 17v3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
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