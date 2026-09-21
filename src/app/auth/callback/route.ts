import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: Request,
) {
  const requestUrl = new URL(request.url);

  const code =
    requestUrl.searchParams.get("code");

  const requestedPath =
    requestUrl.searchParams.get("next");

  const nextPath =
    requestedPath &&
    requestedPath.startsWith("/") &&
    !requestedPath.startsWith("//")
      ? requestedPath
      : "/dashboard";

  const supabase = await createClient();

  /*
   * Supabase email verification / OAuth callback
   */

  if (code) {
    const {
      error,
    } = await supabase.auth.exchangeCodeForSession(
      code,
    );

    if (error) {
      return NextResponse.redirect(
        new URL(
          "/login?error=verification_failed",
          requestUrl.origin,
        ),
      );
    }
  }

  /*
   * Successful verification.
   *
   * Send the user where they originally intended
   * to go.
   */

  return NextResponse.redirect(
    new URL(
      nextPath,
      requestUrl.origin,
    ),
  );
}