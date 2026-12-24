/**
 * One Zero Three — Drizzle schema v1 (Phase 4, Step 1)
 *
 * Mirrors migrations/0001_schema_v1.sql + 0002_close_catalog_gaps.sql,
 * which are the source of truth for
 * triggers, functions, views and the guest-tracking RPC (things Drizzle
 * does not model). Keep the two in sync: any schema change lands as a new
 * numbered SQL migration AND an edit here.
 *
 * Conventions (from the proven PoC):
 * - Money is numeric(10,2) EGP. Drizzle returns numeric as string; handlers
 *   must do money math in integer piasters or a decimal type, never float.
 * - Catalog ids are preserved TEXT ids (products 'sw-004', variants
 *   'sw-004-default', categories/brands slug PKs).
 * - profiles.role is the SOLE source of truth for roles.
 * - Inventory counters are written ONLY by the server writer, in the same
 *   transaction as the inventory_movements row.
 * - Per-request transactions MUST set request.jwt.claims AND
 *   `SET LOCAL ROLE authenticated` (or anon), otherwise RLS is silently
 *   bypassed by the postgres connection role (PoC gate P1 finding).
 *
 * Requires drizzle-orm >= 0.36 (pgPolicy / .enableRLS()).
 * TEST/DEVELOPMENT ONLY at this phase — no production data.
 */
import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgPolicy,
  primaryKey,
  pgSchema,
  pgTable,
  pgView,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

// ---------------------------------------------------------------------------
// auth.users stub — FK target only. Supabase owns the auth schema; never
// migrate or write this table from the app.
// ---------------------------------------------------------------------------
const authSchema = pgSchema('auth');
export const authUsers = authSchema.table('users', {
  id: uuid('id').primaryKey(),
});

// ---------------------------------------------------------------------------
// Enums (identical to the SQL migration)
// ---------------------------------------------------------------------------
export const orderStatus = pgEnum('order_status', [
  'pending',
  'confirmed',
  'preparing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'returned',
  'return_requested',
]);

export const movementType = pgEnum('movement_type', [
  'RESTOCK',
  'RESERVE',
  'RELEASE_RESERVATION',
  'CONFIRM_SALE',
  'CANCEL_RESTOCK',
  'RETURN_TO_STOCK',
  'RETURN_DAMAGED',
  'ADJUSTMENT',
]);

export const movementBucket = pgEnum('movement_bucket', ['ON_HAND', 'RESERVED']);

export const reasonCode = pgEnum('reason_code', [
  'ORDER_CREATED',
  'ORDER_CONFIRMED',
  'ORDER_CANCELLED',
  'RESERVATION_EXPIRED',
  'CUSTOMER_RETURN',
  'SUPPLIER_DELIVERY',
  'STOCKTAKE',
  'DAMAGE',
  'CORRECTION',
]);

const money = (name: string) => numeric(name, { precision: 10, scale: 2 });
const createdAt = () =>
  timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true }).notNull().defaultNow();

