/**
 * One Zero Three — order-creation logic (Phase 4, Step 3)
 *
 * Framework-free module. The future POST /api/orders handler (and the
 * Flutter API) call createOrder() with UNTRUSTED client input; everything
 * money- or stock-related is recomputed here from the database.
 *
 * Rules enforced here (Phase 4 exit gate):
 * - Client-sent price/total/coupon/discount fields are never read.
 * - Duplicate variant lines are merged; variants are row-locked in id
 *   order inside one transaction, so concurrent orders cannot oversell
 *   and cannot deadlock each other.
 * - Stock is RESERVED (reserved_quantity += qty + RESERVE movement per
 *   order item), never deducted at order time. reserved_until = now +
 *   reservation_ttl_hours from store_settings (approved: 48h).
 * - Shipping priced server-side by governorate/area (RN Express
 *   rates, no free shipping; src/lib/commerce/shipping.ts is the
 *   one place to edit prices). An unpriced governorate is rejected
 *   with SHIPPING_UNAVAILABLE — never guessed.
 * - Snapshots: product/variant names + unit price on order_items,
 *   customer name/phone/address on orders. Later catalog edits never
 *   change a saved order.
 * - Idempotency: same key + same normalized payload returns the existing
 *   order (no second reservation); same key + different payload is
 *   rejected with IDEMPOTENCY_CONFLICT.
 * - Money: numeric(10,2) EGP in the DB; all math here in integer
 *   piasters (1 EGP = 100 piasters). No float money math anywhere.
 * - WhatsApp text/URL are pure functions of the SAVED order, so retrying
 *   the link can never create a second order.
 *
 * Connection role: the caller passes a Drizzle db bound to the server
 * writer connection (service role / postgres). RLS does not protect this
 * path by design — this module IS the governing check, which is why the
 * tests hammer it. TEST/DEVELOPMENT ONLY at this phase.
 */
import { createHash, randomBytes } from 'node:crypto';
import { and, asc, eq, inArray, lte } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
import { quoteShipping } from '@/lib/commerce/shipping';
import {
  auditLog,
  inventoryMovements,
  orderItems,
  orders,
  products,
  productVariants,
  storeSettings,
} from './schema';

export type Db = PostgresJsDatabase<typeof schema>;
type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

export type OrderRow = typeof orders.$inferSelect;
export type OrderItemRow = typeof orderItems.$inferSelect;
export interface SavedOrder {
  order: OrderRow;
  items: OrderItemRow[];
  /** true when an idempotent replay returned the pre-existing order */
  replayed: boolean;
}

export type OrderErrorCode =
  | 'VALIDATION'
  | 'VARIANT_NOT_FOUND'
  | 'PRODUCT_INACTIVE'
  | 'VARIANT_INACTIVE'
  | 'OUT_OF_STOCK'
  | 'IDEMPOTENCY_CONFLICT'
  | 'ORDER_NOT_FOUND'
  | 'ORDER_NOT_CANCELLABLE'
  | 'SHIPPING_UNAVAILABLE';

export class OrderError extends Error {
  code: OrderErrorCode;
  details: Record<string, unknown>;
  constructor(code: OrderErrorCode, message: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = 'OrderError';
    this.code = code;
    this.details = details;
  }
}

/** Untrusted client input. Extra fields (price, total, coupon, ...) are ignored. */
export interface CreateOrderInput {
  idempotencyKey: string;
  items: Array<{ variantId: string; quantity: number }>;
  customer: {
    fullName: string;
    phone: string;
    altPhone?: string | null;
    governorateCode?: string | null;
    city?: string | null;
    addressLine1?: string | null;
    landmark?: string | null;
    notes?: string | null;
  };
  locale?: 'ar' | 'en';
}

export interface CreateOrderOptions {
  /** Server-set from the session, never from the client body. Null = guest. */
  customerId?: string | null;
  /**
   * Record-only mode: save the order without stock checks and without
   * reserving inventory (real quantities not entered yet). Prices and
   * totals are still recomputed from the DB.
   */
  recordOnly?: boolean;
  /** Injectable clock for tests. */
  now?: Date;
}

