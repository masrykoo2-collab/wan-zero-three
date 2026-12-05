import type { CartItem, LocalizedString } from "@/types/commerce";
import { formatMoney } from "./format";
import { WHATSAPP_NUMBER } from "./config";

/**
 * Phase 1 order-request model.
 *
 * There is no order database yet. A validated checkout creates a structured
 * order request in the browser session and hands it to the store team through
 * a pre-filled WhatsApp message. When a commerce backend is connected, this
 * object maps directly onto the `OrderRequest` contract in types/commerce.ts.
 */

export interface PendingOrderCustomer {
  fullName: string;
  phone: string;
  altPhone?: string;
  governorate: string;
  city: string;
  address: string;
  landmark?: string;
  notes?: string;
}

export interface PendingOrderLine {
  productId: string;
  variantId?: string;
  name: LocalizedString;
  variantLabel?: LocalizedString;
  quantity: number;
  unitPrice: number;
}

export interface PendingOrder {
  referenceId: string;
  createdAt: string;
  locale: "ar" | "en";
  customer: PendingOrderCustomer;
  items: PendingOrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  couponCode?: string;
  discount?: number;
  demoOnly?: boolean;
}

export const PENDING_ORDER_KEY = "ozt_pending_order_v1";

/** Create a human-readable, non-sequential order reference. */
export function createOrderReference(now: Date = new Date()): string {
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `OZT-${y}${m}${d}-${suffix}`;
}

export function mapCartItemsToOrderLines(items: CartItem[]): PendingOrderLine[] {
  return items.map((item) => ({
    productId: item.productId,
    variantId: item.variantId,
    name: item.name,
    variantLabel: item.variantLabel,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
  }));
}

// ── Session persistence ──────────────────────────────────────────────────────
// sessionStorage (not localStorage) keeps customer PII scoped to the tab and
// is cleared when the browser session ends. No data leaves the device here.

export function savePendingOrder(order: PendingOrder): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(PENDING_ORDER_KEY, JSON.stringify(order));
  } catch {
    // Storage can be unavailable (private mode/quota); the confirmation page
    // still renders the reference and asks the customer to contact support.
  }
}

function parsePendingOrder(raw: string | null): PendingOrder | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PendingOrder;
    if (
      !parsed ||
      typeof parsed.referenceId !== "string" ||
      !Array.isArray(parsed.items) ||
      !parsed.customer
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function readPendingOrder(): PendingOrder | null {
  if (typeof window === "undefined") return null;
  try {
    return parsePendingOrder(window.sessionStorage.getItem(PENDING_ORDER_KEY));
  } catch {
    return null;
  }
}

/**
 * Cached reader for `useSyncExternalStore` on the confirmation screen.
 *
 * `getSnapshot` must return the same object between calls when storage has
 * not changed, otherwise React re-renders indefinitely. Parsed orders are
 * cached by their raw storage string.
 */
let pendingOrderCache: { raw: string | null; value: PendingOrder | null } | null =
  null;

export function getPendingOrderSnapshot(): PendingOrder | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(PENDING_ORDER_KEY);
  } catch {
    return null;
  }

  if (!pendingOrderCache || pendingOrderCache.raw !== raw) {
    pendingOrderCache = { raw, value: parsePendingOrder(raw) };
  }
  return pendingOrderCache.value;
}

export function getPendingOrderServerSnapshot(): PendingOrder | null {
  return null;
}

/** No external mutations are subscribed to; the snapshot is read on render. */
export function subscribePendingOrder(): () => void {
  return () => {};
}

// ── WhatsApp handoff ─────────────────────────────────────────────────────────

