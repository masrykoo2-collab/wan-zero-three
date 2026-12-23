import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/supabase/env";

/**
 * RN Express instant status webhook.
 * Configure in RN Express: POST https://wan-zero-three.vercel.app/api/shipping/rn-express/webhook
 * with header x-rn-webhook-key = RN_EXPRESS_WEBHOOK_KEY (env).
 * Updates the order matched by waybill (fallback reference_id=order_id).
 * Needs SUPABASE_SECRET_KEY env for the server-side write.
 */
const STATUS_TO_ORDER: Record<string, string> = {
  "5": "delivered",
  "19": "cancelled",
  "14": "returned",
  "4": "shipped",
};

export async function POST(request: NextRequest) {
  const expected = process.env.RN_EXPRESS_WEBHOOK_KEY;
  if (expected && request.headers.get("x-rn-webhook-key") !== expected) {
    return NextResponse.json({ error: "bad key" }, { status: 401 });
  }
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret || !SUPABASE_URL) {
    return NextResponse.json({ error: "unconfigured" }, { status: 503 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "bad json" }, { status: 400 });
  const waybill = typeof body.waybill === "string" ? body.waybill : "";
  const orderId = typeof body.order_id === "string" ? body.order_id : "";
  const statusId = String(body.status_id ?? "");
  const statusAr = typeof body.status_ar === "string" ? body.status_ar : null;
  if (!waybill && !orderId) return NextResponse.json({ error: "no waybill/order_id" }, { status: 400 });

  const supabase = createClient(SUPABASE_URL, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const patch: Record<string, unknown> = {
    shipping_status_id: statusId || null,
    shipping_status_ar: statusAr,
    updated_at: new Date().toISOString(),
  };
  const orderStatus = STATUS_TO_ORDER[statusId];
  if (orderStatus) patch.status = orderStatus;

  let query = supabase.from("orders").update(patch);
  query = waybill ? query.eq("shipping_waybill", waybill) : query.eq("reference_id", orderId);
  const { data, error } = await query.select("id").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 502 });
  if (!data && waybill && orderId) {
    const retry = await supabase.from("orders").update({ ...patch, shipping_waybill: waybill })
      .eq("reference_id", orderId).select("id").maybeSingle();
    if (retry.error) return NextResponse.json({ error: retry.error.message }, { status: 502 });
    return NextResponse.json({ ok: true, matched: Boolean(retry.data) });
  }
  return NextResponse.json({ ok: true, matched: Boolean(data) });
}