// ---------------------------------------------------------------------------
// Money — integer piasters only
// ---------------------------------------------------------------------------

/** Parse a numeric(10,2) string like "9010.00" into integer piasters. */
export function moneyToPiasters(value: string): number {
  const m = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!m) throw new OrderError('VALIDATION', `Invalid money value: ${value}`);
  const piasters = Number(m[2]) * 100 + Number((m[3] ?? '0').padEnd(2, '0'));
  return m[1] === '-' ? -piasters : piasters;
}

/** Format integer piasters as a numeric(10,2) string, e.g. 47500 -> "475.00". */
export function piastersToMoney(piasters: number): string {
  const sign = piasters < 0 ? '-' : '';
  const abs = Math.abs(piasters);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

/** Human format with thousands separators, e.g. 901000 -> "9,010.00". */
export function formatMoney(piasters: number): string {
  const [whole, frac] = piastersToMoney(piasters).split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${frac}`;
}

// ---------------------------------------------------------------------------
// Input normalization (untrusted -> canonical). Anything not listed here is
// dropped, including any price/total/coupon the client tried to send.
// ---------------------------------------------------------------------------

interface NormalizedInput {
  idempotencyKey: string;
  items: Array<{ variantId: string; quantity: number }>; // merged, sorted by variantId
  customer: Required<CreateOrderInput['customer']>;
  locale: 'ar' | 'en';
}

function cleanString(value: unknown, field: string, min: number, max: number): string {
  if (typeof value !== 'string') {
    throw new OrderError('VALIDATION', `${field} must be a string`, { field });
  }
  const v = value.trim();
  if (v.length < min || v.length > max) {
    throw new OrderError('VALIDATION', `${field} length must be ${min}..${max}`, { field });
  }
  return v;
}

function cleanOptional(value: unknown, field: string, max: number): string | null {
  if (value === undefined || value === null || value === '') return null;
  return cleanString(value, field, 1, max);
}

function normalizePhone(value: unknown, field: string): string {
  const raw = cleanString(value, field, 10, 20);
  const normalized = raw.replace(/[\s-]/g, '');
  if (!/^\+?\d{10,15}$/.test(normalized)) {
    throw new OrderError('VALIDATION', `${field} is not a valid phone number`, { field });
  }
  return normalized;
}

function normalizeInput(input: CreateOrderInput): NormalizedInput {
  if (!input || typeof input !== 'object') {
    throw new OrderError('VALIDATION', 'input must be an object');
  }
  const idempotencyKey = cleanString(input.idempotencyKey, 'idempotencyKey', 8, 200);

  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 50) {
    throw new OrderError('VALIDATION', 'items must be an array of 1..50 lines');
  }
  const merged = new Map<string, number>();
  for (const line of input.items) {
    const variantId = cleanString(line?.variantId, 'items[].variantId', 1, 100);
    const quantity = line?.quantity;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new OrderError('VALIDATION', 'items[].quantity must be an integer 1..99', {
        variantId,
      });
    }
    merged.set(variantId, (merged.get(variantId) ?? 0) + quantity);
  }
  const items = [...merged.entries()]
    .map(([variantId, quantity]) => {
      if (quantity > 99) {
        throw new OrderError('VALIDATION', 'merged quantity per variant must be <= 99', {
          variantId,
          quantity,
        });
      }
      return { variantId, quantity };
    })
    .sort((a, b) => (a.variantId < b.variantId ? -1 : 1));

  const c = input.customer ?? ({} as CreateOrderInput['customer']);
  const customer: NormalizedInput['customer'] = {
    fullName: cleanString(c.fullName, 'customer.fullName', 2, 120),
    phone: normalizePhone(c.phone, 'customer.phone'),
    altPhone:
      c.altPhone === undefined || c.altPhone === null || c.altPhone === ''
        ? null
        : normalizePhone(c.altPhone, 'customer.altPhone'),
    governorateCode: cleanOptional(c.governorateCode, 'customer.governorateCode', 50),
    city: cleanOptional(c.city, 'customer.city', 100),
    addressLine1: cleanOptional(c.addressLine1, 'customer.addressLine1', 300),
    landmark: cleanOptional(c.landmark, 'customer.landmark', 200),
    notes: cleanOptional(c.notes, 'customer.notes', 500),
  };

  const locale = input.locale === 'en' ? 'en' : 'ar';
  return { idempotencyKey, items, customer, locale };
}

function payloadHash(n: NormalizedInput, customerId: string | null): string {
  const canonical = JSON.stringify({
    items: n.items,
    customer: n.customer,
    locale: n.locale,
    customerId,
  });
  return createHash('sha256').update(canonical).digest('hex');
}

// ---------------------------------------------------------------------------
// Order reference — OZT-YYMMDD-XXXXXXXX, CSPRNG, unambiguous alphabet
// ---------------------------------------------------------------------------

const REF_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // no 0/O/1/I/L

export function generateReference(now: Date): string {
  const yy = String(now.getUTCFullYear()).slice(2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const bytes = randomBytes(8);
  let suffix = '';
  for (const b of bytes) suffix += REF_ALPHABET[b % REF_ALPHABET.length];
  return `OZT-${yy}${mm}${dd}-${suffix}`;
}

// ---------------------------------------------------------------------------
// Settings (approved values live in store_settings; defaults match them)
// ---------------------------------------------------------------------------

interface Settings {
  reservationTtlHours: number;
}

async function readSettings(tx: Tx): Promise<Settings> {
  const rows = await tx
    .select()
    .from(storeSettings)
    .where(
      inArray(storeSettings.key, ['reservation_ttl_hours']),
    );
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const ttl = Number(map.get('reservation_ttl_hours') ?? '48');
  return {
    reservationTtlHours: Number.isFinite(ttl) && ttl > 0 ? ttl : 48,
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isUniqueViolation(err: unknown): boolean {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === '23505' || e?.cause?.code === '23505';
}

async function loadSavedOrder(db: Db | Tx, orderId: string): Promise<SavedOrder> {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!order) throw new OrderError('ORDER_NOT_FOUND', `order ${orderId} not found`);
  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))
    .orderBy(asc(orderItems.createdAt), asc(orderItems.id));
  return { order, items, replayed: false };
}

async function findByIdempotencyKey(
  db: Db,
  key: string,
): Promise<{ order: OrderRow } | null> {
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.idempotencyKey, key));
  return order ? { order } : null;
}

// ---------------------------------------------------------------------------
// createOrder
// ---------------------------------------------------------------------------

export async function createOrder(
  db: Db,
  input: CreateOrderInput,
  opts: CreateOrderOptions = {},
): Promise<SavedOrder> {
  const n = normalizeInput(input);
  const customerId = opts.customerId ?? null;
  const recordOnly = opts.recordOnly ?? false;
  const now = opts.now ?? new Date();
  const hash = payloadHash(n, customerId);

  // Fast-path idempotent replay (the unique index + retry below covers races).
  const existing = await findByIdempotencyKey(db, n.idempotencyKey);
  if (existing) {
    if (existing.order.payloadHash !== hash) {
      throw new OrderError(
        'IDEMPOTENCY_CONFLICT',
        'idempotency key already used with a different payload',
      );
    }
    const saved = await loadSavedOrder(db, existing.order.id);
    return { ...saved, replayed: true };
  }

  // Price shipping from governorate/area before opening the
  // transaction; replay above still returns an already-saved order.
  const shippingQuote = quoteShipping({
    governorate: n.customer.governorateCode,
    area: n.customer.city,
  });
  if (shippingQuote.costEgp === null) {
    throw new OrderError(
      'SHIPPING_UNAVAILABLE',
      `no shipping rate for governorate ${n.customer.governorateCode ?? '(none)'}`,
      { governorate: n.customer.governorateCode, area: n.customer.city },
    );
  }
  const shippingPiasters = shippingQuote.costEgp * 100;

  // Retry only on reference collision; idempotency races resolve via re-read.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await db.transaction(async (tx) => {
        const settings = await readSettings(tx);
        const variantIds = n.items.map((i) => i.variantId);

        // Lock variant rows in id order (n.items is sorted) — serializes
        // concurrent orders on the same variant, no oversell, no deadlock.
        const rows = await tx
          .select({ variant: productVariants, product: products })
          .from(productVariants)
          .innerJoin(products, eq(productVariants.productId, products.id))
          .where(inArray(productVariants.id, variantIds))
          .orderBy(asc(productVariants.id))
          .for('update', { of: productVariants });

        const byVariant = new Map(rows.map((r) => [r.variant.id, r]));
        let subtotalPiasters = 0;
        const lines = n.items.map((item) => {
          const row = byVariant.get(item.variantId);
          if (!row) {
            throw new OrderError('VARIANT_NOT_FOUND', `variant ${item.variantId} not found`, {
              variantId: item.variantId,
            });
          }
          if (!row.product.isActive) {
            throw new OrderError('PRODUCT_INACTIVE', `product ${row.product.id} is inactive`, {
              variantId: item.variantId,
              productId: row.product.id,
            });
          }
          if (!row.variant.isActive) {
            throw new OrderError('VARIANT_INACTIVE', `variant ${item.variantId} is inactive`, {
              variantId: item.variantId,
            });
          }
          const available = row.variant.stockOnHand - row.variant.reservedQuantity;
          if (!recordOnly && available < item.quantity) {
            throw new OrderError('OUT_OF_STOCK', `variant ${item.variantId} out of stock`, {
              variantId: item.variantId,
              requested: item.quantity,
              available,
            });
          }
          const unitPricePiasters = moneyToPiasters(
            row.variant.priceOverride ?? row.product.price,
          );
          subtotalPiasters += unitPricePiasters * item.quantity;
          return { item, row, unitPricePiasters };
        });

        const totalPiasters = subtotalPiasters + shippingPiasters;
        const reservedUntil = recordOnly
          ? null
          : new Date(now.getTime() + settings.reservationTtlHours * 3_600_000);

        const [order] = await tx
          .insert(orders)
          .values({
            referenceId: generateReference(now),
            idempotencyKey: n.idempotencyKey,
            payloadHash: hash,
            status: 'pending',
            customerId,
            customerFullName: n.customer.fullName,
            customerPhone: n.customer.phone,
            customerAltPhone: n.customer.altPhone,
            governorateCode: n.customer.governorateCode,
            city: n.customer.city,
            addressLine1: n.customer.addressLine1,
            landmark: n.customer.landmark,
            notes: n.customer.notes,
            locale: n.locale,
            paymentMethod: 'cod',
            subtotalEgp: piastersToMoney(subtotalPiasters),
            shippingEgp: piastersToMoney(shippingPiasters),
            discountEgp: '0.00',
            totalEgp: piastersToMoney(totalPiasters),
            reservedUntil,
          })
          .returning();

        const savedItems: OrderItemRow[] = [];
        for (const { item, row, unitPricePiasters } of lines) {
          const [orderItem] = await tx
            .insert(orderItems)
            .values({
              orderId: order.id,
              productId: row.product.id,
              variantId: row.variant.id,
              productNameAr: row.product.nameAr,
              productNameEn: row.product.nameEn,
              variantLabelAr: row.variant.labelAr,
              variantLabelEn: row.variant.labelEn,
              sku: row.variant.sku ?? row.product.sku,
              unitPriceEgp: piastersToMoney(unitPricePiasters),
              quantity: item.quantity,
            })
            .returning();
          savedItems.push(orderItem);

          if (recordOnly) continue;
          const reservedBefore = row.variant.reservedQuantity;
          const reservedAfter = reservedBefore + item.quantity;
          await tx
            .update(productVariants)
            .set({ reservedQuantity: reservedAfter })
            .where(eq(productVariants.id, row.variant.id));

          await tx.insert(inventoryMovements).values({
            variantId: row.variant.id,
            productId: row.product.id,
            orderId: order.id,
            orderItemId: orderItem.id,
            movementType: 'RESERVE',
            bucket: 'RESERVED',
            quantityDelta: item.quantity,
            onHandBefore: row.variant.stockOnHand,
            onHandAfter: row.variant.stockOnHand,
            reservedBefore,
            reservedAfter,
            reasonCode: 'ORDER_CREATED',
            actorId: null,
            // Ledger actor_role has no 'customer' (check constraint);
            // the server writer records the reservation as 'system'.
            actorRole: 'system',
            idempotencyKey: n.idempotencyKey,
          });
        }

        await tx.insert(auditLog).values({
          actorId: null,
          actorRole: 'customer',
          action: 'order.created',
          entityType: 'order',
          entityId: order.id,
          after: {
            referenceId: order.referenceId,
            totalEgp: order.totalEgp,
            itemCount: savedItems.length,
            guest: customerId === null,
            recordOnly,
          },
        });

        return { order, items: savedItems, replayed: false };
      });
    } catch (err) {
      if (!isUniqueViolation(err)) throw err;
      // Either a concurrent same-key insert won, or a reference collided.
      const raced = await findByIdempotencyKey(db, n.idempotencyKey);
      if (raced) {
        if (raced.order.payloadHash !== hash) {
          throw new OrderError(
            'IDEMPOTENCY_CONFLICT',
            'idempotency key already used with a different payload',
          );
        }
        const saved = await loadSavedOrder(db, raced.order.id);
        return { ...saved, replayed: true };
      }
      // Reference collision — loop and regenerate. Reservation side
      // effects rolled back with the aborted transaction.
    }
  }
  throw new OrderError('VALIDATION', 'could not allocate a unique order reference');
}

// ---------------------------------------------------------------------------
// Reservation release (shared by cancel + expiry). Exactly-once is enforced
// by three layers: order row lock + status transition, per-item movement
// unique guard, and the reserved counter check constraint.
// ---------------------------------------------------------------------------

async function releaseReservation(
  tx: Tx,
  order: OrderRow,
  reason: 'ORDER_CANCELLED' | 'RESERVATION_EXPIRED',
  now: Date,
  actor: { actorId: string | null; actorRole: 'system' | 'staff' | 'manager' | 'admin' },
): Promise<void> {
  const items = await tx
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id))
    .orderBy(asc(orderItems.variantId));

  for (const item of items) {
    const [variant] = await tx
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, item.variantId))
      .for('update');
    if (!variant) continue; // variant deleted — nothing to release
    const reservedBefore = variant.reservedQuantity;
    const reservedAfter = reservedBefore - item.quantity;
    if (reservedAfter < 0) {
      // Ledger/counter drift — refuse rather than silently corrupt stock.
      throw new OrderError('VALIDATION', 'reserved counter would go negative', {
        variantId: item.variantId,
        reservedBefore,
        quantity: item.quantity,
      });
    }
    await tx
      .update(productVariants)
      .set({ reservedQuantity: reservedAfter })
      .where(eq(productVariants.id, variant.id));
    await tx.insert(inventoryMovements).values({
      variantId: variant.id,
      productId: item.productId,
      orderId: order.id,
      orderItemId: item.id,
      movementType: 'RELEASE_RESERVATION',
      bucket: 'RESERVED',
      quantityDelta: -item.quantity,
      onHandBefore: variant.stockOnHand,
      onHandAfter: variant.stockOnHand,
      reservedBefore,
      reservedAfter,
      reasonCode: reason,
      actorId: actor.actorId,
      actorRole: actor.actorRole,
      idempotencyKey: order.idempotencyKey,
    });
  }

  await tx
    .update(orders)
    .set({ status: 'cancelled', cancelledAt: now, reservedUntil: null })
    .where(eq(orders.id, order.id));

  await tx.insert(auditLog).values({
    actorId: actor.actorId,
    actorRole: actor.actorRole,
    action: reason === 'ORDER_CANCELLED' ? 'order.cancelled' : 'order.reservation_expired',
    entityType: 'order',
    entityId: order.id,
    before: { status: order.status, referenceId: order.referenceId },
    after: { status: 'cancelled' },
  });
}

export interface CancelResult {
  order: OrderRow;
  alreadyCancelled: boolean;
}

/**
 * Cancel a pending order and release its reservation exactly once.
 * Cancelling an already-cancelled order is a clean no-op. Orders past
 * 'pending' (confirmed onward) are Phase 6 lifecycle territory and are
 * rejected here — their stock handling differs (sale already confirmed).
 */
export async function cancelOrder(
  db: Db,
  orderId: string,
  opts: {
    actorId?: string | null;
    actorRole?: 'system' | 'staff' | 'manager' | 'admin';
    now?: Date;
  } = {},
): Promise<CancelResult> {
  const now = opts.now ?? new Date();
  return db.transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .for('update');
    if (!order) throw new OrderError('ORDER_NOT_FOUND', `order ${orderId} not found`);
    if (order.status === 'cancelled') return { order, alreadyCancelled: true };
    if (order.status !== 'pending') {
      throw new OrderError(
        'ORDER_NOT_CANCELLABLE',
        `order in status ${order.status} cannot be cancelled here`,
        { status: order.status },
      );
    }
    await releaseReservation(tx, order, 'ORDER_CANCELLED', now, {
      actorId: opts.actorId ?? null,
      actorRole: opts.actorRole ?? 'system',
    });
    const [updated] = await tx.select().from(orders).where(eq(orders.id, orderId));
    return { order: updated, alreadyCancelled: false };
  });
}

/**
 * Release reservations whose TTL passed. The order is cancelled (unpaid
 * COD order never confirmed within the window) — product decision flagged
 * in step-3-proof.md. Safe to run repeatedly / concurrently: row locks
 * with SKIP LOCKED + status transition make each release exactly-once.
 * Returns the released order ids.
 */
export async function releaseExpiredReservations(
  db: Db,
  opts: { now?: Date; limit?: number } = {},
): Promise<string[]> {
  const now = opts.now ?? new Date();
  const limit = opts.limit ?? 100;
  return db.transaction(async (tx) => {
    const expired = await tx
      .select()
      .from(orders)
      .where(and(eq(orders.status, 'pending'), lte(orders.reservedUntil, now)))
      .orderBy(asc(orders.reservedUntil))
      .limit(limit)
      .for('update', { skipLocked: true });

    const released: string[] = [];
    for (const order of expired) {
      await releaseReservation(tx, order, 'RESERVATION_EXPIRED', now, {
        actorId: null,
        actorRole: 'system',
      });
      released.push(order.id);
    }
    return released;
  });
}

// ---------------------------------------------------------------------------
// WhatsApp — pure functions of the saved order. Retrying the link never
// creates a new order; the message always matches the DB record.
// ---------------------------------------------------------------------------

export const STORE_WHATSAPP_NUMBER = '201094885643';

export function buildWhatsAppMessage(saved: SavedOrder): string {
  const { order, items } = saved;
  const lines: string[] = [
    'طلب جديد من متجر One Zero Three',
    `رقم الطلب: ${order.referenceId}`,
    '------------------',
  ];
  items.forEach((item, i) => {
    const label = item.variantLabelAr ? ` (${item.variantLabelAr})` : '';
    const lineTotal = moneyToPiasters(item.unitPriceEgp) * item.quantity;
    lines.push(
      `${i + 1}) ${item.productNameAr}${label} × ${item.quantity} = ${formatMoney(lineTotal)} جنيه`,
    );
  });
  lines.push('------------------');
  lines.push(`المجموع الفرعي: ${formatMoney(moneyToPiasters(order.subtotalEgp))} جنيه`);
  lines.push(
    `الشحن: ${formatMoney(moneyToPiasters(order.shippingEgp))} جنيه`,
  );
  lines.push(`الإجمالي عند الاستلام: ${formatMoney(moneyToPiasters(order.totalEgp))} جنيه`);
  lines.push('------------------');
  lines.push(`الاسم: ${order.customerFullName}`);
  lines.push(`التليفون: ${order.customerPhone}`);
  const address = [order.city, order.addressLine1, order.landmark]
    .filter((p) => p && p.trim() !== '')
    .join('، ');
  if (address) lines.push(`العنوان: ${address}`);
  if (order.notes) lines.push(`ملحوظة للمندوب: ${order.notes}`);
  return lines.join('\n');
}

export function buildWhatsAppUrl(
  saved: SavedOrder,
  phone: string = STORE_WHATSAPP_NUMBER,
): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(buildWhatsAppMessage(saved))}`;
}