// ---------------------------------------------------------------------------
// profiles — role is the sole source of truth; first admin created manually
// ---------------------------------------------------------------------------
export const profiles = pgTable(
  'profiles',
  {
    id: uuid('id')
      .primaryKey()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    role: text('role'), // 'admin' | 'manager' | 'staff' | null (customer)
    fullName: text('full_name'),
    phone: text('phone'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      'profiles_role_check',
      sql`${t.role} is null or ${t.role} in ('admin', 'manager', 'staff')`,
    ),
    pgPolicy('Users can view own profile', {
      for: 'select',
      to: 'authenticated',
      using: sql`${t.id} = auth.uid()`,
    }),
    pgPolicy('Admins with AAL2 can view all profiles', {
      for: 'select',
      to: 'authenticated',
      using: sql`public.is_admin() and public.is_aal2()`,
    }),
  ],
).enableRLS();

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------
export const brands = pgTable(
  'brands',
  {
    slug: text('slug').primaryKey(),
    nameAr: text('name_ar').notNull(),
    nameEn: text('name_en').notNull(),
    logoUrl: text('logo_url'),
    // Registry metadata (migration 0002)
    taglineAr: text('tagline_ar'),
    taglineEn: text('tagline_en'),
    descriptionAr: text('description_ar'),
    descriptionEn: text('description_en'),
    logoAltAr: text('logo_alt_ar'),
    logoAltEn: text('logo_alt_en'),
    bannerImageUrl: text('banner_image_url'),
    accentColor: text('accent_color'),
    monogram: text('monogram'),
    theme: text('theme'), // 'dark' | 'light' | null
    comingSoon: boolean('coming_soon').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      'brands_accent_color_check',
      sql`${t.accentColor} is null or ${t.accentColor} ~ '^#[0-9A-Fa-f]{6}$'`,
    ),
    check(
      'brands_theme_check',
      sql`${t.theme} is null or ${t.theme} in ('dark', 'light')`,
    ),
    pgPolicy('Public can view active brands', {
      for: 'select',
      to: ['anon', 'authenticated'],
      using: sql`${t.isActive} = true`,
    }),
    pgPolicy('Catalog managers can manage brands', {
      for: 'all',
      to: 'authenticated',
      using: sql`public.can_manage_catalog()`,
      withCheck: sql`public.can_manage_catalog()`,
    }),
  ],
).enableRLS();

export const categories = pgTable(
  'categories',
  {
    slug: text('slug').primaryKey(),
    nameAr: text('name_ar').notNull(),
    nameEn: text('name_en').notNull(),
    descriptionAr: text('description_ar'),
    descriptionEn: text('description_en'),
    imageUrl: text('image_url'),
    // Browse metadata (migration 0002). comingSoon is a display state;
    // isActive stays the visibility switch (coming-soon rows are active).
    browseId: text('browse_id').unique(),
    icon: text('icon'),
    navigationNameAr: text('navigation_name_ar'),
    navigationNameEn: text('navigation_name_en'),
    bannerImageUrl: text('banner_image_url'),
    productCategorySlug: text('product_category_slug'),
    comingSoon: boolean('coming_soon').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    pgPolicy('Public can view active categories', {
      for: 'select',
      to: ['anon', 'authenticated'],
      using: sql`${t.isActive} = true`,
    }),
    pgPolicy('Catalog managers can manage categories', {
      for: 'all',
      to: 'authenticated',
      using: sql`public.can_manage_catalog()`,
      withCheck: sql`public.can_manage_catalog()`,
    }),
  ],
).enableRLS();

export const products = pgTable(
  'products',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    categorySlug: text('category_slug').references(() => categories.slug),
    brandSlug: text('brand_slug').references(() => brands.slug),
    nameAr: text('name_ar').notNull(),
    nameEn: text('name_en').notNull(),
    shortDescriptionAr: text('short_description_ar'),
    shortDescriptionEn: text('short_description_en'),
    longDescriptionAr: text('long_description_ar'),
    longDescriptionEn: text('long_description_en'),
    price: money('price').notNull(),
    sku: text('sku'),
    // Catalog tags (iOS/Android/ANC/...) + homepage featured flag (0002)
    compatibility: text('compatibility').array().notNull().default([]),
    featured: boolean('featured').notNull().default(false),
    specs: jsonb('specs').notNull().default({}),
    // Display order of specs keys; content stays jsonb (migration 0002)
    specsOrder: text('specs_order').array().notNull().default([]),
    youtubeVideoUrl: text('youtube_video_url'),
    reviewCoverImageUrl: text('review_cover_image_url'),
    isNew: boolean('is_new').notNull().default(false),
    // Catalog "added" date; dashboard edits must not move it (0002)
    addedAt: timestamp('added_at', { withTimezone: true }).notNull().defaultNow(),
    isActive: boolean('is_active').notNull().default(true),
    priceConfirmed: boolean('price_confirmed').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('products_price_check', sql`${t.price} >= 0`),
    index('idx_products_category').on(t.categorySlug),
    index('idx_products_brand').on(t.brandSlug),
    index('idx_products_active').on(t.isActive).where(sql`${t.isActive} = true`),
    index('idx_products_featured').on(t.featured).where(sql`${t.featured} = true`),
    pgPolicy('Public can view active products', {
      for: 'select',
      to: ['anon', 'authenticated'],
      using: sql`${t.isActive} = true`,
    }),
    pgPolicy('Catalog managers can manage products', {
      for: 'all',
      to: 'authenticated',
      using: sql`public.can_manage_catalog()`,
      withCheck: sql`public.can_manage_catalog()`,
    }),
  ],
).enableRLS();

