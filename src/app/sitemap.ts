import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { routing } from "@/lib/i18n/routing";
import { localeHref } from "@/lib/i18n/locale-href";
import {
  IS_SUPABASE_CATALOG,
  listSupabaseProductSitemapEntries,
} from "@/lib/supabase/catalog-server";
import { BROWSE_CATEGORIES, CATEGORIES } from "@/lib/commerce/data/categories";
import { PRODUCTS } from "@/lib/commerce/data/products";
import { USED_IPHONE_OFFER_PRODUCTS } from "@/features/offers/custom/used-iphones";

// Sitemap for the One Zero Three store (wan-zero-three).
// Product lastmod comes from each product's real updated_at in Supabase
// (addedAt for the static fallback catalog), never from request time.
// Static/category URLs omit lastmod rather than claiming a fake update.
// Private pages are intentionally excluded; populated offer pages are included.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://wan-zero-three.vercel.app";

const staticPaths = [
  "",
  "/categories",
  "/offers",
  "/offers/smart-watches",
  "/offers/earbuds",
  "/offers/creator-gear",
  "/offers/used-iphones",
  "/info/about",
  "/info/after-sales",
  "/info/contact",
  "/info/location",
  "/info/returns",
  "/info/shipping",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // DB catalog: regenerate per request so new/removed products appear
  // without a redeploy; static slugs otherwise (and on DB failure).
  if (IS_SUPABASE_CATALOG) await connection();
  const dbEntries = IS_SUPABASE_CATALOG
    ? await listSupabaseProductSitemapEntries()
    : [];
  const productEntries = dbEntries.length
    ? dbEntries
    : PRODUCTS.map((product) => ({
        slug: product.slug,
        lastModified: product.addedAt,
      }));
  const categorySlugs = Array.from(
    new Set([
      ...BROWSE_CATEGORIES.map((category) => category.slug),
      ...CATEGORIES.map((category) => category.slug),
    ]),
  );

  return routing.locales.flatMap((locale) => [
    ...staticPaths.map((path) => ({
      url: `${siteUrl}${localeHref(locale, path || "/")}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...categorySlugs.map((slug) => ({
      url: `${siteUrl}${localeHref(locale, `/category/${slug}`)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...productEntries.map((entry) => ({
      url: `${siteUrl}${localeHref(locale, `/product/${entry.slug}`)}`,
      lastModified: entry.lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    // Used-iPhone offer devices are real product pages outside the DB catalog.
    ...USED_IPHONE_OFFER_PRODUCTS.map((product) => ({
      url: `${siteUrl}${localeHref(locale, `/product/${product.slug}`)}`,
      lastModified: product.addedAt,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ]);
}
