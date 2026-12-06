import type { MetadataRoute } from "next";
import { routing } from "@/lib/i18n/routing";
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
  "/offers",
  "/info/about",
  "/info/after-sales",
  "/info/contact",
  "/info/location",
  "/info/returns",
  "/info/shipping",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const categorySlugs = Array.from(
    new Set([
      ...BROWSE_CATEGORIES.map((category) => category.slug),
      ...CATEGORIES.map((category) => category.slug),
    ]),
  );

  return routing.locales.flatMap((locale) => [
    ...staticPaths.map((path) => ({
      url: `${siteUrl}/${locale}${path}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...categorySlugs.map((slug) => ({
      url: `${siteUrl}/${locale}/category/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...PRODUCTS.map((product) => ({
      url: `${siteUrl}/${locale}/product/${product.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ]);
}
