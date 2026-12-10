/**
 * One Zero Three — catalog read path behind the `catalog_source` flag
 * (Phase 4, Step 4).
 *
 * Two sources, one output shape (the shape storefront components
 * consume today, mirroring src/types/commerce.ts Product/Category/
 * CategoryBrand, plus an explicit `purchasable` boolean):
 *
 *   CATALOG_SOURCE=files  (default, safe) — current TypeScript catalog
 *                           data, injected by the caller:
 *                             createCatalogReader({ fileCatalog: {
 *                               products: PRODUCTS,
 *                               categories: BROWSE_CATEGORIES,
 *                               brands: BRANDS } })
 *   CATALOG_SOURCE=db     — Drizzle queries against schema v1, run in a
 *                           transaction as role `anon` so RLS governs:
 *                           active products/categories/brands, confirmed
 *                           images only, variant price/availability ONLY
 *                           via public_product_variants (in_stock
 *                           boolean, never stock quantities).
 *
 * Out-of-stock policy (approved): the product stays listed with
 * inStock=false and purchasable=false; it is never hidden and never
 * purchasable. Flipping the flag back to `files` is the rollback path.
 *
 * Migration 0002 (Step 4b) closed the Step 4 schema gaps: compatibility,
 * featured, specs display order (specs_order), added_at, browse-category
 * metadata (coming-soon categories are VISIBLE with comingSoon=true),
 * brand registry metadata + brand_categories relation (registry order,
 * never derived from products), variant sort_order/color_hex/sku.
 * Dev images stay path-only; production R2 confirm flow is Phase 6.
 *
 * TEST/DEVELOPMENT ONLY at this phase — no production data.
 */
import { asc, eq, inArray, sql } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
import {
  brandCategories,
  brands,
  categories,
  productImages,
  products,
  publicProductVariants,
} from './schema';

export type Db = PostgresJsDatabase<typeof schema>;
type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

export type CatalogSource = 'files' | 'db';

/** Safe default: anything other than exactly "db" reads from files. */
export function resolveCatalogSource(
  env: Record<string, string | undefined> = process.env,
): CatalogSource {
  return env.CATALOG_SOURCE === 'db' ? 'db' : 'files';
}

export interface LocalizedString {
  ar: string;
  en: string;
}

export interface CatalogVariant {
  id: string;
  label: LocalizedString;
  sku?: string;
  sortOrder: number;
  colorHex?: string;
  inStock: boolean;
  /** Approved out-of-stock policy: listed but not purchasable. */
  purchasable: boolean;
  price: number;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: LocalizedString;
  shortDescription: LocalizedString;
  longDescription: LocalizedString;
  categorySlug: string;
  brandId?: string;
  image: string;
  gallery: string[];
  compatibility: string[];
  variants: CatalogVariant[];
  price: number;
  inStock: boolean;
  purchasable: boolean;
  sku?: string;
  youtubeVideoUrl?: string;
  reviewCoverImage?: string;
  featured: boolean;
  isNew: boolean;
  addedAt: string;
  specs: Record<string, LocalizedString>;
}

export interface CatalogCategory {
  slug: string;
  name: LocalizedString;
  description: LocalizedString;
  image: string;
  sortOrder: number;
  /** Brand slugs for this category (registry relation, brand sort order). */
  brands?: string[];
  // Browse metadata (migration 0002; legacy-only categories omit these).
  id?: string;
  navigationName?: LocalizedString;
  bannerImage?: string;
  icon?: string;
  productCategorySlug?: string;
  comingSoon?: boolean;
}

export interface CatalogBrand {
  id: string;
  slug: string;
  categorySlugs: string[];
  name: LocalizedString;
  logoPath?: string;
  isActive: boolean;
  sortOrder: number;
  // Registry metadata (migration 0002).
  tagline?: LocalizedString;
  description?: LocalizedString;
  logoAlt?: LocalizedString;
  bannerImage?: string;
  accentColor?: string;
  monogram?: string;
  theme?: 'dark' | 'light';
  comingSoon?: boolean;
}

