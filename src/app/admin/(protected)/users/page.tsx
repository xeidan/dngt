import { createClient } from "@/lib/supabase/server";

export default async function AdminUsersPage() {
  const supabase = await createClient();

  const { data: users, error } = await supabase
    .from("profiles")
    .select(
      `
        id,
        full_name,
        email,
        referral_code,
        role,
        created_at
      `,
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return (
      <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="font-bold text-red-800">
            Failed to load users
          </h1>

          <p className="mt-2 text-sm text-red-600">
            {error.message}
          </p>
        </div>
      </main>
    );
  }

  const totalUsers = users?.length ?? 0;

  const admins =
    users?.filter((user) => user.role === "ADMIN").length ?? 0;

  const regularUsers =
    users?.filter((user) => user.role !== "ADMIN").length ?? 0;

  return (
    <main className="min-h-screen bg-[#F4F6F7] p-6 lg:p-10">
      <div className="mb-8">
        <p className="text-[9px] font-black tracking-[0.2em] text-[#003B73]/40">
          MANAGEMENT
        </p>

        <h1 className="mt-2 text-2xl font-black text-[#003B73]">
          Users
        </h1>

        <p className="mt-2 text-sm text-[#003B73]/50">
          Manage DNGT accounts and administrator access.
        </p>
      </div>

      {/* METRICS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Metric label="TOTAL USERS" value={totalUsers} />
        <Metric label="REGULAR USERS" value={regularUsers} />
        <Metric label="ADMINS" value={admins} />
      </div>

      {/* USERS */}
      <div className="overflow-hidden rounded-2xl border border-[#003B73]/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="border-b border-[#003B73]/10 bg-[#F8F9FA]">
              <tr>
                {[
                  "User",
                  "Email",
                  "Referral Code",
                  "Role",
                  "Joined",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 text-[8px] font-black tracking-[0.15em] text-[#003B73]/40"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {users?.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-[#003B73]/5 last:border-0"
                >
                  <td className="px-5 py-5">
                    <div className="text-xs font-black text-[#003B73]">
                      {user.full_name || "Unnamed user"}
                    </div>

                    <div className="mt-1 font-mono text-[9px] text-[#003B73]/35">
                      {user.id.slice(0, 8)}...
                    </div>
                  </td>

                  <td className="px-5 py-5 text-xs text-[#003B73]/70">
                    {user.email || "—"}
                  </td>

                  <td className="px-5 py-5">
                    <span className="font-mono text-[10px] text-[#003B73]/60">
                      {user.referral_code || "—"}
                    </span>
                  </td>

                  <td className="px-5 py-5">
                    <RoleBadge role={user.role} />
                  </td>

                  <td className="whitespace-nowrap px-5 py-5 text-[10px] text-[#003B73]/50">
                    {new Date(
                      user.created_at,
                    ).toLocaleString()}
                  </td>
                </tr>
              ))}

              {!users?.length && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-16 text-center text-sm text-[#003B73]/40"
                  >
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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
      <div className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {label}
      </div>

      <div className="mt-2 text-2xl font-black text-[#003B73]">
        {value.toLocaleString()}
      </div>
    </div>
  );
}

function RoleBadge({
  role,
}: {
  role: string | null;
}) {
  const isAdmin = role === "ADMIN";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[8px] font-black tracking-[0.08em] ${
        isAdmin
          ? "bg-[#F5E900] text-[#003B73]"
          : "bg-[#003B73]/5 text-[#003B73]/60"
      }`}
    >
      {isAdmin ? "ADMIN" : "USER"}
    </span>
  );
}