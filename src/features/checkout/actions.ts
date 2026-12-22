"use server";

import { eq } from "drizzle-orm";
import { IS_DB_CHECKOUT, IS_RECORD_CHECKOUT } from "@/lib/supabase/env";
import { getVerifiedClaims } from "@/lib/supabase/server";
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

export async function placeOrderAction(
  input: CheckoutActionInput,
): Promise<CheckoutActionResult> {
  if ((!IS_DB_CHECKOUT && !IS_RECORD_CHECKOUT) || !isDatabaseConfigured()) {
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
