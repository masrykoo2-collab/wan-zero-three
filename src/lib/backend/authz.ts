/**
 * One Zero Three — server-side authorization helpers (Phase 5, Step 1)
 *
 * Every future handler (Next.js route, Flutter API) resolves the caller
 * through this module before touching account/order/admin data. Three
 * layers, by design (approval package, Phase 5):
 *   1. RLS policies in the database (migrations 0001+0002),
 *   2. these server-side checks in every handler,
 *   3. the dashboard UI gate (Phase 6).
 * RLS alone cannot enforce AAL2 for every path, and the server writer
 * connection bypasses RLS — so this layer is governing, not decorative.
 *
 * Rules enforced here:
 * - Role comes ONLY from public.profiles.role. JWT user_metadata /
 *   app_metadata role claims are never read (PoC-proven escalation path:
 *   a customer can write user_metadata.role='admin' into their own JWT).
 * - AAL2 shape mirrors the RLS helpers exactly (can_access_ops /
 *   can_manage_catalog in migration 0001): manager/staff act by role;
 *   an admin session must ALSO be aal2 (TOTP is admin-only by decision,
 *   so manager/staff have no second factor to present). Consequence,
 *   flagged to Ahmed in Phase 4: a future manager has more direct DB
 *   read access than Ahmed's own aal1 session.
 * - Missing/unknown aal claim fails safe to 'aal1'.
 *
 * Claims input is the ALREADY-VERIFIED JWT claims object (Supabase Auth
 * verifies the signature before this code runs — getClaims()/getUser()
 * in the handler). This module validates shape, never signature.
 *
 * TEST/DEVELOPMENT ONLY at this phase — no production data.
 */
import { eq, sql } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
import { profiles } from './schema';

export type Db = PostgresJsDatabase<typeof schema>;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

export type Role = 'admin' | 'manager' | 'staff';
export type Aal = 'aal1' | 'aal2';

export type AuthzErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'MFA_REQUIRED'
  | 'PROFILE_NOT_FOUND';

export class AuthzError extends Error {
  code: AuthzErrorCode;
  constructor(code: AuthzErrorCode, message: string) {
    super(message);
    this.name = 'AuthzError';
    this.code = code;
  }
}

/** Verified JWT claims, reduced to the only fields authorization may use. */
export interface SessionClaims {
  userId: string;
  aal: Aal;
  email: string | null;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Validate the shape of a verified claims object. Anything role-shaped
 * in the JWT (user_metadata.role, app_metadata.role, the Postgres
 * `role` claim) is deliberately dropped here so no downstream code can
 * accidentally trust it.
 */
export function parseSessionClaims(raw: unknown): SessionClaims {
  if (!raw || typeof raw !== 'object') {
    throw new AuthzError('UNAUTHENTICATED', 'no session claims');
  }
  const c = raw as Record<string, unknown>;
  const sub = c.sub;
  if (typeof sub !== 'string' || !UUID_RE.test(sub)) {
    throw new AuthzError('UNAUTHENTICATED', 'session claims have no valid subject');
  }
  return {
    userId: sub,
    // Fail safe: only an explicit 'aal2' counts as MFA-complete.
    aal: c.aal === 'aal2' ? 'aal2' : 'aal1',
    email: typeof c.email === 'string' && c.email.includes('@') ? c.email : null,
  };
}

export type ProfileRow = typeof profiles.$inferSelect;

/** A resolved caller: verified claims + role from profiles (sole truth). */
export interface Actor {
  userId: string;
  aal: Aal;
  email: string | null;
  role: Role | null; // null = regular customer
  profile: ProfileRow | null;
}

/** Load the caller's profile and resolve their role from the DB only. */
export async function resolveActor(db: Db | Tx, rawClaims: unknown): Promise<Actor> {
  const claims = parseSessionClaims(rawClaims);
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, claims.userId));
  const role =
    profile?.role === 'admin' || profile?.role === 'manager' || profile?.role === 'staff'
      ? profile.role
      : null;
  return { ...claims, role, profile: profile ?? null };
}

/** Any signed-in user. Profile existence is ensureProfile's job (accounts.ts). */
export function requireCustomer(rawClaims: unknown): SessionClaims {
  return parseSessionClaims(rawClaims);
}

/** Mirror of public.can_access_ops(): manager/staff by role, admin+aal2. */
export function isOpsActor(actor: Actor): boolean {
  return (
    actor.role === 'manager' ||
    actor.role === 'staff' ||
    (actor.role === 'admin' && actor.aal === 'aal2')
  );
}

