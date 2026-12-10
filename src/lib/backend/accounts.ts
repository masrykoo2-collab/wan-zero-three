/**
 * One Zero Three — customer account + admin bootstrap logic
 * (Phase 5, Step 1)
 *
 * Framework-free module the future handlers call after Supabase Auth
 * verifies the session (Google sign-in for customers; email+password+
 * TOTP for the admin). This step is the server logic those plug into —
 * no OAuth client, no real admin account yet.
 *
 * Rules enforced here:
 * - Every query is owner-scoped from the verified claims subject. A
 *   client-sent customerId is never read. RLS (migration 0001) is the
 *   second layer; tests prove both.
 * - profiles.role is never set from claims/metadata. ensureProfile
 *   creates role=NULL; only bootstrapFirstAdmin / changeRole write role,
 *   both audited.
 * - Guest-order claiming matches by canonical Egyptian mobile number
 *   (see claimGuestOrders for the exact rule and its abuse boundary).
 * - Address deletion never rewrites history: orders keep their address
 *   snapshot, orders.address_id goes NULL (FK ON DELETE SET NULL).
 *
 * Connection role: server writer (service role / postgres), like
 * orders.ts. TEST/DEVELOPMENT ONLY at this phase.
 */
import { and, desc, eq, sql } from 'drizzle-orm';
import {
  auditLog,
  customerAddresses,
  orderItems,
  orders,
  profiles,
} from './schema';
import {
  AuthzError,
  noopSessionInvalidator,
  parseSessionClaims,
  requireAdminAal2,
  type Db,
  type Role,
  type SessionInvalidator,
  type Tx,
} from './authz';

export type ProfileRow = typeof profiles.$inferSelect;
export type AddressRow = typeof customerAddresses.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type OrderItemRow = typeof orderItems.$inferSelect;

export type AccountErrorCode =
  | 'VALIDATION'
  | 'NOT_FOUND'
  | 'BOOTSTRAP_ALREADY_DONE'
  | 'ADMIN_USER_NOT_FOUND'
  | 'MIN_TWO_ADMINS'
  | 'SELF_ROLE_CHANGE'
  | 'SESSION_INVALIDATION_FAILED';

export class AccountError extends Error {
  code: AccountErrorCode;
  details: Record<string, unknown>;
  constructor(code: AccountErrorCode, message: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = 'AccountError';
    this.code = code;
    this.details = details;
  }
}

// ---------------------------------------------------------------------------
// Phone — one canonical form everywhere (checkout, tracking, claiming)
// ---------------------------------------------------------------------------

/** Strip spaces/dashes, exactly like orders.ts stores guest phones. */
export function stripPhone(value: string): string {
  return value.replace(/[\s-]/g, '');
}

/**
 * Canonical Egyptian mobile: 01[0125]xxxxxxxx. Accepts the forms a
 * customer actually types: 0100 123 4567, +20 100 123 4567,
 * 00201001234567, 201001234567. Returns null for anything else —
 * claiming/tracking only ever match on this canonical form.
 */
export function canonicalPhone(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  let digits = value.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (digits.startsWith('0020')) digits = `0${digits.slice(4)}`;
  else if (digits.startsWith('20') && digits.length === 12) digits = `0${digits.slice(2)}`;
  return /^01[0125]\d{8}$/.test(digits) ? digits : null;
}

function requireCanonicalPhone(value: unknown, field: string): string {
  const phone = canonicalPhone(value);
  if (!phone) {
    throw new AccountError('VALIDATION', `${field} is not a valid Egyptian mobile number`, {
      field,
    });
  }
  return phone;
}

// ---------------------------------------------------------------------------
// Input cleaning (untrusted -> canonical; unlisted fields dropped)
// ---------------------------------------------------------------------------

function cleanString(value: unknown, field: string, min: number, max: number): string {
  if (typeof value !== 'string') {
    throw new AccountError('VALIDATION', `${field} must be a string`, { field });
  }
  const v = value.trim();
  if (v.length < min || v.length > max) {
    throw new AccountError('VALIDATION', `${field} length must be ${min}..${max}`, { field });
  }
  return v;
}

function cleanOptional(value: unknown, field: string, max: number): string | null {
  if (value === undefined || value === null || value === '') return null;
  return cleanString(value, field, 1, max);
}

// ---------------------------------------------------------------------------
// Profile on first sign-in
// ---------------------------------------------------------------------------

/**
 * Create the caller's profile on first sign-in (role NULL = customer),
 * or refresh name/phone on later sign-ins. Role is NEVER written here —
 * a forged user_metadata.role in the claims changes nothing.
 */
