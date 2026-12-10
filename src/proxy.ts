import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./lib/i18n/routing";
import { refreshSupabaseSession } from "./lib/supabase/proxy";

const handleI18nRouting = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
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
