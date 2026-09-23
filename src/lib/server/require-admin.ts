import "server-only";

import { createClient } from "@/lib/supabase/server";
import { logSecurityEvent } from "@/lib/server/security-log";

export async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    await logSecurityEvent({
      eventType: "ADMIN_API_UNAUTHORIZED",
      severity: "HIGH",
      success: false,
      details: {
        reason: "No authenticated user",
      },
    });

    throw new Error("UNAUTHORIZED");
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (
    profileError ||
    profile?.role !== "ADMIN"
  ) {
    await logSecurityEvent({
      eventType: "ADMIN_ACCESS_DENIED",
      severity: "HIGH",
      userId: user.id,
      success: false,
      details: {
        reason: "User does not have ADMIN role",
      },
    });

    throw new Error("FORBIDDEN");
  }

  const {
    data: aal,
    error: aalError,
  } = await supabase.auth.mfa
    .getAuthenticatorAssuranceLevel();

  if (
    aalError ||
    aal?.currentLevel !== "aal2"
  ) {
    await logSecurityEvent({
      eventType: "ADMIN_API_MFA_REQUIRED",
      severity: "HIGH",
      userId: user.id,
      success: false,
      details: {
        currentLevel: aal?.currentLevel ?? null,
        nextLevel: aal?.nextLevel ?? null,
      },
    });

    throw new Error("MFA_REQUIRED");
  }

  return {
    supabase,
    user,
    profile,
  };
}