/** Current TypeScript catalog data, injected by the caller (wiring). */
export interface FileVariant {
  id: string;
  label?: LocalizedString;
  sku?: string;
  sortOrder?: number;
  colorHex?: string;
  inStock?: boolean;
  price?: number;
}
export interface FileProduct {
  id: string;
  slug: string;
  name: LocalizedString;
  shortDescription: LocalizedString;
  longDescription: LocalizedString;
  categorySlug: string;
  brandId?: string;
  image: string;
  gallery?: string[];
  compatibility?: string[];
  variants?: FileVariant[];
  price: number;
  inStock?: boolean;
  sku?: string;
  youtubeVideoUrl?: string;
  reviewCoverImage?: string;
  featured?: boolean;
  isNew?: boolean;
  addedAt: string;
  specs?: Record<string, LocalizedString>;
}
export interface FileCategory {
  id?: string;
  slug: string;
  name: LocalizedString;
  description?: LocalizedString;
  image?: string;
  bannerImage?: string;
  sortOrder?: number;
  brands?: Array<{ slug: string } | string>;
  navigationName?: LocalizedString;
  icon?: string;
  productCategorySlug?: string;
  comingSoon?: boolean;
}
export interface FileBrand {
  id?: string;
  slug: string;
  categorySlugs?: string[];
  name: LocalizedString;
  logoPath?: string;
  isActive?: boolean;
  sortOrder?: number;
  tagline?: LocalizedString;
  description?: LocalizedString;
  logoAlt?: LocalizedString;
  bannerImage?: string;
  accentColor?: string;
  monogram?: string;
  theme?: 'dark' | 'light';
  comingSoon?: boolean;
}
export interface FileCatalog {
  products: FileProduct[];
  categories?: FileCategory[];
  brands?: FileBrand[];
}

export interface CatalogReader {
  readonly source: CatalogSource;
  getProducts(params?: {
    categorySlug?: string;
    brandId?: string;
    limit?: number;
  }): Promise<CatalogProduct[]>;
  getProductBySlug(slug: string): Promise<CatalogProduct | null>;
  getCategories(): Promise<CatalogCategory[]>;
  getBrands(): Promise<CatalogBrand[]>;
}

export interface CatalogReaderOptions {
  source?: CatalogSource;
  env?: Record<string, string | undefined>;
  db?: Db;
  fileCatalog?: FileCatalog;
}

export function createCatalogReader(options: CatalogReaderOptions = {}): CatalogReader {
  const source = options.source ?? resolveCatalogSource(options.env);
  if (source === 'db') {
    if (!options.db) {
      throw new Error('catalog_source=db requires a Drizzle db handle');
    }
    return createDbReader(options.db);
  }
  if (!options.fileCatalog) {
    throw new Error(
      'catalog_source=files requires fileCatalog injection ' +
        '({ products: PRODUCTS, categories: BROWSE_CATEGORIES, brands: BRANDS })',
    );
  }
  return createFilesReader(options.fileCatalog);
}

// ---------------------------------------------------------------------------
// files source — normalize current TS data to the exact output shape
// ---------------------------------------------------------------------------

function normalizeFileProduct(p: FileProduct): CatalogProduct {
  const variants: CatalogVariant[] = (p.variants ?? []).map((v, i) => ({
    id: v.id,
    label: { ar: v.label?.ar ?? 'قياسي', en: v.label?.en ?? 'Standard' },
    ...(v.sku ? { sku: v.sku } : {}),
    sortOrder: v.sortOrder ?? i + 1,
    ...(v.colorHex ? { colorHex: v.colorHex } : {}),
    inStock: !!v.inStock,
    purchasable: !!v.inStock,
    price: v.price ?? p.price,
  }));
  const inStock = !!p.inStock && variants.some((v) => v.inStock);
  const out: CatalogProduct = {
    id: p.id,
    slug: p.slug,
    name: { ar: p.name.ar, en: p.name.en },
    shortDescription: { ar: p.shortDescription.ar, en: p.shortDescription.en },
    longDescription: { ar: p.longDescription.ar, en: p.longDescription.en },
    categorySlug: p.categorySlug,
    ...(p.brandId ? { brandId: p.brandId } : {}),
    image: p.image,
    gallery: [...(p.gallery ?? [p.image])],
    compatibility: [...(p.compatibility ?? [])],
    variants,
    price: p.price,
    inStock,
    purchasable: inStock,
    ...(p.sku ? { sku: p.sku } : {}),
    ...(p.youtubeVideoUrl ? { youtubeVideoUrl: p.youtubeVideoUrl } : {}),
    ...(p.reviewCoverImage ? { reviewCoverImage: p.reviewCoverImage } : {}),
    featured: !!p.featured,
    isNew: !!p.isNew,
    addedAt: new Date(p.addedAt).toISOString(),
    specs: structuredClone(p.specs ?? {}),
  };
  return out;
}

