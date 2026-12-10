import { IS_SUPABASE_CONFIGURED } from "@/lib/supabase/env";
import { getVerifiedClaims } from "@/lib/supabase/server";
import { getDb, isDatabaseConfigured } from "@/lib/backend/db";
import { AuthzError, requireAdminAal2 } from "@/lib/backend/authz";

/**
 * Admin gate (Phase 5): three layers — RLS in the DB, this server
 * check on every admin page/action, and the UI redirect. Admin =
 * profiles.role='admin' AND an aal2 (TOTP) session. Role never comes
 * from JWT metadata. Fails closed when env is not configured.
 */
export type AdminGate =
  | { state: "unconfigured" }
  | { state: "signed-out" }
  | { state: "forbidden"; email: string | null }
  | { state: "mfa-required"; email: string | null }
  | { state: "ok"; email: string | null };

export async function getAdminGate(): Promise<AdminGate> {
  if (!IS_SUPABASE_CONFIGURED || !isDatabaseConfigured()) {
    return { state: "unconfigured" };
  }
  const claims = await getVerifiedClaims();
  if (!claims) return { state: "signed-out" };
  const email = typeof claims.email === "string" ? claims.email : null;
  try {
    await requireAdminAal2(getDb(), claims);
    return { state: "ok", email };
  } catch (error) {
    if (error instanceof AuthzError && error.code === "MFA_REQUIRED") {
      return { state: "mfa-required", email };
    }
    return { state: "forbidden", email };
  }
}
