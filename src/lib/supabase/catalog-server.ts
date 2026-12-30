import { createClient } from "@supabase/supabase-js";
import {
  IS_SUPABASE_CONFIGURED,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
} from "./env";
import type { CompatibilityTag, Product } from "@/types/commerce";

/**
 * Storefront catalog reads from Supabase (DEV/preview phase).
 *
 * Enabled only with CATALOG_SOURCE=supabase (server env, preview branch
 * only for now); default keeps the static file catalog byte-for-byte.
 * Reads run server-side with the publishable key as anon: RLS returns
 * active products only, variant price/availability come from
 * public_product_variants (in_stock boolean, never stock quantities;
 * verified 2026-12-22 that inactive products/variants are hidden and
 * anon writes are denied). No DATABASE_URL or secret key needed.
 * Pages using this must render dynamically so dashboard edits show
 * immediately without a redeploy.
 */
export const IS_SUPABASE_CATALOG =
  process.env.CATALOG_SOURCE === "supabase" && IS_SUPABASE_CONFIGURED;

function anonClient() {
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

interface ProductRow {
  id: string;
  slug: string;
  category_slug: string | null;
  brand_slug: string | null;
  name_ar: string;
  name_en: string;
  short_description_ar: string | null;
  short_description_en: string | null;
  long_description_ar: string | null;
  long_description_en: string | null;
  price: number;
  sku: string | null;
  specs: Record<string, { ar: string; en: string }> | null;
  youtube_video_url: string | null;
  review_cover_image_url: string | null;
  is_new: boolean;
  featured: boolean;
  compatibility: string[] | null;
  added_at: string;
}

const PRODUCT_COLUMNS =
  "id,slug,category_slug,brand_slug,name_ar,name_en,short_description_ar,short_description_en,long_description_ar,long_description_en,price,sku,specs,youtube_video_url,review_cover_image_url,is_new,featured,compatibility,added_at";

async function hydrate(rows: ProductRow[]): Promise<Product[]> {
  if (rows.length === 0) return [];
  const supabase = anonClient();
  const ids = rows.map((r) => r.id);
  const [{ data: variants }, { data: images }] = await Promise.all([
    supabase
      .from("public_product_variants")
      .select("variant_id,product_id,label_ar,label_en,price_egp,in_stock,color_hex,sort_order")
      .in("product_id", ids)
      .order("sort_order"),
    supabase
      .from("product_images")
      .select("product_id,url,is_primary,sort_order")
      .in("product_id", ids)
      .order("sort_order"),
  ]);
  return rows.map((r) => {
    const imgs = (images ?? []).filter((i) => i.product_id === r.id);
    const gallery = imgs.map((i) => i.url as string);
    const primary =
      (imgs.find((i) => i.is_primary)?.url as string | undefined) ??
      gallery[0] ??
      "";
    const vars = (variants ?? [])
      .filter((v) => v.product_id === r.id)
      .map((v) => ({
        id: v.variant_id as string,
        label: {
          ar: (v.label_ar as string) ?? "قياسي",
          en: (v.label_en as string) ?? "Standard",
        },
        ...(v.color_hex ? { colorHex: v.color_hex as string } : {}),
        inStock: Boolean(v.in_stock),
        price: Number(v.price_egp),
      }));
    return {
      id: r.id,
      slug: r.slug,
      name: { ar: r.name_ar, en: r.name_en },
      shortDescription: {
        ar: r.short_description_ar ?? "",
        en: r.short_description_en ?? "",
      },
      longDescription: {
        ar: r.long_description_ar ?? "",
        en: r.long_description_en ?? "",
      },
      categorySlug: r.category_slug ?? "",
      ...(r.brand_slug ? { brandId: r.brand_slug } : {}),
      image: primary,
      gallery: gallery.length ? gallery : primary ? [primary] : [],
      compatibility: (r.compatibility ?? []) as CompatibilityTag[],
      variants: vars,
      price: Number(r.price),
      inStock: vars.some((v) => v.inStock),
      ...(r.sku ? { sku: r.sku } : {}),
      ...(r.youtube_video_url ? { youtubeVideoUrl: r.youtube_video_url } : {}),
      ...(r.review_cover_image_url
        ? { reviewCoverImage: r.review_cover_image_url }
        : {}),
      featured: r.featured,
      isNew: r.is_new,
      addedAt: r.added_at,
      specs: r.specs ?? {},
    } satisfies Product;
  });
}

export async function getSupabaseProductBySlug(
  slug: string,
): Promise<Product | null> {
  const { data, error } = await anonClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error || !data) return null;
  const [product] = await hydrate([data as ProductRow]);
  return product ?? null;
}

