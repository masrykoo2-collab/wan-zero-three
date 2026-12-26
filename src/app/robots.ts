import type { MetadataRoute } from "next";

// Public pages are crawlable by search and AI search crawlers; private
// pages (admin, dashboard, cart, checkout, account, order) stay blocked.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://wan-zero-three.vercel.app";

const privatePaths = [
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
];

const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      ...aiCrawlers.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: privatePaths,
      })),
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
