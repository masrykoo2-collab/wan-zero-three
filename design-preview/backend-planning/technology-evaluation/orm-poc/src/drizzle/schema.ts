import { sql } from "drizzle-orm";
import { check, integer, numeric, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  phoneE164: text("phone_e164").notNull().unique(),
  role: text("role").notNull().default("customer"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(), sku: text("sku").notNull().unique(),
  name: text("name").notNull(), price: numeric("price", { precision: 12, scale: 2 }).notNull(),
});
export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(), userId: uuid("user_id").references(() => users.id),
  idempotencyKey: text("idempotency_key").notNull(), payloadHash: text("payload_hash").notNull(),
  status: text("status").notNull().default("pending_confirmation"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex("orders_idempotency_key_uq").on(table.idempotencyKey)]);
export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(), orderId: uuid("order_id").notNull().references(() => orders.id),
  productId: uuid("product_id").notNull().references(() => products.id), quantity: integer("quantity").notNull(),
  unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
}, (table) => [check("order_items_quantity_positive", sql`${table.quantity} > 0`)]);
export const coupons = pgTable("coupons", {
  id: uuid("id").defaultRandom().primaryKey(), codeDigest: text("code_digest").notNull().unique(),
  remainingUses: integer("remaining_uses").notNull(),
}, (table) => [check("coupons_remaining_uses_nonnegative", sql`${table.remainingUses} >= 0`)]);
export const couponRedemptions = pgTable("coupon_redemptions", {
  id: uuid("id").defaultRandom().primaryKey(), couponId: uuid("coupon_id").notNull().references(() => coupons.id),
  userId: uuid("user_id").references(() => users.id), orderId: uuid("order_id").notNull().references(() => orders.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex("coupon_redemptions_coupon_order_uq").on(table.couponId, table.orderId)]);
export const pointsLedger = pgTable("points_ledger", {
  id: uuid("id").defaultRandom().primaryKey(), userId: uuid("user_id").notNull().references(() => users.id),
  idempotencyKey: text("idempotency_key").notNull(), delta: integer("delta").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex("points_ledger_idempotency_uq").on(table.userId, table.idempotencyKey)]);
export const walletLedger = pgTable("wallet_ledger", {
  id: uuid("id").defaultRandom().primaryKey(), userId: uuid("user_id").notNull().references(() => users.id),
  idempotencyKey: text("idempotency_key").notNull(), delta: numeric("delta", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex("wallet_ledger_idempotency_uq").on(table.userId, table.idempotencyKey)]);
export const authSessions = pgTable("auth_sessions", {
  id: uuid("id").defaultRandom().primaryKey(), userId: uuid("user_id").notNull().references(() => users.id),
  tokenHash: text("token_hash").notNull().unique(), expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
});
export const schema = { users, products, orders, orderItems, coupons, couponRedemptions, pointsLedger, walletLedger, authSessions };
export const schemaTableCount = Object.keys(schema).length;
