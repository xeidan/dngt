import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "./components/admin-sidebar";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

if (profile?.role !== "ADMIN") {
  throw new Error(
    `ADMIN ROLE CHECK FAILED: user=${user.email} profile=${JSON.stringify(profile)}`
  );
}

  const { data: aal, error: aalError } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

  if (
    aalError ||
    aal.currentLevel !== "aal2"
  ) {
    redirect("/admin/mfa");
  }

  return (
    <div className="min-h-screen bg-[#F4F6F7]">
      <AdminSidebar />
      <main className="lg:ml-64">
        {children}
      </main>
    </div>
  );
}