function createFilesReader(fileCatalog: FileCatalog): CatalogReader {
  const allProducts = () => fileCatalog.products.map(normalizeFileProduct);
  return {
    source: 'files',
    async getProducts(params = {}) {
      let rows = allProducts();
      if (params.categorySlug) rows = rows.filter((p) => p.categorySlug === params.categorySlug);
      if (params.brandId) rows = rows.filter((p) => p.brandId === params.brandId);
      if (params.limit !== undefined) rows = rows.slice(0, params.limit);
      return rows;
    },
    async getProductBySlug(slug) {
      return allProducts().find((p) => p.slug === slug) ?? null;
    },
    async getCategories() {
      return (fileCatalog.categories ?? []).map((c) => ({
        slug: c.slug,
        name: { ar: c.name.ar, en: c.name.en },
        description: { ar: c.description?.ar ?? '', en: c.description?.en ?? '' },
        image: c.image ?? c.bannerImage ?? '',
        sortOrder: c.sortOrder ?? 0,
        brands: (c.brands ?? []).map((b) => (typeof b === 'string' ? b : b.slug)),
        ...(c.id ? { id: c.id } : {}),
        ...(c.navigationName ? { navigationName: c.navigationName } : {}),
        ...(c.bannerImage ? { bannerImage: c.bannerImage } : {}),
        ...(c.icon ? { icon: c.icon } : {}),
        ...(c.productCategorySlug ? { productCategorySlug: c.productCategorySlug } : {}),
        ...(c.comingSoon !== undefined ? { comingSoon: !!c.comingSoon } : {}),
      }));
    },
    async getBrands() {
      return (fileCatalog.brands ?? [])
        .filter((b) => b.isActive !== false)
        .map((b) => ({
          id: b.id ?? b.slug,
          slug: b.slug,
          categorySlugs: [...(b.categorySlugs ?? [])],
          name: { ar: b.name.ar, en: b.name.en },
          ...(b.logoPath ? { logoPath: b.logoPath } : {}),
          isActive: b.isActive !== false,
          sortOrder: b.sortOrder ?? 0,
          ...(b.tagline ? { tagline: b.tagline } : {}),
          ...(b.description ? { description: b.description } : {}),
          ...(b.logoAlt ? { logoAlt: b.logoAlt } : {}),
          ...(b.bannerImage ? { bannerImage: b.bannerImage } : {}),
          ...(b.accentColor ? { accentColor: b.accentColor } : {}),
          ...(b.monogram ? { monogram: b.monogram } : {}),
          ...(b.theme ? { theme: b.theme } : {}),
          ...(b.comingSoon !== undefined ? { comingSoon: !!b.comingSoon } : {}),
        }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    },
  };
}

// ---------------------------------------------------------------------------
// db source — anon-role transaction; RLS + public views govern visibility
// ---------------------------------------------------------------------------

/** numeric(10,2) string -> EGP number via integer piasters (no float math). */
function moneyToNumber(value: string): number {
  const m = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!m) throw new Error(`Invalid money value from DB: ${value}`);
  const piasters = Number(m[2]) * 100 + Number((m[3] ?? '0').padEnd(2, '0'));
  return (m[1] === '-' ? -piasters : piasters) / 100;
}

async function asAnon<T>(db: Db, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    // Public catalog reads run as anon so RLS policies + grants are the
    // governing check, exactly like a storefront visitor (PoC P1 rule:
    // without SET LOCAL ROLE the postgres connection bypasses RLS).
    await tx.execute(sql`set local role anon`);
    return fn(tx);
  });
}

