/**
 * One Zero Three — guest order tracking (Phase 5, Step 1)
 *
 * Server wrapper over the PoC-proven get_order_by_reference RPC
 * (migration 0001): exact reference + exact phone, wrong reference and
 * wrong phone indistinguishable, 5 failed attempts per reference per
 * 15 minutes lock that reference silently.
 *
 * Wrapper responsibilities:
 * - Normalize the phone to the canonical Egyptian form BEFORE the RPC,
 *   so "0100 123 4567", "+20 100 123 4567" and "00201001234567" all
 *   track the same order. (Checkout wiring must likewise store the
 *   canonical form — pass canonicalPhone(phone) into createOrder —
 *   because the RPC matches the stored phone exactly. Guest orders
 *   stored in a non-canonical form before that wiring will not match;
 *   see step-1-proof.md.)
 * - Generic result: invalid input, wrong phone, wrong reference and
 *   locked reference all return the identical { found: false }.
 *   Malformed input never reaches the RPC, so it cannot burn the
 *   legitimate customer's lockout attempts or probe the oracle.
 * - Minimal projection: reference, status, total, created_at only.
 *   The RPC's order_id is dropped; no name/phone/address/items echo.
 * - Runs as the anon role, proving the public path needs no session
 *   and no table grants (guest_lookup_attempts stays locked).
 *
 * TEST/DEVELOPMENT ONLY at this phase.
 */
import { sql } from 'drizzle-orm';
import { canonicalPhone } from './accounts';
import { withAnonContext, type Db } from './authz';

export type GuestTrackingResult =
  | {
      found: true;
      order: {
        referenceId: string;
        status: string;
        totalEgp: string;
        createdAt: Date;
      };
    }
  | { found: false };

const REFERENCE_RE = /^OZT-[A-Z0-9-]{6,30}$/;

export async function trackGuestOrder(
  db: Db,
  input: { reference: unknown; phone: unknown },
): Promise<GuestTrackingResult> {
  const reference =
    typeof input?.reference === 'string' ? input.reference.trim().toUpperCase() : '';
  const phone = canonicalPhone(input?.phone);
  if (!REFERENCE_RE.test(reference) || !phone) return { found: false };

  const rows = await withAnonContext(db, (tx) =>
    tx.execute<{
      reference_id: string;
      status: string;
      total_egp: string;
      created_at: string | Date;
    }>(
      sql`select reference_id, status, total_egp, created_at
          from public.get_order_by_reference(${reference}, ${phone})`,
    ),
  );

  const row = rows[0];
  if (!row) return { found: false };
  return {
    found: true,
    order: {
      referenceId: row.reference_id,
      status: row.status,
      totalEgp: String(row.total_egp),
      createdAt: new Date(row.created_at),
    },
  };
}
