import {
  IS_ADMIN_SUPABASE_ENABLED,
  IS_SUPABASE_CONFIGURED,
} from "@/lib/supabase/env";
import {
  createSupabaseServerClient,
  getVerifiedClaims,
} from "@/lib/supabase/server";
import { getDb, isDatabaseConfigured } from "@/lib/backend/db";
import { AuthzError, requireAdminAal2 } from "@/lib/backend/authz";

/**
 * Admin gate: behind NEXT_PUBLIC_DASHBOARD_BACKEND=supabase (DEV/preview
 * only; default off = live dashboard unchanged). Admin =
 * profiles.role='admin' AND an aal2 (TOTP) session. Role never comes
 * from JWT metadata. Fails closed when env is not configured.
 *
 * Role lookup prefers the direct DB connection; when DATABASE_URL is
 * not set (DEV preview) or the direct connection fails, it falls back
 * to reading the caller's own profile through RLS ("Users can view own
 * profile") with the publishable key — same source of truth, no secret
 * in the browser. A connection failure must never read as "not admin";
 * only an AuthzError from a successful lookup decides forbidden/mfa.
 * Either path still requires role='admin' AND an aal2 session.
 */
export type AdminGate =
  | { state: "unconfigured" }
  | { state: "signed-out" }
  | { state: "forbidden"; email: string | null }
  | { state: "mfa-required"; email: string | null }
  | { state: "ok"; email: string | null };

export async function getAdminGate(): Promise<AdminGate> {
  if (!IS_ADMIN_SUPABASE_ENABLED || !IS_SUPABASE_CONFIGURED) {
    return { state: "unconfigured" };
  }
  const claims = await getVerifiedClaims();
  if (!claims) return { state: "signed-out" };
  const email = typeof claims.email === "string" ? claims.email : null;

  if (isDatabaseConfigured()) {
    try {
      await requireAdminAal2(getDb(), claims);
      return { state: "ok", email };
    } catch (error) {
      if (error instanceof AuthzError) {
        if (error.code === "MFA_REQUIRED") {
          return { state: "mfa-required", email };
        }
        return { state: "forbidden", email };
      }
      // Direct DB connection failed (bad URL/password, pooler down):
      // fall through to the RLS profile check below instead of
      // reporting the admin as forbidden.
    }
  }

  const supabase = await createSupabaseServerClient();
  const userId = typeof claims.sub === "string" ? claims.sub : null;
  if (!supabase || !userId) return { state: "forbidden", email };
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  if (error || profile?.role !== "admin") {
    return { state: "forbidden", email };
  }
  // Fail safe: only an explicit aal2 claim counts as TOTP-complete.
  if (claims.aal !== "aal2") return { state: "mfa-required", email };
  return { state: "ok", email };
}
