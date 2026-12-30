import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/lib/i18n/request.ts");

const isDev = process.env.NODE_ENV === "development";

// Browser Supabase calls (auth/MFA) need the project origin in
// connect-src; derived from env so no project ref is hardcoded here.
const supabaseOrigin = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
      : "";
  } catch {
    return "";
  }
})();

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://pub-a10a82443dc942c5abd18eba7e9441f9.r2.dev https://i.ytimg.com",
      `connect-src 'self'${supabaseOrigin ? ` ${supabaseOrigin}` : ""}`,
      "frame-src 'self' https://www.youtube-nocookie.com",
      "frame-ancestors 'none'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  // Allow LAN access in dev mode without blocking /_next/* dev assets
  ...(isDev ? { allowedDevOrigins: ["192.168.1.7"] } : {}),

  // ── Next.js 16 performance features ─────────────────────────────────────
  cacheComponents: true,
  // Proxy canonicalizes trailing slashes together with legacy /ar paths
  // so old URLs reach their target in one permanent hop.
  skipTrailingSlashRedirect: true,
  partialPrefetching: true,

  // ── Bundler (turbopack with Tailwind v4 CSS loader) ──────────────────────
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // ── Images ──────────────────────────────────────────────────────────────
  images: {
    // Serve R2 images directly: Vercel image-optimization quota is exhausted
    // (402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED) and originals must not be compressed.
    unoptimized: true,
    // YouTube review thumbnails are loaded only for products with a verified video ID.
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
      { protocol: "https", hostname: "pub-a10a82443dc942c5abd18eba7e9441f9.r2.dev", pathname: "/**" },
    ],
  },

  // ── Permanent SEO redirects (308, one hop) ─────────────────────────────
  async redirects() {
    return [
      { source: "/ar/offers/phone-cases", destination: "/offers/used-iphones", permanent: true },
      { source: "/offers/phone-cases", destination: "/offers/used-iphones", permanent: true },
      { source: "/en/offers/phone-cases", destination: "/en/offers/used-iphones", permanent: true },
      { source: "/ar", destination: "/", permanent: true },
      { source: "/ar/:path*", destination: "/:path*", permanent: true },
    ];
  },

  // ── Security headers ────────────────────────────────────────────────────
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },

  // ── TypeScript ──────────────────────────────────────────────────────────
  typescript: { ignoreBuildErrors: false },
};

export default withNextIntl(nextConfig);
