import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import {
  IS_SUPABASE_CONFIGURED,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
} from "./env";

/**
 * Server Supabase client bound to the request cookies (publishable key).
 * A fresh client per call — never shared across requests.
 * Returns null when Supabase env is not configured.
 *
 * SERVER ONLY: import from Server Components, Route Handlers and
 * Server Actions, never from client components.
 */
export async function createSupabaseServerClient() {
  if (!IS_SUPABASE_CONFIGURED) return null;
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component render — cookies cannot be
          // written there. src/proxy.ts refreshes the session and writes
          // the rotated cookies on the response instead.
        }
      },
    },
  });
}

/**
 * Verified JWT claims for the current request, or null when signed out
 * / not configured. getClaims() verifies the signature (JWKS) — this
 * is the only claims source handlers may trust; authz.ts then reduces
 * it to sub/aal/email and reads the role from profiles.
 */
export async function getVerifiedClaims(): Promise<Record<
  string,
  unknown
> | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data) return null;
  return data.claims as Record<string, unknown>;
}
