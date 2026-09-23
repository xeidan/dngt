import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export type SecuritySeverity =
  | "INFO"
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export async function logSecurityEvent({
  eventType,
  severity = "INFO",
  userId = null,
  ipAddress = null,
  userAgent = null,
  path = null,
  method = null,
  statusCode = null,
  success = false,
  details = {},
}: {
  eventType: string;
  severity?: SecuritySeverity;
  userId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  path?: string | null;
  method?: string | null;
  statusCode?: number | null;
  success?: boolean;
  details?: Record<string, unknown>;
}) {
  try {
    const admin = createAdminClient();

    await admin.from("security_events").insert({
      event_type: eventType,
      severity,
      user_id: userId,
      ip_address: ipAddress,
      user_agent: userAgent,
      path,
      method,
      status_code: statusCode,
      success,
      details,
    });
  } catch (error) {
    console.error(
      "[SECURITY LOG ERROR]",
      error,
    );
  }
}