export const productVariants = pgTable(
  'product_variants',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    labelAr: text('label_ar'),
    labelEn: text('label_en'),
    sku: text('sku'),
    priceOverride: money('price_override'),
    stockOnHand: integer('stock_on_hand').notNull().default(0),
    reservedQuantity: integer('reserved_quantity').notNull().default(0),
    availableQuantity: integer('available_quantity').generatedAlwaysAs(
      sql`stock_on_hand - reserved_quantity`,
    ),
    sortOrder: integer('sort_order').notNull().default(0),
    colorHex: text('color_hex'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      'product_variants_price_override_check',
      sql`${t.priceOverride} is null or ${t.priceOverride} >= 0`,
    ),
    check('product_variants_stock_on_hand_check', sql`${t.stockOnHand} >= 0`),
    check(
      'product_variants_reserved_quantity_check',
      sql`${t.reservedQuantity} >= 0`,
    ),
    check(
      'product_variants_color_hex_check',
      sql`${t.colorHex} is null or ${t.colorHex} ~ '^#[0-9A-Fa-f]{6}$'`,
    ),
    check(
      'product_variants_reserved_lte_on_hand',
      sql`${t.reservedQuantity} <= ${t.stockOnHand}`,
    ),
    index('idx_variants_product').on(t.productId),
    pgPolicy('Ops can view variant stock', {
      for: 'select',
      to: 'authenticated',
      using: sql`public.can_access_ops()`,
    }),
    pgPolicy('Catalog managers can manage variants', {
      for: 'all',
      to: 'authenticated',
      using: sql`public.can_manage_catalog()`,
      withCheck: sql`public.can_manage_catalog()`,
    }),
  ],
).enableRLS();

export const productImages = pgTable(
  'product_images',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    variantId: text('variant_id').references(() => productVariants.id, {
      onDelete: 'set null',
    }),
    url: text('url').notNull(),
    altAr: text('alt_ar'),
    altEn: text('alt_en'),
    // 'pending' until the server verifies the uploaded file, then 'confirmed'
    status: text('status').notNull().default('pending'),
    contentType: text('content_type'),
    sizeBytes: integer('size_bytes'),
    width: integer('width'),
    height: integer('height'),
    isPrimary: boolean('is_primary').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('product_images_status_check', sql`${t.status} in ('pending', 'confirmed')`),
    check('product_images_size_bytes_check', sql`${t.sizeBytes} is null or ${t.sizeBytes} > 0`),
    check('product_images_width_check', sql`${t.width} is null or ${t.width} > 0`),
    check('product_images_height_check', sql`${t.height} is null or ${t.height} > 0`),
    index('idx_images_product').on(t.productId, t.sortOrder),
    index('idx_images_confirmed')
      .on(t.productId)
      .where(sql`${t.status} = 'confirmed'`),
    pgPolicy('Public can view confirmed product images', {
      for: 'select',
      to: ['anon', 'authenticated'],
      using: sql`${t.status} = 'confirmed' and exists (
        select 1 from public.products p
        where p.id = ${t.productId} and p.is_active = true
      )`,
    }),
    pgPolicy('Ops can view all product images', {
      for: 'select',
      to: 'authenticated',
      using: sql`public.can_access_ops()`,
    }),
    pgPolicy('Catalog managers can manage product images', {
      for: 'all',
      to: 'authenticated',
      using: sql`public.can_manage_catalog()`,
      withCheck: sql`public.can_manage_catalog()`,
    }),
  ],
).enableRLS();