export async function ensureProfile(
  db: Db,
  rawClaims: unknown,
  input: { fullName?: string | null; phone?: string | null } = {},
): Promise<ProfileRow> {
  const claims = parseSessionClaims(rawClaims);
  const fullName = cleanOptional(input.fullName, 'fullName', 120);
  const phone =
    input.phone === undefined || input.phone === null || input.phone === ''
      ? null
      : requireCanonicalPhone(input.phone, 'phone');

  const [row] = await db
    .insert(profiles)
    .values({ id: claims.userId, role: null, fullName, phone })
    .onConflictDoUpdate({
      target: profiles.id,
      // Only fill/refresh contact fields the caller actually provided;
      // role, id and created_at are untouchable from this path.
      set: {
        ...(fullName !== null ? { fullName } : {}),
        ...(phone !== null ? { phone } : {}),
      },
    })
    .returning();
  return row;
}

// ---------------------------------------------------------------------------
// Guest-order claiming on sign-in
// ---------------------------------------------------------------------------
//
// MATCHING RULE (exact): an order is claimed iff
//   orders.customer_id IS NULL (still a guest order — owned orders are
//   never stolen), AND canonicalPhone(orders.customer_phone) equals
//   canonicalPhone(phone the signed-in user just provided).
// All statuses claim (pending through cancelled) so history is complete.
// Idempotent: a second claim finds nothing new. Every claim batch is
// audit-logged with the order ids.
//
// ABUSE BOUNDARY (must be understood before production): the phone is
// NOT verified — Google verifies the email, the phone is typed. Anyone
// who knows a victim's mobile number could sign in, type that number,
// and pull the victim's guest-order history (with address snapshots)
// into their own account. Egyptian numbers are semi-public, so this is
// a real privacy risk, accepted here only as dev logic. Before launch,
// gate claiming behind phone verification (WhatsApp OTP, deferred
// phase) or a same-device checkout token — Ahmed's decision at the
// Phase 5 exit gate. Until then this function must not be exposed
// as-is on a public endpoint.

export interface ClaimResult {
  claimedOrderIds: string[];
  claimedReferences: string[];
}

export async function claimGuestOrders(
  db: Db,
  rawClaims: unknown,
  phoneInput: string,
): Promise<ClaimResult> {
  const claims = parseSessionClaims(rawClaims);
  const phone = requireCanonicalPhone(phoneInput, 'phone');
  // Stored guest phones are stripped-as-entered (orders.ts), so match on
  // digit forms in SQL, then verify canonical equality in JS.
  const digitForms = [phone, `2${phone}`, `002${phone}`];

  return db.transaction(async (tx) => {
    const candidates = await tx
      .select()
      .from(orders)
      .where(
        and(
          sql`${orders.customerId} is null`,
          sql`regexp_replace(${orders.customerPhone}, '[^0-9]', '', 'g') in (${sql.join(
            digitForms.map((d) => sql`${d}`),
            sql`, `,
          )})`,
        ),
      )
      .for('update');

    const matched = candidates.filter(
      (o) => canonicalPhone(o.customerPhone) === phone,
    );
    if (matched.length === 0) return { claimedOrderIds: [], claimedReferences: [] };

    for (const order of matched) {
      await tx
        .update(orders)
        .set({ customerId: claims.userId })
        .where(eq(orders.id, order.id));
    }
    await tx.insert(auditLog).values({
      actorId: claims.userId,
      actorRole: 'customer',
      action: 'orders.guest_claimed',
      entityType: 'profile',
      entityId: claims.userId,
      metadata: {
        phone,
        orderIds: matched.map((o) => o.id),
        references: matched.map((o) => o.referenceId),
      },
    });
    return {
      claimedOrderIds: matched.map((o) => o.id),
      claimedReferences: matched.map((o) => o.referenceId),
    };
  });
}

// ---------------------------------------------------------------------------
// Addresses — owner-scoped CRUD. Client-sent customerId is never read.
// ---------------------------------------------------------------------------

export interface AddressInput {
  label?: string | null;
  fullName: string;
  phone: string;
  altPhone?: string | null;
  governorateCode?: string | null;
  city?: string | null;
  addressLine1?: string | null;
  landmark?: string | null;
  isDefault?: boolean;
}

