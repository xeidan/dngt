import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

type SecuritySeverity =
  | "INFO"
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

type SecurityEventInput = {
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
};

export async function logSecurityEvent(
  event: SecurityEventInput,
) {
  try {
    const admin = createAdminClient();

    const { error } = await admin
      .from("security_events")
      .insert({
        event_type: event.eventType,
        severity: event.severity ?? "INFO",
        user_id: event.userId ?? null,
        ip_address: event.ipAddress ?? null,
        user_agent: event.userAgent ?? null,
        path: event.path ?? null,
        method: event.method ?? null,
        status_code: event.statusCode ?? null,
        success: event.success ?? false,
        details: event.details ?? {},
      });

    if (error) {
      console.error(
        "[SECURITY LOG] Failed to write event:",
        error,
      );
    }
  } catch (error) {
    console.error(
      "[SECURITY LOG] Unexpected error:",
      error,
    );
  }
}