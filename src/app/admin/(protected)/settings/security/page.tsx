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
    .order("created_at", {
      ascending: false,
    })
    .limit(100);

  const rows = events ?? [];

  const failed = rows.filter(
    (event) => !event.success,
  ).length;

  const highRisk = rows.filter(
    (event) =>
      event.severity === "HIGH" ||
      event.severity === "CRITICAL",
  ).length;

  const denied = rows.filter((event) =>
    [
      "ADMIN_ACCESS_DENIED",
      "ADMIN_API_UNAUTHORIZED",
      "ADMIN_API_MFA_REQUIRED",
    ].includes(event.event_type),
  ).length;

  const uniqueIps = new Set(
    rows
      .map((event) => event.ip_address)
      .filter(Boolean),
  ).size;

  return (
    <main className="min-h-screen bg-[#F4F6F7] px-6 py-10 text-[#003B73] lg:px-10">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8">
          <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
            SETTINGS / SECURITY
          </p>

          <h1 className="mt-2 text-3xl font-black">
            Security Center
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#003B73]/50">
            Monitor administrator authentication,
            unauthorized access and security events.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Metric
            label="EVENTS"
            value={rows.length}
          />

          <Metric
            label="FAILED"
            value={failed}
          />

          <Metric
            label="HIGH RISK"
            value={highRisk}
          />

          <Metric
            label="UNIQUE IPs"
            value={uniqueIps}
          />
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <SecurityCard
            label="ACCESS DENIED"
            value={denied}
          />

          <SecurityCard
            label="MFA PROTECTION"
            value="AAL2"
          />

          <SecurityCard
            label="EVENT LOGGING"
            value="ACTIVE"
          />
        </div>

        <section className="mt-8 overflow-hidden rounded-2xl border border-[#003B73]/10 bg-white">
          <div className="border-b border-[#003B73]/10 px-6 py-5">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#003B73]/40">
              THREAT MONITOR
            </p>

            <h2 className="mt-1 text-lg font-black">
              Recent Security Events
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead>
                <tr className="border-b border-[#003B73]/10 text-left">
                  <Th>TIME</Th>
                  <Th>EVENT</Th>
                  <Th>SEVERITY</Th>
                  <Th>IP</Th>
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
                      <span className="font-black">
                        {event.event_type}
                      </span>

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
                      <span className="font-mono text-[9px]">
                        {event.ip_address ??
                          "UNKNOWN"}
                      </span>
                    </Td>

                    <Td>
                      <span className="font-mono text-[9px]">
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
                      No security events recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-5">
      <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </p>

      <p className="mt-3 text-2xl font-black">
        {typeof value === "number"
          ? value.toLocaleString()
          : value}
      </p>
    </div>
  );
}

function SecurityCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-[#003B73]/10 bg-white p-5">
      <p className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </p>

      <p className="mt-3 text-xl font-black">
        {typeof value === "number"
          ? value.toLocaleString()
          : value}
      </p>
    </div>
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
        styles[value] ??
        "bg-gray-100 text-gray-600"
      }`}
    >
      {value}
    </span>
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