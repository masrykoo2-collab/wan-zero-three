"use server";

import { eq } from "drizzle-orm";
import { IS_DB_CHECKOUT, IS_RECORD_CHECKOUT } from "@/lib/supabase/env";
import {
  createSupabaseServerClient,
  getVerifiedClaims,
} from "@/lib/supabase/server";
import { WHATSAPP_NUMBER } from "@/lib/commerce/config";
import { getDb, isDatabaseConfigured } from "@/lib/backend/db";
import { productVariants } from "@/lib/backend/schema";
import {
  buildWhatsAppUrl,
  createOrder,
  OrderError,
  STORE_WHATSAPP_NUMBER,
} from "@/lib/backend/orders";
import { canonicalPhone } from "@/lib/backend/accounts";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import {
  IS_SUPABASE_CONFIGURED,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
} from "@/lib/supabase/env";
import { generateReference } from "@/lib/backend/orders";

/**
 * DB checkout (Phase 5). The server recomputes every price/shipping/
 * total from the database (backend/orders.ts, integer piasters,
 * shipping 75 EGP / free from exactly 3,000, 48h reservation).
 * Client-sent prices are never read. The WhatsApp URL is built from
 * the SAVED order. On any failure the client keeps the cart intact.
 *
 * Legacy WhatsApp-only flow remains when NEXT_PUBLIC_CHECKOUT_BACKEND
 * is not "db" (the client does not call this action then).
 */
export interface CheckoutActionInput {
  idempotencyKey: string;
  items: Array<{ productId: string; variantId?: string; quantity: number }>;
  customer: {
    fullName: string;
    phone: string;
    altPhone?: string;
    governorate: string;
    city: string;
    address: string;
    landmark?: string;
    notes?: string;
  };
  locale: "ar" | "en";
}

export type CheckoutActionResult =
  | {
      ok: true;
      referenceId: string;
      subtotal: number;
      shipping: number;
      total: number;
      whatsappUrl: string;
      replayed: boolean;
    }
  | { ok: false; code: string };


/**
 * Record-only fallback that needs no DATABASE_URL: prices are read
 * server-side from public_product_variants (never from the client),
 * then the pending order + items are inserted through the same RLS
 * insert policies the app uses (migration 0007). No returning/select:
 * anon has no SELECT on orders by design.
 */
