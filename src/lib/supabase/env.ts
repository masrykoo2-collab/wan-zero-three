/**
 * Public Supabase configuration (Phase 5 integration).
 *
 * Only NEXT_PUBLIC_* values live here — safe for the browser bundle.
 * The publishable key is designed to be public; RLS + server checks
 * govern what it can reach. Secret keys / DATABASE_URL are read only
 * in server modules (src/lib/backend/db.ts).
 *
 * Placeholder values (REPLACE_ME...) count as "not configured" so the
 * storefront keeps its exact pre-backend behaviour until real dev
 * values are supplied in .env.local.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

function isReal(value: string): boolean {
  return value.length > 0 && !value.includes("REPLACE_ME");
}

export const IS_SUPABASE_CONFIGURED =
  isReal(SUPABASE_URL) && isReal(SUPABASE_PUBLISHABLE_KEY);

/**
 * Checkout backend flag. Default (anything but "db") keeps the legacy
 * WhatsApp-only flow byte-for-byte; "db" saves the order server-side
 * first, then hands off to WhatsApp built from the saved order.
 */
export const IS_DB_CHECKOUT =
  process.env.NEXT_PUBLIC_CHECKOUT_BACKEND === "db";

/**
 * Record-only checkout ("record"): the order is saved to Supabase
 * WITHOUT stock checks/reservation (until real quantities are entered),
 * and ANY failure falls back to the legacy WhatsApp flow so buying
 * never breaks. Flip to "db" for full stock-checked checkout.
 */
export const IS_RECORD_CHECKOUT =
  process.env.NEXT_PUBLIC_CHECKOUT_BACKEND === "record";

/**
 * Admin/dashboard Supabase gate. Default off keeps the live dashboard
 * exactly as-is. Set NEXT_PUBLIC_DASHBOARD_BACKEND=supabase only on a
 * DEV/preview deployment pointing at the DEV Supabase project; then
 * /admin requires profiles.role='admin' + an aal2 (TOTP) session and
 * /admin/security can enroll the authenticator.
 */
export const IS_ADMIN_SUPABASE_ENABLED =
  process.env.NEXT_PUBLIC_DASHBOARD_BACKEND === "supabase";

/**
 * Migration 0014 gate (out_for_delivery status, courier contact RPCs,
 * and the 0010 shipping columns 0014 re-adds). Ahmed paused 0014 until
 * the shipping-company API arrives, so this stays OFF: the tracking
 * design ships and the courier row shows its «هيظهر لما الطلب يبقى في
 * الطريق إليك» state, but nothing selects the missing columns, calls
 * the courier RPCs, or writes the new status.
 *
 * REACTIVATION (single switch): apply supabase/migrations/
 * 0014_out_for_delivery_courier.sql to main (its two steps, in order),
 * then set NEXT_PUBLIC_ORDER_TRACKING_0014=enabled in Vercel and
 * redeploy. No code change needed.
 */
export const IS_ORDER_TRACKING_0014_ENABLED =
  process.env.NEXT_PUBLIC_ORDER_TRACKING_0014 === "enabled";