/** Generic wa.me link for customer support. Returns null until configured. */
export function buildWhatsAppUrl(message: string): string | null {
  if (!WHATSAPP_NUMBER) return null;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Build the formatted order summary sent to the store's WhatsApp. */
export function buildOrderWhatsAppMessage(order: PendingOrder): string {
  const ar = order.locale === "ar";
  const loc = order.locale;
  const lines: string[] = [];

  if (order.demoOnly) lines.push(ar ? "⚠️ طلب تجريبي فقط — ليس طلبًا حقيقيًا" : "⚠️ DEMO ONLY — NOT A REAL ORDER");
  if (order.demoOnly) lines.push(ar ? "⚠️ طلب تجريبي فقط — ليس طلبًا حقيقيًا" : "⚠️ DEMO ONLY — NOT A REAL ORDER");
  lines.push(ar ? "طلب جديد — One Zero Three" : "New order — One Zero Three");
  lines.push(ar ? `رقم الطلب: ${order.referenceId}` : `Order reference: ${order.referenceId}`);
  lines.push(
    ar
      ? `تاريخ الطلب: ${new Date(order.createdAt).toLocaleString("ar-EG-u-nu-latn")}`
      : `Placed at: ${new Date(order.createdAt).toLocaleString("en-GB")}`
  );
  lines.push("——————————————");
  lines.push(ar ? "المنتجات:" : "Items:");

  for (const item of order.items) {
    const name = item.name[loc];
    const variant = item.variantLabel?.[loc];
    const suffix = variant ? ` (${variant})` : "";
    lines.push(
      `• ${name}${suffix} × ${item.quantity} — ${formatMoney(item.unitPrice * item.quantity, loc)}`
    );
  }

  lines.push("——————————————");
  lines.push(`${ar ? "الإجمالي الفرعي" : "Subtotal"}: ${formatMoney(order.subtotal, loc)}`);
  if (order.discount && order.discount > 0) {
    lines.push(`${ar ? "كوبون تجريبي" : "Demo coupon"} ${order.couponCode ?? ""}: −${formatMoney(order.discount, loc)}`);
  }
  if (order.discount && order.discount > 0) {
    lines.push(`${ar ? "كوبون تجريبي" : "Demo coupon"} ${order.couponCode ?? ""}: −${formatMoney(order.discount, loc)}`);
  }
  lines.push(
    `${ar ? "الشحن" : "Shipping"}: ${
      order.shipping === 0 ? (ar ? "مجاني" : "Free") : formatMoney(order.shipping, loc)
    }`
  );
  lines.push(`${ar ? "الإجمالي" : "Total"}: ${formatMoney(order.total, loc)}`);
  lines.push("——————————————");
  lines.push(`${ar ? "الاسم" : "Name"}: ${order.customer.fullName}`);
  lines.push(`${ar ? "الهاتف" : "Phone"}: ${order.customer.phone}`);
  if (order.customer.altPhone) {
    lines.push(`${ar ? "هاتف بديل" : "Alt phone"}: ${order.customer.altPhone}`);
  }
  lines.push(
    `${ar ? "المحافظة" : "Governorate"}: ${order.customer.governorate} — ${
      order.customer.city
    }`
  );
  lines.push(`${ar ? "العنوان" : "Address"}: ${order.customer.address}`);
  if (order.customer.landmark) {
    lines.push(`${ar ? "علامة مميزة" : "Landmark"}: ${order.customer.landmark}`);
  }
  if (order.customer.notes) {
    lines.push(`${ar ? "ملاحظات" : "Notes"}: ${order.customer.notes}`);
  }
  lines.push("——————————————");
  lines.push(ar ? "الدفع: عند الاستلام" : "Payment: cash on delivery");

  return lines.join("\n");
}

export function getOrderWhatsAppUrl(order: PendingOrder): string | null {
  return buildWhatsAppUrl(buildOrderWhatsAppMessage(order));
}

export function getSupportWhatsAppUrl(locale: string = "ar"): string | null {
  return buildWhatsAppUrl(
    locale === "en"
      ? "Hello One Zero Three, I would like help with an order."
      : "مرحباً One Zero Three، أحتاج مساعدة بخصوص طلب."
  );
}