async function recordOrderViaRls(
  input: CheckoutActionInput,
): Promise<CheckoutActionResult> {
  if (!IS_SUPABASE_CONFIGURED) return { ok: false, code: "BACKEND_OFF" };
  const phone = canonicalPhone(input.customer?.phone);
  const fullName = input.customer?.fullName?.trim() ?? "";
  if (!phone || fullName.length < 2 || !input.items?.length) {
    return { ok: false, code: "VALIDATION" };
  }
  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const productIds = [...new Set(input.items.map((i) => i.productId))];
  const [{ data: variants }, { data: products }] = await Promise.all([
    supabase
      .from("public_product_variants")
      .select("variant_id,product_id,label_ar,label_en,price_egp")
      .in("product_id", productIds),
    supabase.from("products").select("id,name_ar,name_en").in("id", productIds),
  ]);
  if (!variants?.length || !products?.length) {
    return { ok: false, code: "VARIANT_NOT_FOUND" };
  }
  const lines = [];
  for (const item of input.items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      return { ok: false, code: "VALIDATION" };
    }
    const candidates = variants.filter((v) => v.product_id === item.productId);
    const variant = item.variantId
      ? candidates.find((v) => v.variant_id === item.variantId)
      : candidates.length === 1
        ? candidates[0]
        : undefined;
    const product = products.find((pr) => pr.id === item.productId);
    if (!variant || !product) return { ok: false, code: "VARIANT_NOT_FOUND" };
    lines.push({ item, variant, product, unitPrice: Number(variant.price_egp) });
  }
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.item.quantity, 0);
  const shipping = subtotal >= 3000 ? 0 : 75;
  const total = subtotal + shipping;
  const orderId = randomUUID();
  const referenceId = generateReference(new Date());
  // Signed-in customers get the order attached to their account so it
  // shows under "طلباتي"; guests stay guest (customer_id null).
  const claims = await getVerifiedClaims();
  const customerId =
    claims && typeof claims.sub === "string" ? claims.sub : null;
  const orderRow = {
    id: orderId,
    customer_id: customerId,
    reference_id: referenceId,
    idempotency_key: input.idempotencyKey,
    payload_hash: "web-record-only",
    status: "pending",
    customer_full_name: fullName,
    customer_phone: phone,
    customer_alt_phone: input.customer.altPhone
      ? canonicalPhone(input.customer.altPhone)
      : null,
    governorate_code: input.customer.governorate || null,
    city: input.customer.city || null,
    address_line1: input.customer.address || null,
    landmark: input.customer.landmark || null,
    notes: input.customer.notes || null,
    locale: input.locale === "en" ? "en" : "ar",
    payment_method: "cod",
    subtotal_egp: subtotal,
    shipping_egp: shipping,
    total_egp: total,
  };
  // Insert through the customer's session when signed in so RLS sees
  // auth.uid() = customer_id (migration 0008). Until 0008 is applied
  // the policy only allows customer_id null, so fall back to a guest
  // record rather than losing the order.
  let orderError = null;
  if (customerId) {
    const sessionClient = await createSupabaseServerClient();
    if (sessionClient) {
      ({ error: orderError } = await sessionClient
        .from("orders")
        .insert(orderRow));
    }
    if (orderError) {
      ({ error: orderError } = await supabase
        .from("orders")
        .insert({ ...orderRow, customer_id: null }));
    }
  } else {
    ({ error: orderError } = await supabase.from("orders").insert(orderRow));
  }
  if (orderError) return { ok: false, code: "SERVER_ERROR" };
  const { error: itemsError } = await supabase.from("order_items").insert(
    lines.map((l) => ({
      order_id: orderId,
      product_id: l.product.id,
      variant_id: l.variant.variant_id,
      product_name_ar: l.product.name_ar,
      product_name_en: l.product.name_en,
      variant_label_ar: l.variant.label_ar,
      variant_label_en: l.variant.label_en,
      unit_price_egp: l.unitPrice,
      quantity: l.item.quantity,
    })),
  );
  if (itemsError) return { ok: false, code: "SERVER_ERROR" };
  const message = [
    "طلب جديد من متجر One Zero Three",
    `رقم الطلب: ${referenceId}`,
    "------------------",
    ...lines.map(
      (l, i) =>
        `${i + 1}) ${l.product.name_ar} × ${l.item.quantity} = ${l.unitPrice * l.item.quantity} جنيه`,
    ),
    "------------------",
    `المجموع الفرعي: ${subtotal} جنيه`,
    shipping === 0 ? "الشحن: مجاني" : `الشحن: ${shipping} جنيه`,
    `الإجمالي عند الاستلام: ${total} جنيه`,
    "------------------",
    `الاسم: ${fullName}`,
    `التليفون: ${phone}`,
  ].join("\n");
  return {
    ok: true,
    referenceId,
    subtotal,
    shipping,
    total,
    whatsappUrl: `https://wa.me/${WHATSAPP_NUMBER || STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
    replayed: false,
  };
}

export async function placeOrderAction(
  input: CheckoutActionInput,
): Promise<CheckoutActionResult> {
  if (!IS_DB_CHECKOUT && !IS_RECORD_CHECKOUT) {
    return { ok: false, code: "BACKEND_OFF" };
  }
  // Record mode never depends on DATABASE_URL (a wrong value there
  // must not silently lose orders); db mode still requires it.
  if (IS_RECORD_CHECKOUT) {
    try {
      return await recordOrderViaRls(input);
    } catch {
      return { ok: false, code: "SERVER_ERROR" };
    }
  }
  if (!isDatabaseConfigured()) {
    return { ok: false, code: "BACKEND_OFF" };
  }
  try {
    const db = getDb();

    // Resolve missing variant ids (single-variant products added
    // without an explicit variant) against the DB, never by guessing.
    const items: Array<{ variantId: string; quantity: number }> = [];
    for (const item of input.items ?? []) {
      if (item.variantId) {
        items.push({ variantId: item.variantId, quantity: item.quantity });
        continue;
      }
      const variants = await db
        .select({ id: productVariants.id })
        .from(productVariants)
        .where(eq(productVariants.productId, item.productId));
      if (variants.length !== 1) {
        return { ok: false, code: "VARIANT_NOT_FOUND" };
      }
      items.push({ variantId: variants[0].id, quantity: item.quantity });
    }

    const phone = canonicalPhone(input.customer?.phone);
    if (!phone) return { ok: false, code: "VALIDATION" };
    const altPhone = input.customer.altPhone
      ? canonicalPhone(input.customer.altPhone)
      : null;
    if (input.customer.altPhone && !altPhone) {
      return { ok: false, code: "VALIDATION" };
    }

    // Signed-in customers get the order attached; guests stay guest.
    const claims = await getVerifiedClaims();
    const customerId =
      claims && typeof claims.sub === "string" ? claims.sub : null;

    const saved = await createOrder(
      db,
      {
        idempotencyKey: input.idempotencyKey,
        items,
        customer: {
          fullName: input.customer.fullName,
          // Canonical form so guest tracking/claiming match exactly.
          phone,
          altPhone,
          governorateCode: input.customer.governorate || null,
          city: input.customer.city || null,
          addressLine1: input.customer.address || null,
          landmark: input.customer.landmark || null,
          notes: input.customer.notes || null,
        },
        locale: input.locale === "en" ? "en" : "ar",
      },
      { customerId, recordOnly: IS_RECORD_CHECKOUT },
    );

    return {
      ok: true,
      referenceId: saved.order.referenceId,
      subtotal: Number(saved.order.subtotalEgp),
      shipping: Number(saved.order.shippingEgp),
      total: Number(saved.order.totalEgp),
      whatsappUrl: buildWhatsAppUrl(
        saved,
        WHATSAPP_NUMBER || STORE_WHATSAPP_NUMBER,
      ),
      replayed: saved.replayed,
    };
  } catch (error) {
    if (error instanceof OrderError) {
      return { ok: false, code: error.code };
    }
    return { ok: false, code: "SERVER_ERROR" };
  }
}
