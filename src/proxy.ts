import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { createServerClient } from "@supabase/ssr";

const PROTECTED_ROUTES = [
  "/dashboard",
  "/tokenomics",
];

function isProtectedRoute(
  pathname: string,
) {
  return PROTECTED_ROUTES.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`),
  );
}

export async function proxy(
  request: NextRequest,
) {
  let response = NextResponse.next({
    request,
  });

  const supabase =
    createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },

          setAll(cookiesToSet) {
            cookiesToSet.forEach(
              ({
                name,
                value,
                options,
              }) => {
                request.cookies.set(
                  name,
                  value,
                );

                response = NextResponse.next({
                  request,
                });

                response.cookies.set(
                  name,
                  value,
                  options,
                );
              },
            );
          },
        },
      },
    );

  /*
   * IMPORTANT:
   *
   * getUser() validates the current Supabase
   * session against Supabase.
   *
   * Do not use getSession() here as the
   * authorization check.
   */

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname =
    request.nextUrl.pathname;

  if (
    isProtectedRoute(pathname) &&
    !user
  ) {
    const loginUrl =
      request.nextUrl.clone();

    loginUrl.pathname = "/login";

    /*
     * Preserve the exact protected destination.
     *
     * /tokenomics
     *     ↓
     * /login?next=/tokenomics
     */

    loginUrl.searchParams.set(
      "next",
      pathname +
        request.nextUrl.search,
    );

    return NextResponse.redirect(
      loginUrl,
    );
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Run on application routes but skip
     * Next.js internals and static assets.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};