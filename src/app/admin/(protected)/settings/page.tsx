import { createClient } from "@/lib/supabase/server";

export default async function AdminSecurityPage() {
  const supabase = await createClient();

  const { data: events } = await supabase
    .from("security_events")
    .select(
      `
        id,
        event_type,
        severity,
        user_id,
        ip_address,
        user_agent,
        path,
        method,
        status_code,
        success,
        details,
        created_at
      `,
    )
    .order("created_at", { ascending: false })
    .limit(100);

  const rows = events ?? [];

  const failedEvents = rows.filter(
    (event) => !event.success,
  );

  const criticalEvents = rows.filter(
    (event) =>
      event.severity === "CRITICAL" ||
      event.severity === "HIGH",
  );

  const uniqueIps = new Set(
    rows
      .map((event) => event.ip_address)
      .filter(Boolean),
  ).size;

  const failedLogins = rows.filter(
    (event) =>
      event.event_type === "ADMIN_LOGIN_FAILED",
  ).length;

  const failedMfa = rows.filter(
    (event) =>
      event.event_type === "ADMIN_MFA_FAILED",
  ).length;

  const deniedAccess = rows.filter(
    (event) =>
      event.event_type === "ADMIN_ACCESS_DENIED" ||
      event.event_type === "ADMIN_API_FORBIDDEN" ||
      event.event_type === "ADMIN_API_UNAUTHORIZED",
  ).length;

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      {/* HEADER */}

      <div className="mb-8">
        <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
          SETTINGS / SECURITY
        </p>

        <h1 className="mt-2 text-2xl font-black text-[#003B73]">
          Security
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#003B73]/50">
          Monitor administrator authentication,
          unauthorized access attempts and security
          events across DNGT.
        </p>
      </div>

      {/* SECURITY STATUS */}

      <section className="mb-8 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
              SECURITY STATUS
            </p>

            <h2 className="mt-2 text-xl font-black text-[#003B73]">
              ADMIN PROTECTION ACTIVE
            </h2>

            <p className="mt-2 max-w-xl text-xs leading-5 text-[#003B73]/45">
              Administrator access requires an authenticated
              account, ADMIN role and AAL2 MFA verification.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="h-3 w-3 rounded-full bg-green-500" />

            <span className="text-[9px] font-black tracking-[0.12em] text-green-700">
              PROTECTED
            </span>
          </div>
        </div>
      </section>

      {/* METRICS */}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Metric
          label="SECURITY EVENTS"
          value={rows.length.toString()}
        />

        <Metric
          label="FAILED EVENTS"
          value={failedEvents.length.toString()}
        />

        <Metric
          label="HIGH / CRITICAL"
          value={criticalEvents.length.toString()}
        />

        <Metric
          label="FAILED LOGINS"
          value={failedLogins.toString()}
        />

        <Metric
          label="FAILED MFA"
          value={failedMfa.toString()}
        />
      </div>

      {/* ATTACK SUMMARY */}

      <section className="mt-8 grid gap-5 lg:grid-cols-3">
        <SecurityCard
          title="Unauthorized access"
          value={deniedAccess.toString()}
          description="Blocked requests attempting to access protected administrator resources."
        />

        <SecurityCard
          title="Suspicious IPs"
          value={uniqueIps.toString()}
          description="Unique IP addresses represented in the recent security event log."
        />

        <SecurityCard
          title="MFA protection"
          value="AAL2"
          description="Administrator sessions require a verified second authentication factor."
        />
      </section>

      {/* EVENTS */}

      <section className="mt-8 overflow-hidden rounded-2xl border border-[#003B73]/10 bg-white">
        <div className="flex flex-col gap-2 border-b border-[#003B73]/10 px-6 py-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
              THREAT MONITOR
            </p>

            <h2 className="mt-1 text-sm font-black text-[#003B73]">
              Recent Security Events
            </h2>
          </div>

          <span className="text-[8px] font-black tracking-[0.12em] text-[#003B73]/35">
            LAST 100 EVENTS
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px]">
            <thead>
              <tr className="border-b border-[#003B73]/10 text-left">
                <Th>TIME</Th>
                <Th>EVENT</Th>
                <Th>SEVERITY</Th>
                <Th>IP ADDRESS</Th>
                <Th>PATH</Th>
                <Th>RESULT</Th>
              </tr>
            </thead>

            <tbody>
              {rows.map((event) => (
                <tr
                  key={event.id}
                  className="border-b border-[#003B73]/5 last:border-0"
                >
                  <Td>
                    {new Date(
                      event.created_at,
                    ).toLocaleString()}
                  </Td>

                  <Td>
                    <div className="font-black text-[#003B73]">
                      {event.event_type}
                    </div>

                    {event.method && (
                      <div className="mt-1 font-mono text-[8px] text-[#003B73]/35">
                        {event.method}
                      </div>
                    )}
                  </Td>

                  <Td>
                    <Severity
                      value={event.severity}
                    />
                  </Td>

                  <Td>
                    <span className="font-mono text-[9px] text-[#003B73]/60">
                      {event.ip_address ?? "UNKNOWN"}
                    </span>
                  </Td>

                  <Td>
                    <span className="font-mono text-[9px] text-[#003B73]/60">
                      {event.path ?? "—"}
                    </span>
                  </Td>

                  <Td>
                    <span
                      className={
                        event.success
                          ? "font-black text-green-600"
                          : "font-black text-red-600"
                      }
                    >
                      {event.success
                        ? "SUCCESS"
                        : "BLOCKED"}
                    </span>
                  </Td>
                </tr>
              ))}

              {!rows.length && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-20 text-center text-sm text-[#003B73]/40"
                  >
                    No security events recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECURITY CONFIGURATION */}

      <section className="mt-8 rounded-2xl border border-[#003B73]/10 bg-white p-6">
        <div className="mb-6">
          <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
            CONFIGURATION
          </p>

          <h2 className="mt-2 text-lg font-black text-[#003B73]">
            Administrator Security Controls
          </h2>
        </div>

        <div className="divide-y divide-[#003B73]/5">
          <SecurityRow
            label="Administrator role verification"
            value="ENABLED"
          />

          <SecurityRow
            label="Two-factor authentication"
            value="TOTP / AAL2"
          />

          <SecurityRow
            label="Security event logging"
            value="ENABLED"
          />

          <SecurityRow
            label="Unauthorized access monitoring"
            value="ENABLED"
          />

          <SecurityRow
            label="Failed authentication monitoring"
            value="ENABLED"
          />
        </div>
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-5">
      <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </p>

      <p className="mt-3 text-2xl font-black text-[#003B73]">
        {value}
      </p>
    </div>
  );
}

function SecurityCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-6">
      <p className="text-[9px] font-black tracking-[0.12em] text-[#003B73]/40">
        {title.toUpperCase()}
      </p>

      <p className="mt-3 text-2xl font-black text-[#003B73]">
        {value}
      </p>

      <p className="mt-3 text-xs leading-5 text-[#003B73]/45">
        {description}
      </p>
    </div>
  );
}

function SecurityRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-4">
      <span className="text-xs font-bold text-[#003B73]/65">
        {label}
      </span>

      <span className="text-[9px] font-black tracking-[0.1em] text-green-700">
        {value}
      </span>
    </div>
  );
}

function Th({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <th className="px-6 py-4 text-[8px] font-black tracking-[0.12em] text-[#003B73]/40">
      {children}
    </th>
  );
}

function Td({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <td className="px-6 py-4 text-[9px] text-[#003B73]/60">
      {children}
    </td>
  );
}

function Severity({
  value,
}: {
  value: string;
}) {
  const styles: Record<string, string> = {
    INFO: "bg-blue-50 text-blue-600",
    LOW: "bg-gray-100 text-gray-600",
    MEDIUM: "bg-yellow-50 text-yellow-700",
    HIGH: "bg-orange-50 text-orange-700",
    CRITICAL: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[8px] font-black ${
        styles[value] ?? "bg-gray-100 text-gray-600"
      }`}
    >
      {value}
    </span>
  );
}