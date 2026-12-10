import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ensureProfile } from "@/lib/backend/accounts";
import { getDb, isDatabaseConfigured } from "@/lib/backend/db";

/**
 * Supabase Auth callback (Google OAuth / email links).
 * Exchanges the one-time code for a session (cookies written by the
 * SSR client), creates the customer profile on first sign-in, then
 * redirects to the internal `next` path. Guest-order claiming is
 * deliberately NOT done here — the phone is unverified (see
 * accounts.ts abuse boundary; Ahmed's decision before launch).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/account";
  const next =
    nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/account";

  const supabase = await createSupabaseServerClient();
  if (!supabase || !code) {
    return NextResponse.redirect(`${origin}/account?auth=error`);
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(`${origin}/account?auth=error`);
  }

  if (isDatabaseConfigured()) {
    try {
      const { data } = await supabase.auth.getClaims();
      const claims = data?.claims as Record<string, unknown> | undefined;
      const metadata = (claims?.user_metadata ?? {}) as Record<
        string,
        unknown
      >;
      const fullName =
        typeof metadata.full_name === "string"
          ? metadata.full_name
          : typeof metadata.name === "string"
            ? metadata.name
            : null;
      if (claims) await ensureProfile(getDb(), claims, { fullName });
    } catch {
      // Profile creation is retried on the account page; a failure here
      // must not strand a freshly signed-in customer on an error page.
    }
  }

  return NextResponse.redirect(`${origin}${next}`);
}
