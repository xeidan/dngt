
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  CheckCircle2,
  ChevronDown,
  Coins,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const DEFAULT_CAMPAIGN_ID =
  "5f78f5cd-86df-4774-ba4f-a1b28a7646f0";

type Campaign = {
  id: string;
  name: string;
  description: string | null;
  allocation_pool: number | string;
  minimum_chairs: number | string;
  chairs_per_dngt: number | string;
  starts_at: string | null;
  ends_at: string | null;
  status: string;
  finalized_at: string | null;
};

type AllocationRow = {
  id: string;
  user_id: string;
  username: string | null;
  wallet_address: string | null;
  chairs_snapshot: number | string | null;
  token_amount: number | string;
  allocation_percentage: number | string | null;
  eligibility_status: string;
  claim_status: string;
  merkle_index: number | null;
  claim_transaction_hash: string | null;
  claimed_at: string | null;
};

type Overview = {
  campaign: Campaign;
  eligibility: {
    processed: number;
    eligible: number;
    ineligible: number;
  };
  allocation: {
    users: number;
    total_allocated: number | string;
    unclaimed: number;
    claimable: number;
    claimed: number;
  };
  allocations: AllocationRow[];
};

export default function AdminAirdropPage() {
  const supabase = useMemo(() => createClient(), []);

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignId, setCampaignId] =
    useState(DEFAULT_CAMPAIGN_ID);

  const [data, setData] = useState<Overview | null>(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showNewCampaign, setShowNewCampaign] =
    useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [pool, setPool] = useState("");
  const [chairsPerDngt, setChairsPerDngt] =
    useState("");
  const [minimumChairs, setMinimumChairs] =
    useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");

  const [configured, setConfigured] =
    useState(false);

  /*
   * ============================================================
   * LOAD CAMPAIGNS
   * ============================================================
   */

const loadCampaigns = useCallback(async () => {
  const {
    data: rows,
    error: queryError,
  } = await supabase.rpc(
    "get_admin_airdrop_campaigns",
  );

  if (queryError) {
    throw queryError;
  }

  const campaignRows =
    (rows ?? []) as Campaign[];

  setCampaigns(campaignRows);
}, [supabase]);

  /*
   * ============================================================
   * LOAD SELECTED CAMPAIGN
   * ============================================================
   */

  const load = useCallback(
    async (id = campaignId) => {
      setLoading(true);
      setError("");

      try {
        const { data: result, error: rpcError } =
          await supabase.rpc(
            "get_admin_airdrop_overview",
            {
              p_campaign_id: id,
            },
          );

        if (rpcError) {
          throw rpcError;
        }

        const overview = result as Overview;

        setData(overview);

        if (!configured) {
          const campaign = overview.campaign;

          setName(campaign.name ?? "");
          setDescription(
            campaign.description ?? "",
          );
          setPool(
            String(
              campaign.allocation_pool ?? "",
            ),
          );
          setChairsPerDngt(
            String(
              campaign.chairs_per_dngt ?? "",
            ),
          );
          setMinimumChairs(
            String(
              campaign.minimum_chairs ?? "",
            ),
          );
          setStartsAt(
            toDatetimeLocal(
              campaign.starts_at,
            ),
          );
          setEndsAt(
            toDatetimeLocal(
              campaign.ends_at,
            ),
          );
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load campaign.",
        );
        setData(null);
      } finally {
        setLoading(false);
      }
    },
    [campaignId, configured, supabase],
  );