function normalizeAddress(input: AddressInput) {
  if (!input || typeof input !== 'object') {
    throw new AccountError('VALIDATION', 'address input must be an object');
  }
  return {
    label: cleanOptional(input.label, 'label', 50),
    fullName: cleanString(input.fullName, 'fullName', 2, 120),
    phone: requireCanonicalPhone(input.phone, 'phone'),
    altPhone:
      input.altPhone === undefined || input.altPhone === null || input.altPhone === ''
        ? null
        : requireCanonicalPhone(input.altPhone, 'altPhone'),
    governorateCode: cleanOptional(input.governorateCode, 'governorateCode', 50),
    city: cleanOptional(input.city, 'city', 100),
    addressLine1: cleanOptional(input.addressLine1, 'addressLine1', 300),
    landmark: cleanOptional(input.landmark, 'landmark', 200),
    isDefault: input.isDefault === true,
  };
}

async function clearOtherDefaults(tx: Tx, customerId: string, keepId: string) {
  await tx
    .update(customerAddresses)
    .set({ isDefault: false })
    .where(
      and(
        eq(customerAddresses.customerId, customerId),
        sql`${customerAddresses.id} <> ${keepId}`,
      ),
    );
}

export async function listAddresses(db: Db, rawClaims: unknown): Promise<AddressRow[]> {
  const claims = parseSessionClaims(rawClaims);
  return db
    .select()
    .from(customerAddresses)
    .where(eq(customerAddresses.customerId, claims.userId))
    .orderBy(desc(customerAddresses.isDefault), desc(customerAddresses.createdAt));
}

export async function createAddress(
  db: Db,
  rawClaims: unknown,
  input: AddressInput,
): Promise<AddressRow> {
  const claims = parseSessionClaims(rawClaims);
  const values = normalizeAddress(input);
  return db.transaction(async (tx) => {
    const [row] = await tx
      .insert(customerAddresses)
      .values({ ...values, customerId: claims.userId })
      .returning();
    if (row.isDefault) await clearOtherDefaults(tx, claims.userId, row.id);
    return row;
  });
}

export async function updateAddress(
  db: Db,
  rawClaims: unknown,
  addressId: string,
  input: AddressInput,
): Promise<AddressRow> {
  const claims = parseSessionClaims(rawClaims);
  const values = normalizeAddress(input);
  return db.transaction(async (tx) => {
    const [row] = await tx
      .update(customerAddresses)
      .set(values)
      .where(
        and(
          eq(customerAddresses.id, addressId),
          eq(customerAddresses.customerId, claims.userId),
        ),
      )
      .returning();
    // Someone else's address and a nonexistent one look identical.
    if (!row) throw new AccountError('NOT_FOUND', 'address not found');
    if (row.isDefault) await clearOtherDefaults(tx, claims.userId, row.id);
    return row;
  });
}

/**
 * Hard-delete an own address. Past orders keep their address snapshot;
 * orders.address_id goes NULL via FK. Deleting the default leaves no
 * default (no silent auto-promotion — the UI asks the customer).
 */
export async function deleteAddress(
  db: Db,
  rawClaims: unknown,
  addressId: string,
): Promise<void> {
  const claims = parseSessionClaims(rawClaims);
  const deleted = await db
    .delete(customerAddresses)
    .where(
      and(
        eq(customerAddresses.id, addressId),
        eq(customerAddresses.customerId, claims.userId),
      ),
    )
    .returning({ id: customerAddresses.id });
  if (deleted.length === 0) throw new AccountError('NOT_FOUND', 'address not found');
}

export async function setDefaultAddress(
  db: Db,
  rawClaims: unknown,
  addressId: string,
): Promise<AddressRow> {
  const claims = parseSessionClaims(rawClaims);
  return db.transaction(async (tx) => {
    const [row] = await tx
      .update(customerAddresses)
      .set({ isDefault: true })
      .where(
        and(
          eq(customerAddresses.id, addressId),
          eq(customerAddresses.customerId, claims.userId),
        ),
      )
      .returning();
    if (!row) throw new AccountError('NOT_FOUND', 'address not found');
    await clearOtherDefaults(tx, claims.userId, row.id);
    return row;
  });
}

// ---------------------------------------------------------------------------
// Order history — owner-scoped
// ---------------------------------------------------------------------------

export async function listMyOrders(
  db: Db,
  rawClaims: unknown,
  opts: { limit?: number } = {},
): Promise<OrderRow[]> {
  const claims = parseSessionClaims(rawClaims);
  const limit = Math.min(Math.max(opts.limit ?? 50, 1), 100);
  return db
    .select()
    .from(orders)
    .where(eq(orders.customerId, claims.userId))
    .orderBy(desc(orders.createdAt))
    .limit(limit);
}

export async function getMyOrder(
  db: Db,
  rawClaims: unknown,
  orderId: string,
): Promise<{ order: OrderRow; items: OrderItemRow[] } | null> {
  const claims = parseSessionClaims(rawClaims);
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.customerId, claims.userId)));
  if (!order) return null; // other's order == nonexistent, no oracle
  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));
  return { order, items };
}