/** Mirror of public.can_manage_catalog(): manager by role, admin+aal2. */
export function isCatalogManager(actor: Actor): boolean {
  return actor.role === 'manager' || (actor.role === 'admin' && actor.aal === 'aal2');
}

function opsRejection(actor: Actor): AuthzError {
  // Distinct code so the UI can prompt for TOTP instead of a dead end.
  if (actor.role === 'admin' && actor.aal !== 'aal2') {
    return new AuthzError('MFA_REQUIRED', 'admin session must complete TOTP (aal2)');
  }
  return new AuthzError('FORBIDDEN', 'staff role required');
}

/** Operational access (orders, stock, settings) — same shape as RLS. */
export async function requireStaff(db: Db | Tx, rawClaims: unknown): Promise<Actor> {
  const actor = await resolveActor(db, rawClaims);
  if (!isOpsActor(actor)) throw opsRejection(actor);
  return actor;
}

/** Catalog management (products/prices/images) — same shape as RLS. */
export async function requireCatalogManager(
  db: Db | Tx,
  rawClaims: unknown,
): Promise<Actor> {
  const actor = await resolveActor(db, rawClaims);
  if (!isCatalogManager(actor)) throw opsRejection(actor);
  return actor;
}

/** Full admin: role='admin' in profiles AND an aal2 (TOTP) session. */
export async function requireAdminAal2(db: Db | Tx, rawClaims: unknown): Promise<Actor> {
  const actor = await resolveActor(db, rawClaims);
  if (actor.role !== 'admin') {
    throw new AuthzError('FORBIDDEN', 'admin role required');
  }
  if (actor.aal !== 'aal2') {
    throw new AuthzError('MFA_REQUIRED', 'admin session must complete TOTP (aal2)');
  }
  return actor;
}

/**
 * Run `fn` in a transaction as the signed-in user, so RLS applies:
 * SET LOCAL ROLE authenticated + the request.jwt.* settings auth.uid()
 * and auth.jwt() read. Required whenever a handler reads through RLS
 * instead of the service writer — without the role switch the postgres
 * connection silently bypasses every policy (PoC gate P1 finding).
 * Claims are re-serialized from the parsed shape, so forged metadata
 * never reaches the database either.
 */
export async function withUserContext<T>(
  db: Db,
  rawClaims: unknown,
  fn: (tx: Tx, claims: SessionClaims) => Promise<T>,
): Promise<T> {
  const claims = parseSessionClaims(rawClaims);
  const claimsJson = JSON.stringify({
    sub: claims.userId,
    aal: claims.aal,
    role: 'authenticated',
    ...(claims.email ? { email: claims.email } : {}),
  });
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('request.jwt.claims', ${claimsJson}, true)`);
    await tx.execute(
      sql`select set_config('request.jwt.claim.sub', ${claims.userId}, true)`,
    );
    await tx.execute(sql`set local role authenticated`);
    return fn(tx, claims);
  });
}

/** Same, as the anonymous role (guest paths that go through RLS/RPC). */
export async function withAnonContext<T>(
  db: Db,
  fn: (tx: Tx) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('request.jwt.claims', '{"role":"anon"}', true)`);
    await tx.execute(sql`select set_config('request.jwt.claim.sub', '', true)`);
    await tx.execute(sql`set local role anon`);
    return fn(tx);
  });
}

// ---------------------------------------------------------------------------
// Session invalidation on role change
// ---------------------------------------------------------------------------
// A role change must kill the target's existing sessions: their JWT keeps
// the old aal/claims until refresh, and a demoted admin must not ride an
// aal2 session. Production mechanism (wired when Supabase Auth lands):
// call the Auth Admin API sign-out for the user (service key, server
// only — POST /auth/v1/admin/users/{id}/logout with scope 'global'), or
// equivalently delete their auth.sessions + auth.refresh_tokens rows.
// Handlers pass that as the hook; it runs AFTER the role-change
// transaction commits (invalidating before commit could log the user
// out of a change that then rolls back). If the hook throws, the role
// change stands and the caller must retry invalidation — accounts.ts
// surfaces that as a distinct error instead of hiding it.
export type SessionInvalidator = (
  userId: string,
  reason: 'role_changed' | 'role_removed',
) => Promise<void>;

/** Default until Auth wiring lands: records nothing, invalidates nothing. */
export const noopSessionInvalidator: SessionInvalidator = async () => {};
