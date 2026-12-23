/**
 * Server-writer database handle (Phase 5 integration).
 *
 * DATABASE_URL is a server-only secret (Supabase pooler/direct
 * connection for the DEV project in this phase). This connection
 * bypasses RLS by design — the proven backend modules
 * (orders/accounts/authz/guest-tracking) ARE the governing checks,
 * with RLS as the second layer for direct Data API access.
 *
 * SERVER ONLY: never import from a client component.
 */
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

export class BackendNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not configured");
    this.name = "BackendNotConfiguredError";
  }
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL ?? "";
  return url.length > 0 && !url.includes("REPLACE_ME");
}

let cached: Db | null = null;

export function getDb(): Db {
  if (cached) return cached;
  if (!isDatabaseConfigured()) throw new BackendNotConfiguredError();
  const url = process.env.DATABASE_URL as string;
  const client = postgres(url, {
    // Transaction pooler (Supavisor/pgbouncer) cannot use prepared
    // statements; harmless on direct connections too.
    prepare: false,
    max: 5,
    // Fail fast so the admin gate's RLS fallback runs instead of the
    // request hanging until the function/browser gives up.
    connect_timeout: 5,
    ssl: url.includes("supabase.co") ? "require" : undefined,
  });
  cached = drizzle(client, { schema });
  return cached;
}
