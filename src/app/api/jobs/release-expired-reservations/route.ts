import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getDb, isDatabaseConfigured } from "@/lib/backend/db";
import { releaseExpiredReservations } from "@/lib/backend/orders";

/**
 * Reservation-expiry job stub (Phase 5): cancels pending orders whose
 * 48h reservation passed and releases their stock exactly once
 * (backend/orders.ts). No cron service yet — call it from any
 * scheduler with `Authorization: Bearer $CRON_SECRET`.
 * Fails closed when CRON_SECRET / DATABASE_URL are not configured.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET ?? "";
  const header = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const authorized =
    secret.length >= 16 &&
    !secret.includes("REPLACE_ME") &&
    header.length === expected.length &&
    timingSafeEqual(Buffer.from(header), Buffer.from(expected));
  if (!authorized) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  const released = await releaseExpiredReservations(getDb());
  return NextResponse.json({ ok: true, released: released.length });
}
