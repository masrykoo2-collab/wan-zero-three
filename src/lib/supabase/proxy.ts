import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import {
  IS_SUPABASE_CONFIGURED,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
} from "./env";

/**
 * Refresh the Supabase session (rotating auth cookies) on top of the
 * response next-intl already produced, without disturbing i18n routing.
 *
 * No-op — returns the intl response untouched — when Supabase is not
 * configured or the request carries no Supabase auth cookie, so
 * anonymous storefront traffic pays nothing and behaves exactly as
 * before the backend existed.
 */
export async function refreshSupabaseSession(
  request: NextRequest,
  response: NextResponse,
): Promise<NextResponse> {
  if (!IS_SUPABASE_CONFIGURED) return response;
  const hasAuthCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));
  if (!hasAuthCookie) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // Auth-cookie responses must never be cached by a CDN.
        Object.entries(headers).forEach(([key, value]) =>
          response.headers.set(key, value),
        );
      },
    },
  });

  // getClaims() refreshes an expiring session first, then verifies.
  // Result is intentionally unused here — authorization happens in
  // handlers (authz.ts), never in the proxy.
  await supabase.auth.getClaims();
  return response;
}