/** Rebuild specs object in specs_order sequence (jsonb loses key order).
 *  Unlisted keys are appended, never dropped. */
function orderedSpecs(
  specs: Record<string, LocalizedString>,
  order: string[],
): Record<string, LocalizedString> {
  const out: Record<string, LocalizedString> = {};
  for (const key of order) {
    if (key in specs) out[key] = specs[key];
  }
  for (const key of Object.keys(specs)) {
    if (!(key in out)) out[key] = specs[key];
  }
  return out;
}

async function fetchDbProducts(
  tx: Tx,
  params: { categorySlug?: string; brandId?: string; slug?: string; limit?: number },
): Promise<CatalogProduct[]> {
  const conditions = [eq(products.isActive, true)];
  if (params.categorySlug) conditions.push(eq(products.categorySlug, params.categorySlug));
  if (params.brandId) conditions.push(eq(products.brandSlug, params.brandId));
  if (params.slug) conditions.push(eq(products.slug, params.slug));

  let query = tx
    .select()
    .from(products)
    .where(sql`${sql.join(conditions, sql` and `)}`)
    .orderBy(asc(products.sortOrder), asc(products.slug))
    .$dynamic();
  if (params.limit !== undefined) query = query.limit(params.limit);
  const productRows = await query;
  if (productRows.length === 0) return [];

  const productIds = productRows.map((p) => p.id);
  // Variant price/availability ONLY via the public view: in_stock
  // boolean, no stock quantities ever leave the database here.
  const variantRows = await tx
    .select()
    .from(publicProductVariants)
    .where(inArray(publicProductVariants.productId, productIds))
    .orderBy(asc(publicProductVariants.sortOrder), asc(publicProductVariants.variantId));
  const imageRows = await tx
    .select()
    .from(productImages)
    .where(inArray(productImages.productId, productIds))
    .orderBy(asc(productImages.sortOrder), asc(productImages.createdAt));

  return productRows.map((p) => {
    const variants: CatalogVariant[] = variantRows
      .filter((v) => v.productId === p.id)
      .map((v) => ({
        id: v.variantId!,
        label: { ar: v.labelAr ?? 'قياسي', en: v.labelEn ?? 'Standard' },
        ...(v.sku ? { sku: v.sku } : {}),
        sortOrder: v.sortOrder ?? 0,
        ...(v.colorHex ? { colorHex: v.colorHex } : {}),
        inStock: !!v.inStock,
        purchasable: !!v.inStock,
        price: moneyToNumber(v.priceEgp!),
      }));
    const images = imageRows.filter((i) => i.productId === p.id);
    const gallery = images.map((i) => i.url);
    const primary = images.find((i) => i.isPrimary)?.url ?? gallery[0] ?? '';
    const inStock = variants.some((v) => v.inStock);
    const out: CatalogProduct = {
      id: p.id,
      slug: p.slug,
      name: { ar: p.nameAr, en: p.nameEn },
      shortDescription: {
        ar: p.shortDescriptionAr ?? '',
        en: p.shortDescriptionEn ?? '',
      },
      longDescription: {
        ar: p.longDescriptionAr ?? '',
        en: p.longDescriptionEn ?? '',
      },
      categorySlug: p.categorySlug ?? '',
      ...(p.brandSlug ? { brandId: p.brandSlug } : {}),
      image: primary,
      gallery,
      compatibility: [...(p.compatibility ?? [])],
      variants,
      price: moneyToNumber(p.price),
      inStock,
      purchasable: inStock,
      ...(p.sku ? { sku: p.sku } : {}),
      ...(p.youtubeVideoUrl ? { youtubeVideoUrl: p.youtubeVideoUrl } : {}),
      ...(p.reviewCoverImageUrl ? { reviewCoverImage: p.reviewCoverImageUrl } : {}),
      featured: p.featured,
      isNew: p.isNew,
      addedAt: p.addedAt.toISOString(),
      specs: orderedSpecs(
        (p.specs ?? {}) as Record<string, LocalizedString>,
        p.specsOrder ?? [],
      ),
    };
    return out;
  });
}

