import type { MetadataRoute } from "next";

// robots.txt for the One Zero Three store (wan-zero-three).
// Prepared 2026-12-06: the live site had no robots.txt at all.
// Private pages (dashboard, cart, checkout, account, order) are
// disallowed; everything public stays crawlable.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://wan-zero-three.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/en/admin",
          "/ar/dashboard",
          "/en/dashboard",
          "/ar/cart",
          "/en/cart",
          "/ar/checkout",
          "/en/checkout",
          "/ar/account",
          "/en/account",
          "/ar/order",
          "/en/order",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
