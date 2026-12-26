import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";
import { IS_SUPABASE_CATALOG } from "./catalog-server";

/**
 * Storefront content reads from Supabase (banners, policies, SEO,
 * public store settings) — the dashboard-managed counterpart of
 * catalog-server.ts.
 *
 * Same contract: gated on IS_SUPABASE_CATALOG (CATALOG_SOURCE=supabase),
 * read server-side with the publishable key as anon (RLS returns active
 * banners / published policies / allowlisted setting keys only, per
 * migration 0006), and every failure falls back to null / [] so callers
 * keep their static defaults byte-for-byte. Pages using this must render
 * dynamically so dashboard edits show immediately without a redeploy.
 */
function anonClient() {
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface DbBanner {
  id: string;
  placement: string;
  title: { ar: string | null; en: string | null };
  subtitle: { ar: string | null; en: string | null };
  imageUrl: string | null;
  mobileImageUrl: string | null;
  href: string | null;
  sortOrder: number;
  startsAt: string | null;
  endsAt: string | null;
}

export async function getDbBanners(
  placement = "hero",
): Promise<DbBanner[]> {
  if (!IS_SUPABASE_CATALOG) return [];
  try {
    const now = new Date().toISOString();
    const { data, error } = await anonClient()
      .from("banners")
      .select(
        "id,placement,title_ar,title_en,subtitle_ar,subtitle_en,image_url,mobile_image_url,href,sort_order,starts_at,ends_at",
      )
      .eq("placement", placement)
      .eq("is_active", true)
      .or(`starts_at.is.null,starts_at.lte.${now}`)
      .or(`ends_at.is.null,ends_at.gte.${now}`)
      .order("sort_order");
    if (error || !data) return [];
    return data.map((r) => ({
      id: r.id as string,
      placement: r.placement as string,
      title: {
        ar: (r.title_ar as string | null) ?? null,
        en: (r.title_en as string | null) ?? null,
      },
      subtitle: {
        ar: (r.subtitle_ar as string | null) ?? null,
        en: (r.subtitle_en as string | null) ?? null,
      },
      imageUrl: (r.image_url as string | null) ?? null,
      mobileImageUrl: (r.mobile_image_url as string | null) ?? null,
      href: (r.href as string | null) ?? null,
      sortOrder: Number(r.sort_order ?? 0),
      startsAt: (r.starts_at as string | null) ?? null,
      endsAt: (r.ends_at as string | null) ?? null,
    }));
  } catch {
    return [];
  }
}

export interface DbPolicy {
  key: string;
  title: { ar: string; en: string };
  body: { ar: string; en: string };
}

export async function getDbPolicy(key: string): Promise<DbPolicy | null> {
  if (!IS_SUPABASE_CATALOG) return null;
  try {
    const { data, error } = await anonClient()
      .from("store_policies")
      .select("key,title_ar,title_en,body_ar,body_en")
      .eq("key", key)
      .eq("is_published", true)
      .maybeSingle();
    if (error || !data) return null;
    return {
      key: data.key as string,
      title: { ar: data.title_ar as string, en: data.title_en as string },
      body: {
        ar: (data.body_ar as string | null) ?? "",
        en: (data.body_en as string | null) ?? "",
      },
    };
  } catch {
    return null;
  }
}

export interface DbSeo {
  title: { ar: string | null; en: string | null };
  description: { ar: string | null; en: string | null };
  keywords: string[];
  ogImageUrl: string | null;
}

export async function getDbSeo(): Promise<DbSeo | null> {
  if (!IS_SUPABASE_CATALOG) return null;
  try {
    const { data, error } = await anonClient()
      .from("seo_settings")
      .select(
        "title_ar,title_en,description_ar,description_en,keywords,og_image_url",
      )
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return null;
    return {
      title: {
        ar: (data.title_ar as string | null) ?? null,
        en: (data.title_en as string | null) ?? null,
      },
      description: {
        ar: (data.description_ar as string | null) ?? null,
        en: (data.description_en as string | null) ?? null,
      },
      keywords: (data.keywords as string[] | null) ?? [],
      ogImageUrl: (data.og_image_url as string | null) ?? null,
    };
  } catch {
    return null;
  }
}

/** Keys anon may read (allowlist in migration 0006 — keep in sync). */
export const PUBLIC_SETTING_KEYS = [
  "whatsapp_number",
  "youtube_url",
  "instagram_url",
  "facebook_url",
  "tiktok_url",
  "logo_url",
  "store_name",
  "primary_color",
  "accent_color",
  "reservation_ttl_hours",
] as const;

export type PublicSettingKey = (typeof PUBLIC_SETTING_KEYS)[number];

/** Raw text values as stored; numeric keys are parsed by the caller. */
export type DbSettings = Partial<Record<PublicSettingKey, string>>;

export async function getDbSettings(): Promise<DbSettings | null> {
  if (!IS_SUPABASE_CATALOG) return null;
  try {
    const { data, error } = await anonClient()
      .from("store_settings")
      .select("key,value")
      .in("key", [...PUBLIC_SETTING_KEYS]);
    if (error || !data) return null;
    const settings: DbSettings = {};
    for (const row of data) {
      settings[row.key as PublicSettingKey] = row.value as string;
    }
    return settings;
  } catch {
    return null;
  }
}

/** Sort 1 = المميزات, sort 2 = المواصفات (migration 0019). */
export interface ProductDescriptionBlock {
  sortOrder: number;
  body: { ar: string | null; en: string | null };
  imageUrl: string | null;
}

/**
 * Active description blocks for a product, in order. Returns [] when
 * the table does not exist yet (migration 0019 not applied), on any
 * error, or when the product has no blocks — the product page then
 * renders exactly as before.
 */
export async function getProductDescriptionBlocks(
  productSlug: string,
): Promise<ProductDescriptionBlock[]> {
  if (!IS_SUPABASE_CATALOG) return [];
  try {
    const { data, error } = await anonClient()
      .from("product_description_blocks")
      .select("sort_order,body_ar,body_en,image_url")
      .eq("product_slug", productSlug)
      .eq("is_active", true)
      .in("sort_order", [1, 2, 3])
      .order("sort_order")
      .limit(3);
    if (error || !data) return [];
    return data.map((r) => ({
      sortOrder: Number(r.sort_order),
      body: {
        ar: (r.body_ar as string | null) ?? null,
        en: (r.body_en as string | null) ?? null,
      },
      imageUrl: (r.image_url as string | null) ?? null,
    }));
  } catch {
    return [];
  }
}

export type HomeListKey = "new_arrivals" | "best_sellers";

/**
 * Dashboard-curated slugs for a home rail, in display order. Returns
 * null when the list has no active rows or the table does not exist
 * yet (migration 0019 not applied) — callers then use the automatic
 * selection, i.e. current behaviour.
 */
export async function getHomeProductListSlugs(
  listKey: HomeListKey,
): Promise<string[] | null> {
  if (!IS_SUPABASE_CATALOG) return null;
  try {
    const { data, error } = await anonClient()
      .from("home_product_lists")
      .select("product_slug")
      .eq("list_key", listKey)
      .eq("is_active", true)
      .order("sort_order");
    if (error || !data || data.length === 0) return null;
    return data.map((r) => r.product_slug as string);
  } catch {
    return null;
  }
}
