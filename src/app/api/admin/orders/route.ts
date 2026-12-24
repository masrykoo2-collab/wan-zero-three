import { NextResponse, type NextRequest } from "next/server";
import { getAdminGate } from "@/features/admin/guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rnConfig, rnCreateShipment } from "@/lib/backend/rn-express";
import { IS_ORDER_TRACKING_0014_ENABLED } from "@/lib/supabase/env";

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
 *      shipped|delivered|cancelled|returned (out_for_delivery joins
 *      once migration 0014 is applied, see env.ts); also stamps the
 *      matching *_at column. POST { id, courierName, courierPhone }
 *      saves the courier contact (0014 RPC, ops only); both may be
 *      combined in one call. Until 0014 both are rejected with 400
 *      instead of failing on the missing enum value/RPC.
 *      -> { ok: true, order: { ...row, order_items: [...] } }
 * Errors: { error: string } — 400 invalid input, 401 signed-out,
 *         403 bad origin / not admin+aal2, 404 missing order,
 *         502 database error, 503 unconfigured.
 */

const ALL_ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "returned",
] as const;
type OrderStatus = (typeof ALL_ORDER_STATUSES)[number];
// Pre-0014 the enum has no out_for_delivery; writing/filtering by it
// would error in Postgres, so it is not an accepted status yet.
const ORDER_STATUSES: readonly OrderStatus[] =
  IS_ORDER_TRACKING_0014_ENABLED
    ? ALL_ORDER_STATUSES
    : ALL_ORDER_STATUSES.filter((s) => s !== "out_for_delivery");

// Explicit columns, never *: courier_name/courier_phone have no column
// grant to authenticated (migration 0014) and are merged in from the
// ops-only list_order_courier_contacts RPC instead. The 0014/0010
// columns (out_for_delivery_at, shipping_*, shipment_*) do not exist
// on main yet, so they are only selected once 0014 is enabled.
const ORDER_COLUMNS: string =
  "id,reference_id,status,customer_id,customer_full_name,customer_phone," +
  "customer_alt_phone,governorate_code,city,address_line1,landmark,notes," +
  "payment_method,subtotal_egp,shipping_egp,discount_egp,total_egp," +
  "created_at,updated_at,confirmed_at,shipped_at," +
  "delivered_at,cancelled_at,returned_at,return_requested_at" +
  (IS_ORDER_TRACKING_0014_ENABLED
    ? ",out_for_delivery_at,shipping_waybill,shipping_qr," +
      "shipping_sector_id,shipping_status_id,shipping_status_ar," +
      "shipping_cost_egp,shipment_created_at,shipment_error"
    : "");

const STATUS_TIMESTAMP: Partial<Record<OrderStatus, string>> = {
  confirmed: "confirmed_at",
  shipped: "shipped_at",
  out_for_delivery: "out_for_delivery_at",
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
    .select(`${ORDER_COLUMNS}, order_items(*)`)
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
  const orders = (data ?? []) as unknown as Array<Record<string, unknown>>;
  if (!IS_ORDER_TRACKING_0014_ENABLED) {
    for (const order of orders) {
      order.courier_name = null;
      order.courier_phone = null;
    }
    return NextResponse.json({ orders });
  }
  const { data: contacts } = await supabase.rpc("list_order_courier_contacts");
  if (Array.isArray(contacts)) {
    const byId = new Map(
      contacts.map((c: { order_id: string; courier_name: string | null; courier_phone: string | null }) => [c.order_id, c]),
    );
    for (const order of orders) {
      const contact = byId.get(String(order.id));
      order.courier_name = contact?.courier_name ?? null;
      order.courier_phone = contact?.courier_phone ?? null;
    }
  }
  return NextResponse.json({ orders });
}