// ---------------------------------------------------------------------------
// Brand <-> category registry relation (migration 0002). Source of truth
// for brand.categorySlugs and category.brands[]; seeded from the brands.ts
// registry, never derived from products. sortOrder = registry order.
// ---------------------------------------------------------------------------
export const brandCategories = pgTable(
  'brand_categories',
  {
    brandSlug: text('brand_slug')
      .notNull()
      .references(() => brands.slug, { onDelete: 'cascade' }),
    categorySlug: text('category_slug')
      .notNull()
      .references(() => categories.slug, { onDelete: 'cascade' }),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.brandSlug, t.categorySlug] }),
    index('idx_brand_categories_category').on(t.categorySlug),
    pgPolicy('Public can view brand categories', {
      for: 'select',
      to: ['anon', 'authenticated'],
      using: sql`exists (
          select 1 from public.brands b
          where b.slug = ${t.brandSlug} and b.is_active = true
        ) and exists (
          select 1 from public.categories c
          where c.slug = ${t.categorySlug} and c.is_active = true
        )`,
    }),
    pgPolicy('Catalog managers can manage brand categories', {
      for: 'all',
      to: 'authenticated',
      using: sql`public.can_manage_catalog()`,
      withCheck: sql`public.can_manage_catalog()`,
    }),
  ],
).enableRLS();

// ---------------------------------------------------------------------------
// Customers / settings
// ---------------------------------------------------------------------------
export const customerAddresses = pgTable(
  'customer_addresses',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    customerId: uuid('customer_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    label: text('label'),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    altPhone: text('alt_phone'),
    governorateCode: text('governorate_code'),
    city: text('city'),
    addressLine1: text('address_line1'),
    landmark: text('landmark'),
    isDefault: boolean('is_default').notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('idx_addresses_customer').on(t.customerId),
    pgPolicy('Customers manage own addresses', {
      for: 'all',
      to: 'authenticated',
      using: sql`${t.customerId} = auth.uid()`,
      withCheck: sql`${t.customerId} = auth.uid()`,
    }),
    pgPolicy('Ops can view customer addresses', {
      for: 'select',
      to: 'authenticated',
      using: sql`public.can_access_ops()`,
    }),
  ],
).enableRLS();

export const storeSettings = pgTable(
  'store_settings',
  {
    key: text('key').primaryKey(),
    value: text('value').notNull(),
    updatedBy: uuid('updated_by').references(() => profiles.id),
    updatedAt: updatedAt(),
  },
  () => [
    pgPolicy('Ops can view settings', {
      for: 'select',
      to: 'authenticated',
      using: sql`public.can_access_ops()`,
    }),
  ],
).enableRLS();