function createDbReader(db: Db): CatalogReader {
  return {
    source: 'db',
    async getProducts(params = {}) {
      return asAnon(db, (tx) => fetchDbProducts(tx, params));
    },
    async getProductBySlug(slug) {
      const rows = await asAnon(db, (tx) => fetchDbProducts(tx, { slug }));
      return rows[0] ?? null;
    },
    async getCategories() {
      return asAnon(db, async (tx) => {
        // is_active is the visibility switch; coming-soon categories are
        // active + coming_soon, so they SHOW as coming soon (0002).
        const rows = await tx
          .select()
          .from(categories)
          .where(eq(categories.isActive, true))
          .orderBy(asc(categories.sortOrder), asc(categories.slug));
        const links = await tx
          .select({
            categorySlug: brandCategories.categorySlug,
            brandSlug: brandCategories.brandSlug,
            brandSort: brands.sortOrder,
          })
          .from(brandCategories)
          .innerJoin(brands, eq(brands.slug, brandCategories.brandSlug))
          .orderBy(asc(brands.sortOrder), asc(brandCategories.brandSlug));
        return rows.map((c) => ({
          slug: c.slug,
          name: { ar: c.nameAr, en: c.nameEn },
          description: { ar: c.descriptionAr ?? '', en: c.descriptionEn ?? '' },
          image: c.imageUrl ?? '',
          sortOrder: c.sortOrder,
          brands: links
            .filter((l) => l.categorySlug === c.slug)
            .map((l) => l.brandSlug),
          ...(c.browseId ? { id: c.browseId } : {}),
          ...(c.navigationNameAr || c.navigationNameEn
            ? {
                navigationName: {
                  ar: c.navigationNameAr ?? '',
                  en: c.navigationNameEn ?? '',
                },
              }
            : {}),
          ...(c.bannerImageUrl ? { bannerImage: c.bannerImageUrl } : {}),
          ...(c.icon ? { icon: c.icon } : {}),
          ...(c.productCategorySlug
            ? { productCategorySlug: c.productCategorySlug }
            : {}),
          comingSoon: c.comingSoon,
        }));
      });
    },
    async getBrands() {
      return asAnon(db, async (tx) => {
        const brandRows = await tx
          .select()
          .from(brands)
          .where(eq(brands.isActive, true))
          .orderBy(asc(brands.sortOrder), asc(brands.slug));
        // Registry relation (migration 0002), in registry order — never
        // derived from products (PLOKAMA: registry creator-gear +
        // pro-lighting wins over product-derived creator-gear + tripod).
        const links = await tx
          .select()
          .from(brandCategories)
          .orderBy(asc(brandCategories.sortOrder), asc(brandCategories.categorySlug));
        const localized = (ar: string | null, en: string | null) =>
          ar || en ? { ar: ar ?? '', en: en ?? '' } : undefined;
        return brandRows.map((b) => {
          const tagline = localized(b.taglineAr, b.taglineEn);
          const description = localized(b.descriptionAr, b.descriptionEn);
          const logoAlt = localized(b.logoAltAr, b.logoAltEn);
          return {
            id: b.slug,
            slug: b.slug,
            categorySlugs: links
              .filter((l) => l.brandSlug === b.slug)
              .map((l) => l.categorySlug),
            name: { ar: b.nameAr, en: b.nameEn },
            ...(b.logoUrl ? { logoPath: b.logoUrl } : {}),
            isActive: b.isActive,
            sortOrder: b.sortOrder,
            ...(tagline ? { tagline } : {}),
            ...(description ? { description } : {}),
            ...(logoAlt ? { logoAlt } : {}),
            ...(b.bannerImageUrl ? { bannerImage: b.bannerImageUrl } : {}),
            ...(b.accentColor ? { accentColor: b.accentColor } : {}),
            ...(b.monogram ? { monogram: b.monogram } : {}),
            ...(b.theme ? { theme: b.theme as 'dark' | 'light' } : {}),
            comingSoon: b.comingSoon,
          };
        });
      });
    },
  };
}
