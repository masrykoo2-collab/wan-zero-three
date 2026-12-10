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
