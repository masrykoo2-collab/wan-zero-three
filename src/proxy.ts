import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./lib/i18n/routing";
import { refreshSupabaseSession } from "./lib/supabase/proxy";

const handleI18nRouting = createMiddleware(routing);

function canonicalRedirect(request: NextRequest): NextResponse | null {
  const { pathname } = request.nextUrl;
  let destination = pathname;

  // Arabic is the unprefixed default locale. Strip a legacy /ar prefix and
  // any trailing slash together so /ar/, /ar/product/x/ etc. are one 308.
  if (destination === "/ar" || destination.startsWith("/ar/")) {
    destination = destination.slice(3) || "/";
  }
  if (destination === "/offers/phone-cases") {
    destination = "/offers/used-iphones";
  } else if (destination === "/en/offers/phone-cases") {
    destination = "/en/offers/used-iphones";
  }
  if (destination.length > 1 && destination.endsWith("/")) {
    destination = destination.replace(/\/+$/, "") || "/";
  }

  if (destination === pathname) return null;
  const url = new URL(
    `${destination}${request.nextUrl.search}`,
    request.nextUrl.origin,
  );
  return NextResponse.redirect(url, 308);
}

export default async function proxy(request: NextRequest) {
  const redirect = canonicalRedirect(request);
  if (redirect) return redirect;

  // i18n routing first (unchanged behaviour), then Supabase session
  // refresh layered onto the same response. The refresh is a no-op
  // for anonymous traffic and when Supabase env is not configured.
  const response = handleI18nRouting(request);
  return refreshSupabaseSession(request, response);
}

export const config = {
  // Match all pathnames except API routes, the Supabase auth callback,
  // Next.js internals, and static files
  matcher: "/((?!api|auth|trpc|_next|_vercel|.*\\..*).*)",
};
