import type { MetadataRoute } from "next";

// Public pages are crawlable by search and AI search crawlers; private
// pages (admin, dashboard, cart, checkout, account, order) stay blocked.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://wan-zero-three.vercel.app";

const privatePaths = [
  "/admin",
  "/en/admin",
  "/dashboard",
  "/en/dashboard",
  "/cart",
  "/en/cart",
  "/checkout",
  "/en/checkout",
  "/account",
  "/en/account",
  "/order",
  "/en/order",
];

const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Meta-WebIndexer",
  "meta-externalagent",
  "meta-externalfetcher",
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
