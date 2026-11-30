import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { BROWSER_SESSION_COOKIE, INVITATION_ACCESS_ENDPOINT, isBrowserSession } from "@/lib/analytics/request";
import { isCheckoutPortalPath } from "@/lib/portal/paths";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";

/**
 * Two jobs, each only where it is needed so public pages never wait on
 * Supabase Auth:
 *
 * - Admin and customer portal: refresh the Supabase auth session cookie so Server Components
 *   see an up-to-date session.
 * - Public invitations: ensure a lightweight anonymous session_id cookie
 *   exists, used only to dedupe "unique visitor" counts on the invitation
 *   analytics, never for fingerprinting or personal data.
 *
 * The marketing pages (landing, catalogue, demos) need neither: the
 * matcher skips them, and the landing page returns straight away.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/" || pathname === INVITATION_ACCESS_ENDPOINT) {
    return NextResponse.next();
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/") || isCheckoutPortalPath(pathname)) {
    return refreshAuthSession(request);
  }

  return ensureSessionCookie(request);
}

function ensureSessionCookie(request: NextRequest) {
  const existing = request.cookies.get(BROWSER_SESSION_COOKIE)?.value;
  if (isBrowserSession(existing)) return NextResponse.next();

  const sessionId = crypto.randomUUID();
  request.cookies.set(BROWSER_SESSION_COOKIE, sessionId);
  const response = NextResponse.next({ request });
  response.cookies.set(BROWSER_SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

async function refreshAuthSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // Verifies the JWT and refreshes it when it has expired. With asymmetric
  // signing keys this is a local check instead of an Auth server roundtrip.
  await supabase.auth.getClaims();

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png|opengraph-image|sitemap.xml|robots.txt|template(?:/|$)|demo(?:/|$)|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|txt|xml)$).*)",
  ],
};