// ---------------------------------------------------------------------------
// Orders — created ONLY by the server handler (service role). No client
// insert/update/delete policy exists, by design.
// ---------------------------------------------------------------------------
export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    referenceId: text('reference_id').notNull().unique(),
    idempotencyKey: text('idempotency_key').notNull().unique(),
    payloadHash: text('payload_hash').notNull(),
    status: orderStatus('status').notNull().default('pending'),
    customerId: uuid('customer_id').references(() => authUsers.id, {
      onDelete: 'set null',
    }),
    addressId: uuid('address_id').references(() => customerAddresses.id, {
      onDelete: 'set null',
    }),
    // Address snapshot — the order record, independent of saved addresses
    customerFullName: text('customer_full_name').notNull(),
    customerPhone: text('customer_phone').notNull(),
    customerAltPhone: text('customer_alt_phone'),
    governorateCode: text('governorate_code'),
    city: text('city'),
    addressLine1: text('address_line1'),
    landmark: text('landmark'),
    notes: text('notes'),
    locale: text('locale').notNull().default('ar'),
    paymentMethod: text('payment_method').notNull().default('cod'),
    subtotalEgp: money('subtotal_egp').notNull(),
    shippingEgp: money('shipping_egp').notNull(),
    discountEgp: money('discount_egp').notNull().default('0'),
    // Wallet part of discountEgp (migration 0015); written only by the
    // place_order_with_wallet RPC, refunded once on cancel/return.
    walletDiscountEgp: money('wallet_discount_egp').notNull().default('0'),
    totalEgp: money('total_egp').notNull(),
    reservedUntil: timestamp('reserved_until', { withTimezone: true }),
    reservationExtendedAt: timestamp('reservation_extended_at', {
      withTimezone: true,
    }),
    confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
    shippedAt: timestamp('shipped_at', { withTimezone: true }),
    outForDeliveryAt: timestamp('out_for_delivery_at', { withTimezone: true }),
    // Courier contact (0014): no column grant to anon/authenticated;
    // read/write only via the courier-contact RPCs so customers see the
    // number solely while out_for_delivery.
    courierName: text('courier_name'),
    courierPhone: text('courier_phone'),
    deliveredAt: timestamp('delivered_at', { withTimezone: true }),
    cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
    returnedAt: timestamp('returned_at', { withTimezone: true }),
    whatsappLinkOpenedAt: timestamp('whatsapp_link_opened_at', {
      withTimezone: true,
    }),
    whatsappConfirmedSentAt: timestamp('whatsapp_confirmed_sent_at', {
      withTimezone: true,
    }),
    whatsappConfirmedBy: uuid('whatsapp_confirmed_by').references(
      () => profiles.id,
    ),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('orders_locale_check', sql`${t.locale} in ('ar', 'en')`),
    check('orders_payment_method_check', sql`${t.paymentMethod} = 'cod'`),
    check('orders_subtotal_check', sql`${t.subtotalEgp} >= 0`),
    check('orders_shipping_check', sql`${t.shippingEgp} >= 0`),
    check('orders_discount_check', sql`${t.discountEgp} >= 0`),
    check(
      'orders_wallet_discount_check',
      sql`${t.walletDiscountEgp} >= 0 and ${t.walletDiscountEgp} <= ${t.discountEgp}`,
    ),
    check('orders_total_check', sql`${t.totalEgp} >= 0`),
    check(
      'orders_total_math_check',
      sql`${t.totalEgp} = ${t.subtotalEgp} + ${t.shippingEgp} - ${t.discountEgp}`,
    ),
    index('idx_orders_customer').on(t.customerId),
    index('idx_orders_status').on(t.status),
    index('idx_orders_phone').on(t.customerPhone),
    index('idx_orders_created').on(t.createdAt),
    index('idx_orders_reservation_expiry')
      .on(t.reservedUntil)
      .where(sql`${t.status} = 'pending'`),
    pgPolicy('Customers can view own orders', {
      for: 'select',
      to: 'authenticated',
      using: sql`${t.customerId} = auth.uid()`,
    }),
    pgPolicy('Ops can view all orders', {
      for: 'select',
      to: 'authenticated',
      using: sql`public.can_access_ops()`,
    }),
  ],
).enableRLS();

export const orderItems = pgTable(
  'order_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    productId: text('product_id')
      .notNull()
      .references(() => products.id),
    variantId: text('variant_id')
      .notNull()
      .references(() => productVariants.id),
    // Snapshots — later catalog edits never change old orders
    productNameAr: text('product_name_ar').notNull(),
    productNameEn: text('product_name_en').notNull(),
    variantLabelAr: text('variant_label_ar'),
    variantLabelEn: text('variant_label_en'),
    sku: text('sku'),
    unitPriceEgp: money('unit_price_egp').notNull(),
    quantity: integer('quantity').notNull(),
    lineTotalEgp: money('line_total_egp').generatedAlwaysAs(
      sql`unit_price_egp * quantity`,
    ),
    createdAt: createdAt(),
  },
  (t) => [
    check('order_items_unit_price_check', sql`${t.unitPriceEgp} >= 0`),
    check('order_items_quantity_check', sql`${t.quantity} >= 1 and ${t.quantity} <= 99`),
    index('idx_order_items_order').on(t.orderId),
    pgPolicy('Order items visible with parent order', {
      for: 'select',
      to: 'authenticated',
      using: sql`exists (
        select 1 from public.orders o
        where o.id = ${t.orderId}
          and (o.customer_id = auth.uid() or public.can_access_ops())
      )`,
    }),
  ],
).enableRLS();

