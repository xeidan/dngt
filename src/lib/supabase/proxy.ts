import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
    const pathname = request.nextUrl.pathname;

  if (
    pathname.startsWith("/@") &&
    pathname.length > 2 &&
    !pathname.includes("/", 2)
  ) {
    const username = pathname.slice(2);

    const referralUrl = request.nextUrl.clone();

    referralUrl.pathname = `/referral/${username}`;

    return NextResponse.rewrite(referralUrl);
  }
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  // Refresh/validate the current authentication token.
  // Do not redirect here yet.
  // Route protection will be handled separately.
  await supabase.auth.getClaims();

  return supabaseResponse;
}