export async function POST(request: NextRequest) {
  if (badOrigin(request)) {
    return NextResponse.json({ error: "bad origin" }, { status: 403 });
  }
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { supabase } = auth;

  const body = (await request.json().catch(() => null)) as
    | { id?: unknown; status?: unknown; courierName?: unknown; courierPhone?: unknown }
    | null;
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  const status = typeof body?.status === "string" ? body.status : "";
  const hasCourier = body != null && ("courierName" in body || "courierPhone" in body);
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "id must be an order uuid" }, { status: 400 });
  }
  if (!status && !hasCourier) {
    return NextResponse.json(
      { error: `status must be one of ${ORDER_STATUSES.join("|")}` },
      { status: 400 },
    );
  }
  if (status && !ORDER_STATUSES.includes(status as OrderStatus)) {
    return NextResponse.json(
      { error: `status must be one of ${ORDER_STATUSES.join("|")}` },
      { status: 400 },
    );
  }
  if (hasCourier && !IS_ORDER_TRACKING_0014_ENABLED) {
    return NextResponse.json(
      { error: "courier contact needs migration 0014 (not applied yet)" },
      { status: 400 },
    );
  }

  let courier: { courier_name: string | null; courier_phone: string | null } | null = null;
  if (hasCourier) {
    const { data: saved, error: courierError } = await supabase.rpc(
      "set_order_courier_contact",
      {
        p_order_id: id,
        p_courier_name: typeof body.courierName === "string" ? body.courierName : null,
        p_courier_phone: typeof body.courierPhone === "string" ? body.courierPhone : null,
      },
    );
    if (courierError) {
      return NextResponse.json(
        { error: `courier: ${courierError.message}` },
        { status: 502 },
      );
    }
    courier = Array.isArray(saved) ? (saved[0] ?? null) : null;
  }

  const now = new Date().toISOString();
  const patch: Record<string, string> = { updated_at: now };
  if (status) {
    patch.status = status;
    const timestampColumn = STATUS_TIMESTAMP[status as OrderStatus];
    if (timestampColumn) patch[timestampColumn] = now;
  }

  const { data, error } = await supabase
    .from("orders")
    .update(patch)
    .eq("id", id)
    .select(`${ORDER_COLUMNS}, order_items(*)`)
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
  const orderRow = data as unknown as Record<string, unknown>;
  if (courier) {
    orderRow.courier_name = courier.courier_name;
    orderRow.courier_phone = courier.courier_phone;
  } else if (IS_ORDER_TRACKING_0014_ENABLED) {
    const { data: contact } = await supabase.rpc("get_order_courier_contact", {
      p_order_id: id,
    });
    const row = Array.isArray(contact) ? contact[0] : null;
    orderRow.courier_name = row?.courier_name ?? null;
    orderRow.courier_phone = row?.courier_phone ?? null;
  } else {
    orderRow.courier_name = null;
    orderRow.courier_phone = null;
  }

  // Ahmed's choice: create the RN Express shipment automatically when
  // the order is confirmed. A shipping failure never blocks the
  // confirmation — it is recorded on the order for retry.
  let shipment: { waybill?: string; error?: string; unconfigured?: boolean } | undefined;
  const order = data as unknown as Record<string, unknown> & { order_items?: Array<Record<string, unknown>> };
  // Gated with 0014: the shipment write targets shipping_* columns
  // that only exist once 0014 (re-adding 0010) is applied.
  if (IS_ORDER_TRACKING_0014_ENABLED && status === "confirmed" && !order.shipping_waybill) {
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
        }).eq("id", id).select(`${ORDER_COLUMNS}, order_items(*)`).maybeSingle();
        shipment = { waybill: result.waybill };
        const merged = { ...((updated ?? data) as unknown as Record<string, unknown>), courier_name: orderRow.courier_name, courier_phone: orderRow.courier_phone };
        return NextResponse.json({ ok: true, order: merged, shipment });
      } catch (e) {
        const message = e instanceof Error ? e.message : "RN Express error";
        await supabase.from("orders").update({ shipment_error: message }).eq("id", id);
        shipment = { error: message };
      }
    }
  }
  return NextResponse.json({ ok: true, order: data, shipment });
}