// ---------------------------------------------------------------------------
// Customer wallet (migration 0015) — balance + append-only ledger + codes.
// Written ONLY by the wallet RPCs (redeem / place_order_with_wallet /
// refund trigger / admin adjust); clients get select-own-or-ops via RLS.
// ---------------------------------------------------------------------------
export const customerWallets = pgTable(
  'customer_wallets',
  {
    customerId: uuid('customer_id')
      .primaryKey()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    balanceEgp: money('balance_egp').notNull().default('0'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('customer_wallets_balance_check', sql`${t.balanceEgp} >= 0`),
    pgPolicy('Customers view own wallet', {
      for: 'select',
      to: 'authenticated',
      using: sql`${t.customerId} = auth.uid() or public.can_access_ops()`,
    }),
  ],
).enableRLS();

export const walletCodes = pgTable(
  'wallet_codes',
  {
    code: text('code').primaryKey(),
    amountEgp: money('amount_egp').notNull(),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      'wallet_codes_code_check',
      sql`${t.code} = lower(btrim(${t.code})) and char_length(${t.code}) = 6`,
    ),
    check('wallet_codes_amount_check', sql`${t.amountEgp} > 0`),
    pgPolicy('Ops view wallet codes', {
      for: 'select',
      to: 'authenticated',
      using: sql`public.can_access_ops()`,
    }),
  ],
).enableRLS();

export const walletTransactions = pgTable(
  'wallet_transactions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    customerId: uuid('customer_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    // Signed: credits positive, order debits negative.
    amountEgp: money('amount_egp').notNull(),
    type: text('type').notNull(), // code_redeem | order_debit | order_refund | admin_adjust
    balanceAfter: money('balance_after').notNull(),
    code: text('code').references(() => walletCodes.code),
    orderId: uuid('order_id').references(() => orders.id),
    reason: text('reason'),
    createdBy: uuid('created_by').references(() => authUsers.id, {
      onDelete: 'set null',
    }),
    createdAt: createdAt(),
  },
  (t) => [
    check('wallet_transactions_amount_check', sql`${t.amountEgp} <> 0`),
    check(
      'wallet_transactions_type_check',
      sql`${t.type} in ('code_redeem', 'order_debit', 'order_refund', 'admin_adjust')`,
    ),
    check('wallet_transactions_balance_after_check', sql`${t.balanceAfter} >= 0`),
    // One redeem per (customer, code); one debit/refund per order.
    uniqueIndex('wallet_tx_redeem_once')
      .on(t.customerId, t.code)
      .where(sql`${t.type} = 'code_redeem'`),
    uniqueIndex('wallet_tx_order_debit_once')
      .on(t.orderId)
      .where(sql`${t.type} = 'order_debit'`),
    uniqueIndex('wallet_tx_order_refund_once')
      .on(t.orderId)
      .where(sql`${t.type} = 'order_refund'`),
    index('idx_wallet_tx_customer_created').on(t.customerId, t.createdAt),
    pgPolicy('Customers view own wallet transactions', {
      for: 'select',
      to: 'authenticated',
      using: sql`${t.customerId} = auth.uid() or public.can_access_ops()`,
    }),
  ],
).enableRLS();

