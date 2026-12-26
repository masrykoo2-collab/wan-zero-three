import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/lib/i18n/request.ts");

const isDev = process.env.NODE_ENV === "development";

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
      "img-src 'self' data: blob: https://pub-a10a82443dc942c5abd18eba7e9441f9.r2.dev https://i.ytimg.com https://*.supabase.co",
      "connect-src 'self'",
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
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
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
