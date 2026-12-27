import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { routing } from "@/lib/i18n/routing";
import { localeHref } from "@/lib/i18n/locale-href";
import {
  IS_SUPABASE_CATALOG,
  listSupabaseProductSlugs,
} from "@/lib/supabase/catalog-server";
import { BROWSE_CATEGORIES, CATEGORIES } from "@/lib/commerce/data/categories";
import { PRODUCTS } from "@/lib/commerce/data/products";

// Sitemap for the One Zero Three store (wan-zero-three).
// Prepared 2026-12-06: the live site had no sitemap or robots.txt at all.
// Uses NEXT_PUBLIC_SITE_URL when set on Vercel, otherwise the live
// Vercel URL. Private pages (dashboard, cart, checkout, account, order)
// are intentionally excluded.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://wan-zero-three.vercel.app";

const staticPaths = [
  "",
  "/categories",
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
  const dbSlugs = IS_SUPABASE_CATALOG ? await listSupabaseProductSlugs() : [];
  const productSlugs = dbSlugs.length
    ? dbSlugs
    : PRODUCTS.map((product) => product.slug);
  const now = new Date();
  const categorySlugs = Array.from(
    new Set([
      ...BROWSE_CATEGORIES.map((category) => category.slug),
      ...CATEGORIES.map((category) => category.slug),
    ]),
  );

  return routing.locales.flatMap((locale) => [
    ...staticPaths.map((path) => ({
      url: `${siteUrl}${localeHref(locale, path || "/")}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...categorySlugs.map((slug) => ({
      url: `${siteUrl}${localeHref(locale, `/category/${slug}`)}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...productSlugs.map((slug) => ({
      url: `${siteUrl}${localeHref(locale, `/product/${slug}`)}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ]);
}