// ---------------------------------------------------------------------------
// Inventory ledger — append-only (trigger + revoke in the SQL migration).
// No updatedAt column, by design.
// ---------------------------------------------------------------------------
export const inventoryMovements = pgTable(
  'inventory_movements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    variantId: text('variant_id')
      .notNull()
      .references(() => productVariants.id),
    productId: text('product_id')
      .notNull()
      .references(() => products.id),
    orderId: uuid('order_id').references(() => orders.id),
    orderItemId: uuid('order_item_id').references(() => orderItems.id),
    movementType: movementType('movement_type').notNull(),
    bucket: movementBucket('bucket').notNull(),
    quantityDelta: integer('quantity_delta').notNull(),
    onHandBefore: integer('on_hand_before').notNull(),
    onHandAfter: integer('on_hand_after').notNull(),
    reservedBefore: integer('reserved_before').notNull(),
    reservedAfter: integer('reserved_after').notNull(),
    reasonCode: reasonCode('reason_code').notNull(),
    note: text('note'),
    actorId: uuid('actor_id').references(() => profiles.id),
    actorRole: text('actor_role'),
    idempotencyKey: text('idempotency_key'),
    createdAt: createdAt(),
  },
  (t) => [
    check('inventory_movements_delta_check', sql`${t.quantityDelta} <> 0`),
    check('inventory_movements_on_hand_before_check', sql`${t.onHandBefore} >= 0`),
    check('inventory_movements_on_hand_after_check', sql`${t.onHandAfter} >= 0`),
    check('inventory_movements_reserved_before_check', sql`${t.reservedBefore} >= 0`),
    check('inventory_movements_reserved_after_check', sql`${t.reservedAfter} >= 0`),
    check(
      'inventory_movements_actor_role_check',
      sql`${t.actorRole} is null or ${t.actorRole} in ('system', 'staff', 'manager', 'admin')`,
    ),
    check(
      'inventory_movements_adjustment_note_check',
      sql`${t.movementType} <> 'ADJUSTMENT' or (${t.note} is not null and btrim(${t.note}) <> '')`,
    ),
    // Double-restock guard per order ITEM (PoC guarded per order, which
    // broke multi-item orders — fixed in v1)
    uniqueIndex('uq_movement_per_order_item')
      .on(t.orderItemId, t.movementType, t.bucket)
      .where(sql`${t.orderItemId} is not null`),
    uniqueIndex('uq_movement_manual_idempotency')
      .on(t.idempotencyKey, t.movementType, t.bucket)
      .where(sql`${t.orderItemId} is null and ${t.idempotencyKey} is not null`),
    index('idx_movements_variant').on(t.variantId),
    index('idx_movements_order').on(t.orderId),
    index('idx_movements_created').on(t.createdAt),
    pgPolicy('Ops can view inventory movements', {
      for: 'select',
      to: 'authenticated',
      using: sql`public.can_access_ops()`,
    }),
  ],
).enableRLS();

// ---------------------------------------------------------------------------
// Audit log — append-only (trigger + revoke in the SQL migration).
// Written by the server in the same transaction as the audited change.
// ---------------------------------------------------------------------------
export const auditLog = pgTable(
  'audit_log',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    actorId: uuid('actor_id').references(() => profiles.id),
    actorRole: text('actor_role'),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    before: jsonb('before'),
    after: jsonb('after'),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      'audit_log_actor_role_check',
      sql`${t.actorRole} is null or ${t.actorRole} in ('system', 'staff', 'manager', 'admin', 'customer')`,
    ),
    index('idx_audit_entity').on(t.entityType, t.entityId),
    index('idx_audit_created').on(t.createdAt),
    index('idx_audit_actor').on(t.actorId),
    pgPolicy('Admins with AAL2 can view audit log', {
      for: 'select',
      to: 'authenticated',
      using: sql`public.is_admin() and public.is_aal2()`,
    }),
  ],
).enableRLS();

// ---------------------------------------------------------------------------
// Guest lookup attempts — RLS on, NO policies, NO client grants. Only the
// SECURITY DEFINER get_order_by_reference() RPC touches it.
// ---------------------------------------------------------------------------
export const guestLookupAttempts = pgTable('guest_lookup_attempts', {
  referenceId: text('reference_id').primaryKey(),
  failedCount: integer('failed_count').notNull().default(0),
  windowStart: timestamp('window_start', { withTimezone: true })
    .notNull()
    .defaultNow(),
}).enableRLS();

// ---------------------------------------------------------------------------
// Views (definitions live in the SQL migration; declared here for typed
// reads). product_stock_view is security_invoker + ops-only in SQL;
// public_product_variants exposes price + in_stock boolean, no quantities.
// ---------------------------------------------------------------------------
export const productStockView = pgView('product_stock_view', {
  productId: text('product_id'),
  onHand: integer('on_hand'),
  reserved: integer('reserved'),
  available: integer('available'),
  inStock: boolean('in_stock'),
}).existing();

export const publicProductVariants = pgView('public_product_variants', {
  variantId: text('variant_id'),
  productId: text('product_id'),
  labelAr: text('label_ar'),
  labelEn: text('label_en'),
  priceEgp: money('price_egp'),
  inStock: boolean('in_stock'),
  sku: text('sku'),
  sortOrder: integer('sort_order'),
  colorHex: text('color_hex'),
}).existing();