export async function listSupabaseProductsByCategory(
  categorySlug: string,
  limit = 500,
): Promise<Product[]> {
  const { data, error } = await anonClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("category_slug", categorySlug)
    .eq("is_active", true)
    .order("sort_order")
    .limit(limit);
  if (error || !data) return [];
  return hydrate(data as ProductRow[]);
}

export async function listSupabaseRelatedProducts(
  product: Product,
  limit = 3,
): Promise<Product[]> {
  const all = await listSupabaseProductsByCategory(product.categorySlug, 50);
  return all.filter((p) => p.id !== product.id).slice(0, limit);
}

/** Home/offer rails: active products flagged featured or best seller. */
export async function listSupabaseFeaturedProducts(
  limit = 12,
): Promise<Product[]> {
  const { data, error } = await anonClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_active", true)
    .or("featured.eq.true,is_best_seller.eq.true")
    .order("sort_order")
    .limit(limit);
  if (error || !data) return [];
  return hydrate(data as ProductRow[]);
}

/** Storefront search over Arabic/English names and SKU (active only). */
export async function searchSupabaseProducts(
  q: string,
  limit = 24,
): Promise<Product[]> {
  // Strip PostgREST or() delimiters and ilike wildcards from user input.
  const term = q.replace(/[,()*%_\\]/g, " ").trim();
  if (!term) return [];
  const pattern = `%${term}%`;
  const { data, error } = await anonClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_active", true)
    .or(
      `name_ar.ilike.${pattern},name_en.ilike.${pattern},sku.ilike.${pattern}`,
    )
    .order("sort_order")
    .limit(limit);
  if (error || !data) return [];
  return hydrate(data as ProductRow[]);
}

export interface ProductSitemapEntry {
  slug: string;
  lastModified: string;
}

/** Active products with their real update time for the sitemap. */
export async function listSupabaseProductSitemapEntries(): Promise<ProductSitemapEntry[]> {
  const entries: ProductSitemapEntry[] = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await anonClient()
      .from("products")
      .select("slug,updated_at,added_at")
      .eq("is_active", true)
      .order("sort_order")
      .range(from, from + pageSize - 1);
    if (error || !data) return entries;
    entries.push(
      ...data.map((r) => ({
        slug: r.slug as string,
        lastModified: (r.updated_at as string | null) ?? (r.added_at as string),
      })),
    );
    if (data.length < pageSize) return entries;
  }
}

/** Products by slug, returned in the order the slugs were given
 *  (curated home rails, migration 0019). Missing/inactive slugs drop out. */
export async function listSupabaseProductsBySlugs(
  slugs: string[],
): Promise<Product[]> {
  if (slugs.length === 0) return [];
  const { data, error } = await anonClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .in("slug", slugs)
    .eq("is_active", true);
  if (error || !data) return [];
  const bySlug = new Map((data as ProductRow[]).map((r) => [r.slug, r]));
  const rows = slugs.flatMap((slug) => {
    const row = bySlug.get(slug);
    return row ? [row] : [];
  });
  return hydrate(rows);
}

/** Automatic "new arrivals" rail: newest active products first. */
export async function listSupabaseNewArrivals(
  limit = 8,
): Promise<Product[]> {
  const { data, error } = await anonClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_active", true)
    .order("added_at", { ascending: false })
    .order("sort_order")
    .limit(limit);
  if (error || !data) return [];
  return hydrate(data as ProductRow[]);
}

/** Automatic "best sellers" rail: products flagged is_best_seller. */
export async function listSupabaseBestSellers(
  limit = 8,
): Promise<Product[]> {
  const { data, error } = await anonClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_active", true)
    .eq("is_best_seller", true)
    .order("sort_order")
    .limit(limit);
  if (error || !data) return [];
  return hydrate(data as ProductRow[]);
}
