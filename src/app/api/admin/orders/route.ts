import { NextResponse, type NextRequest } from "next/server";
import { getAdminGate } from "@/features/admin/guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rnConfig, rnCreateShipment } from "@/lib/backend/rn-express";

/**
 * Dashboard orders with the admin's own session cookies, same gate as
 * /api/admin/products: getAdminGate() requires profiles.role='admin'
 * + aal2, and RLS governs the actual read/write (ops read from 0005,
 * ops status update needs migration 0006). No secret key used.
 *
 * GET  ?status=<enum>&limit=<1..500, default 200>
 *      -> { orders: [ { ...orders row, order_items: [...] } ] }
 *         newest first.
 * POST { id, status } — status in pending|confirmed|preparing|
 *      shipped|delivered|cancelled|returned; also stamps the matching
 *      confirmed_at/shipped_at/delivered_at/cancelled_at/returned_at.
 *      -> { ok: true, order: { ...row, order_items: [...] } }
 * Errors: { error: string } — 400 invalid input, 401 signed-out,
 *         403 bad origin / not admin+aal2, 404 missing order,
 *         502 database error, 503 unconfigured.
 */

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];

const STATUS_TIMESTAMP: Partial<Record<OrderStatus, string>> = {
  confirmed: "confirmed_at",
  shipped: "shipped_at",
  delivered: "delivered_at",
  cancelled: "cancelled_at",
  returned: "returned_at",
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function badOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== request.nextUrl.host;
  } catch {
    return true;
  }
}

async function requireAdmin() {
  const gate = await getAdminGate();
  if (gate.state === "unconfigured") {
    return { response: NextResponse.json({ unconfigured: true }, { status: 503 }) };
  }
  if (gate.state === "signed-out") {
    return { response: NextResponse.json({ error: "signed-out" }, { status: 401 }) };
  }
  if (gate.state !== "ok") {
    return { response: NextResponse.json({ error: gate.state }, { status: 403 }) };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { response: NextResponse.json({ unconfigured: true }, { status: 503 }) };
  }
  return { supabase };
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { supabase } = auth;

  const status = request.nextUrl.searchParams.get("status");
  if (status && !ORDER_STATUSES.includes(status as OrderStatus)) {
    return NextResponse.json(
      { error: `status must be one of ${ORDER_STATUSES.join("|")}` },
      { status: 400 },
    );
  }
  const limitParam = Number(request.nextUrl.searchParams.get("limit") ?? 200);
  const limit = Number.isInteger(limitParam)
    ? Math.min(500, Math.max(1, limitParam))
    : 200;

  let query = supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: `orders: ${error.message}` },
      { status: 502 },
    );
  }
  return NextResponse.json({ orders: data ?? [] });
}

export async function POST(request: NextRequest) {
  if (badOrigin(request)) {
    return NextResponse.json({ error: "bad origin" }, { status: 403 });
  }
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { supabase } = auth;

  const body = (await request.json().catch(() => null)) as
    | { id?: unknown; status?: unknown }
    | null;
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  const status = typeof body?.status === "string" ? body.status : "";
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "id must be an order uuid" }, { status: 400 });
  }
  if (!ORDER_STATUSES.includes(status as OrderStatus)) {
    return NextResponse.json(
      { error: `status must be one of ${ORDER_STATUSES.join("|")}` },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  const patch: Record<string, string> = { status, updated_at: now };
  const timestampColumn = STATUS_TIMESTAMP[status as OrderStatus];
  if (timestampColumn) patch[timestampColumn] = now;

  const { data, error } = await supabase
    .from("orders")
    .update(patch)
    .eq("id", id)
    .select("*, order_items(*)")
    .maybeSingle();
  if (error) {
    return NextResponse.json(
      { error: `orders: ${error.message}` },
      { status: 502 },
    );
  }
  if (!data) {
    return NextResponse.json({ error: `order ${id} not found` }, { status: 404 });
  }

  // Ahmed's choice: create the RN Express shipment automatically when
  // the order is confirmed. A shipping failure never blocks the
  // confirmation — it is recorded on the order for retry.
  let shipment: { waybill?: string; error?: string; unconfigured?: boolean } | undefined;
  const order = data as Record<string, unknown> & { order_items?: Array<Record<string, unknown>> };
  if (status === "confirmed" && !order.shipping_waybill) {
    const cfg = rnConfig();
    if (!cfg) {
      shipment = { unconfigured: true };
    } else {
      try {
        const items = order.order_items ?? [];
        const result = await rnCreateShipment(cfg, {
          referenceId: String(order.reference_id),
          customerName: String(order.customer_full_name ?? ""),
          phone: String(order.customer_phone ?? ""),
          altPhone: (order.customer_alt_phone as string | null) ?? null,
          city: (order.city as string | null) ?? null,
          governorate: (order.governorate_code as string | null) ?? null,
          address: (order.address_line1 as string | null) ?? null,
          notes: (order.notes as string | null) ?? null,
          totalEgp: Number(order.total_egp ?? 0),
          itemsSummary: items.map((i) => `${i.product_name_ar} × ${i.quantity}`).join("، ") || "طلب One Zero Three",
          quantity: items.reduce((s, i) => s + Number(i.quantity ?? 1), 0) || 1,
        });
        const { data: updated } = await supabase.from("orders").update({
          shipping_waybill: result.waybill,
          shipping_qr: result.qrCode,
          shipping_sector_id: result.sectorId,
          shipping_cost_egp: result.deliveryCost,
          shipment_created_at: new Date().toISOString(),
          shipment_error: null,
        }).eq("id", id).select("*, order_items(*)").maybeSingle();
        shipment = { waybill: result.waybill };
        return NextResponse.json({ ok: true, order: updated ?? data, shipment });
      } catch (e) {
        const message = e instanceof Error ? e.message : "RN Express error";
        await supabase.from("orders").update({ shipment_error: message }).eq("id", id);
        shipment = { error: message };
      }
    }
  }
  return NextResponse.json({ ok: true, order: data, shipment });
}
