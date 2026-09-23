import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { createServerClient } from "@supabase/ssr";

const PROTECTED_ROUTES = [
  "/dashboard",
  "/tokenomics",
];

const ADMIN_ROUTE = "/admin";
const ADMIN_LOGIN_ROUTE = "/admin/login";

function isProtectedRoute(pathname: string) {
  return PROTECTED_ROUTES.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`),
  );
}

function isAdminRoute(pathname: string) {
  return (
    pathname === ADMIN_ROUTE ||
    pathname.startsWith(`${ADMIN_ROUTE}/`)
  );
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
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
          cookiesToSet.forEach(
            ({ name, value, options }) => {
              request.cookies.set(name, value);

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

  const pathname = request.nextUrl.pathname;

  /*
   * ============================================================
   * REFERRAL LINKS
   * ============================================================
   *
   * Public:
   *
   * /@xeidan
   *
   * Becomes:
   *
   * /signup?ref=xeidan
   */

  if (
    pathname.startsWith("/@") &&
    pathname.length > 2 &&
    !pathname.slice(2).includes("/")
  ) {
    const username = pathname
      .slice(2)
      .trim()
      .toLowerCase();

    if (
      username &&
      /^[a-z][a-z0-9_]{2,19}$/.test(username)
    ) {
      const { data: referralUsername } =
        await supabase.rpc(
          "get_referral_username",
          {
            p_username: username,
          },
        );

      if (referralUsername) {
        const signupUrl =
          request.nextUrl.clone();

        signupUrl.pathname = "/signup";
        signupUrl.search = "";

        signupUrl.searchParams.set(
          "ref",
          referralUsername,
        );

        return NextResponse.redirect(
          signupUrl,
        );
      }
    }

    return new NextResponse(
      "Referral username not found",
      {
        status: 404,
      },
    );
  }

  /*
   * ============================================================
   * AUTHENTICATION
   * ============================================================
   */

  const {
    data: { user },
  } = await supabase.auth.getUser();

  /*
   * ============================================================
   * ADMIN LOGIN
   * ============================================================
   *
   * This route remains publicly accessible.
   */

  if (pathname === ADMIN_LOGIN_ROUTE) {
    return response;
  }

  /*
   * ============================================================
   * ADMIN AREA
   * ============================================================
   *
   * Authentication is required before entering
   * any /admin route.
   *
   * The admin role is checked server-side
   * by the admin layout.
   */

  if (isAdminRoute(pathname) && !user) {
    const loginUrl =
      request.nextUrl.clone();

    loginUrl.pathname =
      ADMIN_LOGIN_ROUTE;

    loginUrl.searchParams.set(
      "next",
      pathname + request.nextUrl.search,
    );

    return NextResponse.redirect(
      loginUrl,
    );
  }

  /*
   * ============================================================
   * NORMAL APPLICATION PROTECTED ROUTES
   * ============================================================
   */

  if (
    isProtectedRoute(pathname) &&
    !user
  ) {
    const loginUrl =
      request.nextUrl.clone();

    loginUrl.pathname = "/login";

    loginUrl.searchParams.set(
      "next",
      pathname + request.nextUrl.search,
    );

    return NextResponse.redirect(
      loginUrl,
    );
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};