// ---------------------------------------------------------------------------
// Admin bootstrap + role changes
// ---------------------------------------------------------------------------

/**
 * Promote the FIRST admin, by the email of an existing auth user
 * (Ahmed signs up / is created in the dashboard first, then this runs
 * once from a server-side script — never from a public endpoint).
 * Guarded: refuses if any admin already exists, so it cannot run
 * twice or become a backdoor later. Advisory lock serializes races.
 */
export async function bootstrapFirstAdmin(
  db: Db,
  emailInput: string,
): Promise<ProfileRow> {
  const email = cleanString(emailInput, 'email', 3, 254).toLowerCase();
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('ozt-bootstrap-admin'))`);

    const admins = await tx
      .select({ id: profiles.id })
      .from(profiles)
      .where(eq(profiles.role, 'admin'));
    if (admins.length > 0) {
      throw new AccountError(
        'BOOTSTRAP_ALREADY_DONE',
        'an admin already exists; bootstrap is permanently closed',
      );
    }

    const users = await tx.execute<{ id: string }>(
      sql`select id from auth.users where lower(email) = ${email}`,
    );
    const userId = users[0]?.id;
    if (!userId) {
      throw new AccountError(
        'ADMIN_USER_NOT_FOUND',
        'no auth user with that email; the admin must sign in (or be created) first',
        { email },
      );
    }

    const [profile] = await tx
      .insert(profiles)
      .values({ id: userId, role: 'admin' })
      .onConflictDoUpdate({ target: profiles.id, set: { role: 'admin' } })
      .returning();

    await tx.insert(auditLog).values({
      actorId: null,
      actorRole: 'system',
      action: 'profile.bootstrap_admin',
      entityType: 'profile',
      entityId: userId,
      after: { role: 'admin', email },
    });
    return profile;
  });
}

/**
 * Change a profile's role. Actor must be admin+aal2. Guards mirror the
 * database: no self role change, and demoting an admin is refused
 * unless at least 2 admins remain afterwards (enforce_min_two_admins
 * trigger is the backstop). Audited in the same transaction; sessions
 * of the target are invalidated after commit via the hook.
 */
export async function changeRole(
  db: Db,
  rawActorClaims: unknown,
  targetUserId: string,
  newRole: Role | null,
  opts: { invalidateSessions?: SessionInvalidator } = {},
): Promise<ProfileRow> {
  if (newRole !== null && !['admin', 'manager', 'staff'].includes(newRole)) {
    throw new AccountError('VALIDATION', 'newRole must be admin/manager/staff/null');
  }
  const invalidate = opts.invalidateSessions ?? noopSessionInvalidator;

  const updated = await db.transaction(async (tx) => {
    const actor = await requireAdminAal2(tx, rawActorClaims);
    if (actor.userId === targetUserId) {
      throw new AccountError('SELF_ROLE_CHANGE', 'admins cannot change their own role');
    }
    const [target] = await tx
      .select()
      .from(profiles)
      .where(eq(profiles.id, targetUserId))
      .for('update');
    if (!target) throw new AccountError('NOT_FOUND', 'profile not found');

    if (target.role === 'admin' && newRole !== 'admin') {
      const others = await tx
        .select({ id: profiles.id })
        .from(profiles)
        .where(and(eq(profiles.role, 'admin'), sql`${profiles.id} <> ${targetUserId}`));
      if (others.length < 2) {
        throw new AccountError(
          'MIN_TWO_ADMINS',
          'cannot demote: at least 2 active admins must remain',
          { remainingAdmins: others.length },
        );
      }
    }

    const [row] = await tx
      .update(profiles)
      .set({ role: newRole })
      .where(eq(profiles.id, targetUserId))
      .returning();

    await tx.insert(auditLog).values({
      actorId: actor.userId,
      actorRole: 'admin',
      action: 'profile.role_changed',
      entityType: 'profile',
      entityId: targetUserId,
      before: { role: target.role },
      after: { role: newRole },
    });
    return row;
  });

  // Post-commit: kill the target's sessions so the old role/aal cannot
  // ride an existing JWT. Failure does not roll the role back — it is
  // surfaced so the caller retries invalidation.
  try {
    await invalidate(targetUserId, newRole === null ? 'role_removed' : 'role_changed');
  } catch (err) {
    throw new AccountError(
      'SESSION_INVALIDATION_FAILED',
      'role changed but session invalidation failed; retry invalidation',
      { targetUserId, newRole, cause: String(err) },
    );
  }
  return updated;
}

export { AuthzError };
export type { Db, Role, SessionInvalidator };