useEffect(() => {
  async function initialise() {
    try {
      setLoading(true);
      setError("");

      const {
        data: rows,
        error: queryError,
      } = await supabase.rpc(
        "get_admin_airdrop_campaigns",
      );

      if (queryError) {
        throw queryError;
      }

      const campaignRows =
        (rows ?? []) as Campaign[];

      setCampaigns(campaignRows);

      if (campaignRows.length > 0) {
        setCampaignId((current) => {
          const exists = campaignRows.some(
            (campaign) =>
              campaign.id === current,
          );

          return exists
            ? current
            : campaignRows[0].id;
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load campaigns.",
      );
    } finally {
      setLoading(false);
    }
  }

  initialise();
}, [supabase]);

  useEffect(() => {
    if (!campaignId) return;
    load(campaignId);
  }, [campaignId, load]);

  /*
   * ============================================================
   * SELECT CAMPAIGN
   * ============================================================
   */

  function selectCampaign(id: string) {
    setCampaignId(id);
    setConfigured(false);
    setMessage("");
    setError("");
  }

  /*
   * ============================================================
   * NEW CAMPAIGN
   * ============================================================
   */

  function openNewCampaign() {
    setName("");
    setDescription("");
    setPool("");
    setChairsPerDngt("10");
    setMinimumChairs("1");
    setStartsAt("");
    setEndsAt("");

    setError("");
    setMessage("");
    setShowNewCampaign(true);
  }

  async function createCampaign() {
    setBusy("create");
    setError("");
    setMessage("");

    const numericPool = Number(pool);
    const numericRatio = Number(chairsPerDngt);
    const numericMinimum = Number(minimumChairs);

    if (!name.trim()) {
      setError("Campaign name is required.");
      setBusy(null);
      return;
    }

    if (
      !Number.isFinite(numericPool) ||
      numericPool <= 0
    ) {
      setError(
        "DNGT pool must be greater than zero.",
      );
      setBusy(null);
      return;
    }

    if (
      !Number.isFinite(numericRatio) ||
      numericRatio <= 0
    ) {
      setError(
        "Chairs per DNGT must be greater than zero.",
      );
      setBusy(null);
      return;
    }

    if (
      !Number.isFinite(numericMinimum) ||
      numericMinimum < 0
    ) {
      setError(
        "Minimum Chairs cannot be negative.",
      );
      setBusy(null);
      return;
    }

    if (
      !startsAt ||
      !endsAt
    ) {
      setError(
        "Start and end dates are required.",
      );
      setBusy(null);
      return;
    }

    if (
      new Date(endsAt) <=
      new Date(startsAt)
    ) {
      setError(
        "End date must be after start date.",
      );
      setBusy(null);
      return;
    }

    const {
      data: created,
      error: rpcError,
    } = await supabase.rpc(
      "create_airdrop_campaign",
      {
        p_name: name.trim(),
        p_description:
          description.trim() || null,
        p_allocation_pool: numericPool,
        p_chairs_per_dngt: numericRatio,
        p_minimum_chairs: numericMinimum,
        p_starts_at:
          new Date(startsAt).toISOString(),
        p_ends_at:
          new Date(endsAt).toISOString(),
      },
    );

    if (rpcError) {
      setError(rpcError.message);
      setBusy(null);
      return;
    }

    const newCampaign =
      created as Campaign;

    setCampaignId(newCampaign.id);
    setConfigured(false);
    setShowNewCampaign(false);

    await loadCampaigns();
    await load(newCampaign.id);

    setMessage(
      "New campaign created successfully.",
    );

    setBusy(null);
  }

  /*
   * ============================================================
   * SAVE CAMPAIGN SETTINGS
   * ============================================================
   */

  async function configureCampaign() {
    if (!campaignId) return;

    setBusy("configure");
    setError("");
    setMessage("");

    const numericPool = Number(pool);
    const numericRatio = Number(chairsPerDngt);
    const numericMinimum = Number(
      minimumChairs,
    );

    if (!name.trim()) {
      setError("Campaign name is required.");
      setBusy(null);
      return;
    }

    if (
      !Number.isFinite(numericPool) ||
      numericPool <= 0
    ) {
      setError(
        "DNGT pool must be greater than zero.",
      );
      setBusy(null);
      return;
    }

    if (
      !Number.isFinite(numericRatio) ||
      numericRatio <= 0
    ) {
      setError(
        "Chairs per DNGT must be greater than zero.",
      );
      setBusy(null);
      return;
    }

    if (
      !Number.isFinite(numericMinimum) ||
      numericMinimum < 0
    ) {
      setError(
        "Minimum Chairs cannot be negative.",
      );
      setBusy(null);
      return;
    }

    if (
      startsAt &&
      endsAt &&
      new Date(endsAt) <=
        new Date(startsAt)
    ) {
      setError(
        "End date must be after start date.",
      );
      setBusy(null);
      return;
    }

    const {
      error: rpcError,
    } = await supabase.rpc(
      "configure_airdrop_campaign",
      {
        p_campaign_id: campaignId,
        p_name: name.trim(),
        p_description:
          description.trim() || null,
        p_allocation_pool: numericPool,
        p_chairs_per_dngt: numericRatio,
        p_minimum_chairs: numericMinimum,
        p_starts_at: startsAt
          ? new Date(
              startsAt,
            ).toISOString()
          : null,
        p_ends_at: endsAt
          ? new Date(
              endsAt,
            ).toISOString()
          : null,
      },
    );

    if (rpcError) {
      setError(rpcError.message);
    } else {
      setConfigured(true);
      setMessage(
        "Campaign settings saved.",
      );
      await load(campaignId);
      await loadCampaigns();
    }

    setBusy(null);
  }

  /*
   * ============================================================
   * ACTIVATE CAMPAIGN
   * ============================================================
   */

  async function activateCampaign() {
    if (!campaign) return;

    const confirmed =
      window.confirm(
        `Activate "${campaign.name}"?\n\nThe campaign will become ACTIVE and can then be used for the Chair snapshot and allocation preview.`,
      );

    if (!confirmed) return;

    setBusy("activate");
    setError("");
    setMessage("");

    const {
      error: rpcError,
    } = await supabase.rpc(
      "activate_airdrop_campaign",
      {
        p_campaign_id: campaign.id,
      },
    );

    if (rpcError) {
      setError(rpcError.message);
    } else {
      setMessage(
        "Campaign activated successfully.",
      );
      setConfigured(false);
      await loadCampaigns();
      await load(campaign.id);
    }

    setBusy(null);
  }

  /*
   * ============================================================
   * CANCEL CAMPAIGN
   * ============================================================
   */

  async function cancelCampaign() {
    if (!campaign) return;

    const confirmed =
      window.confirm(
        `Cancel "${campaign.name}"?\n\nThis will permanently mark the campaign as CANCELLED. Existing records will not be deleted.`,
      );

    if (!confirmed) return;

    setBusy("cancel");
    setError("");
    setMessage("");

    const {
      error: rpcError,
    } = await supabase.rpc(
      "cancel_airdrop_campaign",
      {
        p_campaign_id: campaign.id,
      },
    );

    if (rpcError) {
      setError(rpcError.message);
    } else {
      setMessage(
        "Campaign cancelled. Existing records were preserved.",
      );

      await loadCampaigns();
      await load(campaign.id);
    }

    setBusy(null);
  }

  /*
   * ============================================================
   * SNAPSHOT CHAIRS
   * ============================================================
   */

  async function calculateEligibility() {
    setBusy("eligibility");
    setError("");
    setMessage("");

    const {
      error: rpcError,
    } = await supabase.rpc(
      "calculate_airdrop_eligibility",
      {
        p_campaign_id: campaignId,
      },
    );

    if (rpcError) {
      setError(rpcError.message);
    } else {
      setMessage(
        "Chair snapshot calculated.",
      );
      await load(campaignId);
    }

    setBusy(null);
  }

  /*
   * ============================================================
   * PREVIEW ALLOCATION
   * ============================================================
   */

  async function generateAllocations() {
    setBusy("allocation");
    setError("");
    setMessage("");

    const {
      error: rpcError,
    } = await supabase.rpc(
      "generate_airdrop_allocations",
      {
        p_campaign_id: campaignId,
      },
    );

    if (rpcError) {
      setError(rpcError.message);
    } else {
      setMessage(
        "Allocation preview generated.",
      );
      await load(campaignId);
    }

    setBusy(null);
  }

  /*
   * ============================================================
   * FINALIZE
   * ============================================================
   */

  async function finalizeCampaign() {
    if (!campaign) return;

    const confirmed =
      window.confirm(
        "Finalize this allocation snapshot?\n\nAfter finalization, the Chair snapshot and DNGT allocations cannot be changed.",
      );

    if (!confirmed) return;

    setBusy("finalize");
    setError("");
    setMessage("");

    const {
      error: rpcError,
    } = await supabase.rpc(
      "finalize_airdrop_campaign",
      {
        p_campaign_id: campaignId,
      },
    );

    if (rpcError) {
      setError(rpcError.message);
    } else {
      setMessage(
        "Airdrop allocation snapshot finalized.",
      );
      await load(campaignId);
      await loadCampaigns();
    }

    setBusy(null);
  }

  /*
   * ============================================================
   * DERIVED DATA
   * ============================================================
   */

  const campaign = data?.campaign;
  const allocation = data?.allocation;
  const eligibility = data?.eligibility;

  const totalAllocated = Number(
    allocation?.total_allocated ?? 0,
  );

  const campaignPool = Number(
    campaign?.allocation_pool ?? 0,
  );

  const remaining = Math.max(
    campaignPool - totalAllocated,
    0,
  );

  const allocationProgress =
    campaignPool > 0
      ? Math.min(
          (totalAllocated /
            campaignPool) *
            100,
          100,
        )
      : 0;

  const sortedRows = useMemo(
    () => data?.allocations ?? [],
    [data],
  );

  const hasAllocations =
    (allocation?.users ?? 0) > 0;

  const canConfigure =
    campaign?.status === "ACTIVE" &&
    !hasAllocations;

  const canSnapshot =
    campaign?.status === "ACTIVE" &&
    busy === null;

  const canPreview =
    campaign?.status === "ACTIVE" &&
    (eligibility?.eligible ?? 0) > 0 &&
    busy === null;

  const canFinalize =
    campaign?.status === "ACTIVE" &&
    (eligibility?.eligible ?? 0) > 0 &&
    allocation?.users ===
      eligibility?.eligible &&
    totalAllocated <= campaignPool &&
    totalAllocated > 0 &&
    busy === null;

  const canActivate =
    campaign?.status === "DRAFT" &&
    busy === null;

  const canCancel =
    campaign?.status === "DRAFT" ||
    campaign?.status === "ACTIVE";

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
            MANAGEMENT
          </p>

          <h1 className="mt-2 text-2xl font-black text-[#003B73]">
            Airdrop
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-[#003B73]/50">
            Create campaigns, configure Chair
            rewards, preview allocations and
            finalize community distributions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openNewCampaign}
            disabled={busy !== null}
            className="inline-flex items-center justify-center gap-2 bg-[#003B73] px-4 py-3 text-[9px] font-black tracking-[0.12em] text-white disabled:opacity-40"
          >
            <Plus size={13} />
            NEW CAMPAIGN
          </button>

          <button
            type="button"
            onClick={async () => {
              setConfigured(false);

              try {
                await loadCampaigns();
                await load(campaignId);
              } catch (err) {
                setError(
                  err instanceof Error
                    ? err.message
                    : "Refresh failed.",
                );
              }
            }}
            disabled={loading || busy !== null}
            className="inline-flex items-center justify-center gap-2 border border-[#003B73]/10 bg-white px-4 py-3 text-[9px] font-black tracking-[0.12em] text-[#003B73] disabled:opacity-50"
          >
            <RefreshCw
              size={13}
              className={
                loading
                  ? "animate-spin"
                  : ""
              }
            />
            REFRESH
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-5 border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {showNewCampaign && (
        <section className="mb-6 rounded-2xl border border-[#0057A8]/20 bg-white p-6">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-[8px] font-black tracking-[0.15em] text-[#0057A8]/60">
                NEW CAMPAIGN
              </p>

              <h2 className="mt-2 text-xl font-black text-[#003B73]">
                Create a new airdrop
              </h2>

              <p className="mt-2 text-sm text-[#003B73]/50">
                This creates a completely separate
                campaign. Existing campaigns and their
                records are not changed.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setShowNewCampaign(false)
              }
              className="text-[#003B73]/40 hover:text-[#003B73]"
            >
              <XCircle size={20} />
            </button>
          </div>

          <CampaignForm
            name={name}
            setName={setName}
            description={description}
            setDescription={setDescription}
            pool={pool}
            setPool={setPool}
            chairsPerDngt={chairsPerDngt}
            setChairsPerDngt={
              setChairsPerDngt
            }
            minimumChairs={minimumChairs}
            setMinimumChairs={
              setMinimumChairs
            }
            startsAt={startsAt}
            setStartsAt={setStartsAt}
            endsAt={endsAt}
            setEndsAt={setEndsAt}
          />

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={createCampaign}
              disabled={busy !== null}
              className="border border-[#003B73] bg-[#003B73] px-5 py-3 text-[9px] font-black tracking-[0.12em] text-white disabled:opacity-40"
            >
              {busy === "create"
                ? "CREATING..."
                : "CREATE CAMPAIGN"}
            </button>

            <button
              type="button"
              onClick={() =>
                setShowNewCampaign(false)
              }
              disabled={busy !== null}
              className="border border-[#003B73]/10 bg-[#F4F6F7] px-5 py-3 text-[9px] font-black tracking-[0.12em] text-[#003B73] disabled:opacity-40"
            >
              CANCEL
            </button>
          </div>
        </section>
      )}

      <section className="mb-6 rounded-2xl border border-[#003B73]/10 bg-white p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
              CAMPAIGN
            </p>

            <div className="relative mt-2">
              <select
                value={campaignId}
                onChange={(event) =>
                  selectCampaign(
                    event.target.value,
                  )
                }
                className="min-w-[280px] appearance-none border border-[#003B73]/10 bg-[#F4F6F7] px-4 py-3 pr-10 text-sm font-bold text-[#003B73] outline-none focus:border-[#0057A8]"
              >
                {campaigns.length === 0 ? (
                  <option value="">
                    No campaigns
                  </option>
                ) : (
                  campaigns.map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                    >
                      {item.name} ·{" "}
                      {item.status}
                    </option>
                  ))
                )}
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#003B73]/40"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {campaign && (
              <StatusPill
                status={campaign.status}
              />
            )}

            {canActivate && (
              <button
                type="button"
                onClick={activateCampaign}
                disabled={busy !== null}
                className="inline-flex items-center gap-2 border border-[#0057A8] bg-[#0057A8] px-4 py-3 text-[9px] font-black tracking-[0.12em] text-white disabled:opacity-40"
              >
                <CheckCircle2 size={13} />
                {busy === "activate"
                  ? "ACTIVATING..."
                  : "ACTIVATE CAMPAIGN"}
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={cancelCampaign}
                disabled={busy !== null}
                className="inline-flex items-center gap-2 border border-red-200 bg-red-50 px-4 py-3 text-[9px] font-black tracking-[0.12em] text-red-700 disabled:opacity-40"
              >
                <XCircle size={13} />
                {busy === "cancel"
                  ? "CANCELLING..."
                  : "CANCEL CAMPAIGN"}
              </button>
            )}
          </div>
        </div>
      </section>

      {campaign && (
        <>
          <section className="rounded-2xl border border-[#003B73]/10 bg-white p-6">
            <div className="mb-6">
              <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
                CAMPAIGN SETTINGS
              </p>

              <div className="mt-2 flex flex-col justify-between gap-3 md:flex-row md:items-end">
                <div>
                  <h2 className="text-xl font-black text-[#003B73]">
                    {campaign.name}
                  </h2>

                  {campaign.description && (
                    <p className="mt-1 max-w-2xl text-sm text-[#003B73]/50">
                      {campaign.description}
                    </p>
                  )}
                </div>

                <StatusPill
                  status={campaign.status}
                />
              </div>
            </div>

            <CampaignForm
              name={name}
              setName={setName}
              description={description}
              setDescription={setDescription}
              pool={pool}
              setPool={setPool}
              chairsPerDngt={chairsPerDngt}
              setChairsPerDngt={
                setChairsPerDngt
              }
              minimumChairs={minimumChairs}
              setMinimumChairs={
                setMinimumChairs
              }
              startsAt={startsAt}
              setStartsAt={setStartsAt}
              endsAt={endsAt}
              setEndsAt={setEndsAt}
              disabled={!canConfigure}
            />

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {canConfigure && (
                <button
                  type="button"
                  onClick={configureCampaign}
                  disabled={busy !== null}
                  className="border border-[#003B73] bg-[#003B73] px-5 py-3 text-[9px] font-black tracking-[0.12em] text-white disabled:opacity-40"
                >
                  {busy === "configure"
                    ? "SAVING..."
                    : "SAVE CAMPAIGN SETTINGS"}
                </button>
              )}

              {campaign.status ===
                "DRAFT" && (
                <span className="text-xs text-[#003B73]/45">
                  Draft campaign — review the settings above, then activate the campaign.
                </span>
              )}

              {campaign.status ===
                "ACTIVE" &&
                !canConfigure && (
                  <span className="text-xs text-[#003B73]/45">
                    Settings are locked because
                    allocations already exist.
                  </span>
                )}

              {campaign.status ===
                "FINALIZED" && (
                <span className="text-xs font-bold text-green-700">
                  Finalized — settings are
                  permanently locked.
                </span>
              )}

              {campaign.status ===
                "CANCELLED" && (
                <span className="text-xs font-bold text-red-700">
                  Cancelled — this campaign is
                  permanently closed.
                </span>
              )}
            </div>
          </section>

          <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Metric
              label="DNGT POOL"
              value={formatNumber(
                campaignPool,
              )}
              suffix="DNGT"
              icon={<Coins size={15} />}
            />

            <Metric
              label="CHAIRS / DNGT"
              value={formatNumber(
                Number(
                  campaign.chairs_per_dngt ??
                    0,
                ),
              )}
              suffix="CHAIRS"
              icon={<Coins size={15} />}
            />

            <Metric
              label="ELIGIBLE USERS"
              value={formatNumber(
                eligibility?.eligible ??
                  0,
              )}
              suffix={`${formatNumber(
                eligibility?.processed ??
                  0,
              )} PROCESSED`}
              icon={<Users size={15} />}
            />

            <Metric
              label="CALCULATED"
              value={formatNumber(
                totalAllocated,
              )}
              suffix="DNGT"
              icon={
                <CheckCircle2 size={15} />
              }
            />
          </section>

          <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white p-6">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
                  ALLOCATION PREVIEW
                </p>

                <h2 className="mt-2 text-xl font-black text-[#003B73]">
                  Chair → DNGT calculation
                </h2>

                <p className="mt-2 max-w-2xl text-sm text-[#003B73]/50">
                  Each eligible user's Chair
                  snapshot is divided by the
                  configured Chairs-per-DNGT rate.
                </p>
              </div>

              <StatusPill
                status={campaign.status}
              />
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <PreviewStat
                label="PROCESSED"
                value={
                  eligibility?.processed ??
                  0
                }
              />

              <PreviewStat
                label="ELIGIBLE"
                value={
                  eligibility?.eligible ??
                  0
                }
              />

              <PreviewStat
                label="TOTAL ALLOCATED"
                value={totalAllocated}
                suffix="DNGT"
              />

              <PreviewStat
                label="UNALLOCATED"
                value={remaining}
                suffix="DNGT"
              />
            </div>

            <div className="mt-6 h-3 bg-[#003B73]/8">
              <div
                className="h-full bg-[#0057A8]"
                style={{
                  width: `${allocationProgress}%`,
                }}
              />
            </div>

            <div className="mt-2 flex justify-between text-[8px] font-black tracking-[0.1em] text-[#003B73]/35">
              <span>
                {allocationProgress.toFixed(
                  4,
                )}
                % ALLOCATED
              </span>

              <span>
                {formatNumber(
                  campaignPool,
                )}{" "}
                DNGT POOL
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={
                  calculateEligibility
                }
                disabled={!canSnapshot}
                className="border border-[#003B73]/10 bg-[#F4F6F7] px-5 py-3 text-[9px] font-black tracking-[0.12em] text-[#003B73] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy === "eligibility"
                  ? "SNAPSHOTTING..."
                  : "SNAPSHOT CHAIRS"}
              </button>

              <button
                type="button"
                onClick={
                  generateAllocations
                }
                disabled={!canPreview}
                className="border border-[#0057A8] bg-[#0057A8] px-5 py-3 text-[9px] font-black tracking-[0.12em] text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy === "allocation"
                  ? "CALCULATING..."
                  : "PREVIEW ALLOCATION"}
              </button>

              <button
                type="button"
                onClick={
                  finalizeCampaign
                }
                disabled={!canFinalize}
                className="border border-red-200 bg-red-50 px-5 py-3 text-[9px] font-black tracking-[0.12em] text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy === "finalize"
                  ? "FINALIZING..."
                  : "FINALIZE SNAPSHOT"}
              </button>
            </div>

            {totalAllocated >
              campaignPool && (
              <div className="mt-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                Calculated allocation exceeds
                the campaign pool. Increase the
                Chairs-per-DNGT value before
                finalizing.
              </div>
            )}

            {totalAllocated > 0 &&
              totalAllocated <
                campaignPool && (
                <div className="mt-5 border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
                  {formatNumber(
                    remaining,
                  )}{" "}
                  DNGT remains unallocated. It
                  will not be redistributed
                  automatically.
                </div>
              )}
          </section>

          {campaign.status ===
            "FINALIZED" && (
            <section className="mt-6 flex items-start gap-3 border border-green-200 bg-green-50 p-5">
              <ShieldCheck
                size={18}
                className="mt-0.5 text-green-700"
              />

              <div>
                <p className="text-sm font-black text-green-800">
                  ALLOCATION SNAPSHOT
                  FINALIZED
                </p>

                <p className="mt-1 text-sm text-green-700">
                  The Chair snapshot and DNGT
                  allocations are now locked
                  for this campaign.
                </p>
              </div>
            </section>
          )}

          {campaign.status ===
            "CANCELLED" && (
            <section className="mt-6 flex items-start gap-3 border border-red-200 bg-red-50 p-5">
              <XCircle
                size={18}
                className="mt-0.5 text-red-700"
              />

              <div>
                <p className="text-sm font-black text-red-800">
                  CAMPAIGN CANCELLED
                </p>

                <p className="mt-1 text-sm text-red-700">
                  This campaign is closed. Its
                  historical records have been
                  preserved.
                </p>
              </div>
            </section>
          )}

          <section className="mt-6 rounded-2xl border border-[#003B73]/10 bg-white">
            <div className="border-b border-[#003B73]/10 p-5 md:p-6">
              <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
                ALLOCATIONS
              </p>

              <h2 className="mt-1 text-lg font-black text-[#003B73]">
                Recipients
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="border-b border-[#003B73]/10 text-left">
                    {[
                      "USER",
                      "WALLET",
                      "CHAIRS",
                      "ALLOCATION",
                      "%",
                      "STATUS",
                    ].map(
                      (heading) => (
                        <th
                          key={heading}
                          className="px-6 py-4 text-[8px] font-black tracking-[0.12em] text-[#003B73]/35"
                        >
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center text-[9px] font-black tracking-[0.12em] text-[#003B73]/25"
                      >
                        LOADING AIRDROP DATA
                      </td>
                    </tr>
                  ) : sortedRows.length ===
                    0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center text-[9px] font-black tracking-[0.12em] text-[#003B73]/25"
                      >
                        NO ALLOCATIONS GENERATED
                      </td>
                    </tr>
                  ) : (
                    sortedRows.map(
                      (row) => (
                        <tr
                          key={row.id}
                          className="border-b border-[#003B73]/7 last:border-0"
                        >
                          <td className="px-6 py-4">
                            <div className="text-[10px] font-black text-[#003B73]">
                              {row.username ??
                                "—"}
                            </div>
                          </td>

                          <td className="px-6 py-4 text-[9px] text-[#003B73]/50">
                            {shortWallet(
                              row.wallet_address,
                            )}
                          </td>

                          <td className="px-6 py-4 text-[10px] font-bold text-[#003B73]">
                            {formatNumber(
                              Number(
                                row.chairs_snapshot ??
                                  0,
                              ),
                            )}
                          </td>

                          <td className="px-6 py-4 text-[10px] font-black text-[#0057A8]">
                            {formatNumber(
                              Number(
                                row.token_amount,
                              ),
                            )}
                          </td>

                          <td className="px-6 py-4 text-[10px] text-[#003B73]/50">
                            {Number(
                              row.allocation_percentage ??
                                0,
                            ).toFixed(4)}
                            %
                          </td>

                          <td className="px-6 py-4">
                            <StatusPill
                              status={
                                row.claim_status
                              }
                            />
                          </td>
                        </tr>
                      ),
                    )
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

    </main>
  );
}

/*
 * ============================================================
 * CAMPAIGN FORM
 * ============================================================
 */

function CampaignForm({
  name,
  setName,
  description,
  setDescription,
  pool,
  setPool,
  chairsPerDngt,
  setChairsPerDngt,
  minimumChairs,
  setMinimumChairs,
  startsAt,
  setStartsAt,
  endsAt,
  setEndsAt,
  disabled = false,
}: {
  name: string;
  setName: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  pool: string;
  setPool: (value: string) => void;
  chairsPerDngt: string;
  setChairsPerDngt: (value: string) => void;
  minimumChairs: string;
  setMinimumChairs: (value: string) => void;
  startsAt: string;
  setStartsAt: (value: string) => void;
  endsAt: string;
  setEndsAt: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Field
        label="CAMPAIGN NAME"
        value={name}
        onChange={setName}
        disabled={disabled}
      />

      <Field
        label="DNGT TO DISTRIBUTE"
        value={pool}
        onChange={setPool}
        type="number"
        disabled={disabled}
        placeholder="50000000"
      />

      <Field
        label="CHAIRS PER 1 DNGT"
        value={chairsPerDngt}
        onChange={setChairsPerDngt}
        type="number"
        disabled={disabled}
        placeholder="10"
      />

      <Field
        label="MINIMUM CHAIRS"
        value={minimumChairs}
        onChange={setMinimumChairs}
        type="number"
        disabled={disabled}
        placeholder="1"
      />

      <Field
        label="START DATE"
        value={startsAt}
        onChange={setStartsAt}
        type="datetime-local"
        disabled={disabled}
      />

      <Field
        label="END DATE"
        value={endsAt}
        onChange={setEndsAt}
        type="datetime-local"
        disabled={disabled}
      />

      <div className="md:col-span-2">
        <label className="text-[8px] font-black tracking-[0.12em] text-[#003B73]/40">
          DESCRIPTION
        </label>

        <textarea
          value={description}
          onChange={(event) =>
            setDescription(
              event.target.value,
            )
          }
          disabled={disabled}
          rows={3}
          className="mt-2 w-full resize-none border border-[#003B73]/10 bg-[#F4F6F7] px-4 py-3 text-sm text-[#003B73] outline-none focus:border-[#0057A8] disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>
    </div>
  );
}

/*
 * ============================================================
 * FIELD
 * ============================================================
 */

function Field({
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  disabled?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="text-[8px] font-black tracking-[0.12em] text-[#003B73]/40">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        disabled={disabled}
        placeholder={placeholder}
        className="mt-2 w-full border border-[#003B73]/10 bg-[#F4F6F7] px-4 py-3 text-sm text-[#003B73] outline-none focus:border-[#0057A8] disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>
  );
}

/*
 * ============================================================
 * METRIC
 * ============================================================
 */

function Metric({
  label,
  value,
  suffix,
  icon,
}: {
  label: string;
  value: string;
  suffix: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
          {label}
        </div>

        <div className="text-[#0057A8]">
          {icon}
        </div>
      </div>

      <div className="mt-3 text-2xl font-black text-[#003B73]">
        {value}
      </div>

      <div className="mt-1 text-[8px] font-black tracking-[0.1em] text-[#003B73]/35">
        {suffix}
      </div>
    </div>
  );
}

/*
 * ============================================================
 * PREVIEW STAT
 * ============================================================
 */

function PreviewStat({
  label,
  value,
  suffix,
}: {
  label: string;
  value: number;
  suffix?: string;
}) {
  return (
    <div className="border border-[#003B73]/8 bg-[#F4F6F7] p-4">
      <div className="text-xl font-black text-[#003B73]">
        {formatNumber(value)}
      </div>

      <div className="mt-1 text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
        {label}
        {suffix
          ? ` · ${suffix}`
          : ""}
      </div>
    </div>
  );
}

/*
 * ============================================================
 * STATUS
 * ============================================================
 */

function StatusPill({
  status,
}: {
  status: string;
}) {
  const normalized =
    status.toUpperCase();

  const positive =
    normalized === "FINALIZED" ||
    normalized === "CLAIMED" ||
    normalized === "CONFIRMED";

  const negative =
    normalized === "FAILED" ||
    normalized === "REJECTED" ||
    normalized === "CANCELLED";

  return (
    <span
      className={`inline-flex px-2 py-1 text-[8px] font-black tracking-[0.08em] ${
        positive
          ? "bg-green-50 text-green-700"
          : negative
            ? "bg-red-50 text-red-600"
            : "bg-yellow-50 text-yellow-700"
      }`}
    >
      {normalized}
    </span>
  );
}

/*
 * ============================================================
 * HELPERS
 * ============================================================
 */

function formatNumber(value: number) {
  return value.toLocaleString(
    undefined,
    {
      maximumFractionDigits: 6,
    },
  );
}

function shortWallet(
  wallet: string | null,
) {
  if (!wallet) return "—";

  return `${wallet.slice(
    0,
    6,
  )}...${wallet.slice(-4)}`;
}

function toDatetimeLocal(
  value: string | null,
) {
  if (!value) return "";

  const date = new Date(value);

  const pad = (number: number) =>
    String(number).padStart(2, "0");

  return `${date.getFullYear()}-${pad(
    date.getMonth() + 1,
  )}-${pad(
    date.getDate(),
  )}T${pad(
    date.getHours(),
  )}:${pad(
    date.getMinutes(),
  )}`;
}
