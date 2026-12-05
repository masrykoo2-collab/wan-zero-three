# One Zero Three — Technical Architecture

## 1. Current State Inspection
- Workspace `/Volumes/BOOTCAMP/one zero three` is completely empty (0 files, 0 folders).
- No existing WordPress/WooCommerce codebase, backend API, `.env`, or frontend application exists locally.

## 2. Recommended Frontend Stack
| Layer | Recommendation | Rationale |
|---|---|---|
| **Framework** | **Next.js (App Router, TypeScript)** | SSR/ISR for e-commerce SEO, fast LCP, server actions/API routes for keeping commerce/payment secrets off the client, built-in `next/font` and `next/image` optimization. |
| **Styling** | **Tailwind CSS** | Aligns natively with `ai-design-skills` Tailwind type scale, spacing tokens, corner radii, and CSS logical properties (`ms-*`, `ps-*`, `rtl:*`) for clean RTL/LTR parity. |
| **Icons** | **Phosphor Icons** (`@phosphor-icons/react`) | Explicitly approved by `ai-design-skills`, uniform stroke weights, crisp RTL-friendly directional variants, zero Material Icons bloat. |
| **Motion** | **Motion (`motion/react` / Framer Motion) + CSS transitions** | Supports `whileInView` (`IntersectionObserver`), `prefers-reduced-motion`, GPU-only `transform`/`opacity` animations, and custom cubic-bezier curves. |
| **Validation** | **Zod** | Shared schema validation for forms (checkout, waitlist, tracking), API responses, and environment variables. |
| **i18n / RTL** | **`next-intl`** (if bilingual) or native `<html dir="rtl" lang="ar">` | Clean locale routing, RTL/LTR number & currency formatting via `Intl.NumberFormat`, zero-flicker SSR directionality. |
| **State** | **React state + URL search params + Persistent Store (Zustand or Context + encrypted/httpOnly session)** | Filter/search state lives in URL (shareable, back-button friendly); cart state syncs with commerce backend. |

## 3. Commerce Backend Options & Trade-Offs
Because no backend exists in the workspace, **do not assume WooCommerce vs. a separate backend** until confirmed. Below is the architectural evaluation:

### Option A — Custom Storefront (Next.js) + WooCommerce (Headless)
Connect Next.js to an existing or newly provisioned WooCommerce backend via **WooCommerce Store API** (cart/checkout) and **REST API / GraphQL** (catalog/orders), proxied through Next.js server routes/actions.
- **Best if:** You already have a WooCommerce store, staff trained on WP Admin, or rely on local MENA/regional WooCommerce plugins (Paymob, Fawry, Tap, Bosta/Aramex shipping).
- **Pros:** Mature order/inventory/tax/coupon/refund admin out of the box; no back-office rebuild; keeps WordPress theme limitations out of the customer UI.
- **Cons:** PHP/WP hosting latency if uncached (mitigated via Next.js ISR + on-demand webhooks); Store API cart session/nonce handling requires careful BFF proxy design; plugin-dependent checkout gateways sometimes redirect to hosted WP pages unless API-integrated.

### Option B — Custom Storefront (Next.js) + Dedicated Headless Commerce (Medusa.js or Shopify)
- **Medusa.js (Open-source Node/Postgres):**
  - **Pros:** Modern TypeScript APIs, clean multi-region/currency, composable cart/fulfillment, zero platform fees.
  - **Cons:** Requires hosting Node + PostgreSQL + Redis and building/adapting local payment/shipping plugins yourself.
- **Shopify (Headless Storefront API):**
  - **Pros:** Ultra-reliable hosted checkout, inventory, CDN, and security compliance (PCI-DSS offloaded).
  - **Cons:** Monthly subscription + transaction fees; limited customization of checkout unless on Shopify Plus; Arabic/MENA COD & local gateway nuances depend on region.

### Option C — Custom Full-Stack (Next.js + PostgreSQL/Prisma + Payment Gateway)
- **Pros:** Zero external CMS/platform constraints; ultra-fast; exact schema tailored to One Zero Three accessories & creator bundles.
- **Cons:** Highest engineering and maintenance scope—requires building Admin Dashboard (products, stock, orders, refunds, coupons, shipping zones), auth, and invoice generation from scratch.

### Architectural Recommendation (Adapter Pattern)
Whichever backend is chosen in Gate 3, isolate all commerce calls behind a **Commerce Adapter Layer** (`src/lib/commerce/`) in Next.js BFF (Backend-for-Frontend) so UI components depend strictly on typed domain interfaces (`Product`, `Cart`, `Order`), never raw WooCommerce/Medusa/Shopify payloads.

## 4. Information Architecture & Navigation
```text
Home (/)
├── Shop All / Search (/shop?q=...&category=...&device=...)
├── Categories (/category/[slug])
│   ├── Earbuds & AirPods
│   ├── Smartwatches
│   ├── Headphones
│   ├── Chargers & Cables
│   ├── Mobile Cases
│   ├── Power Banks
│   └── Creator Gear (Mics · Lighting · Tripods)
├── Product Detail (/product/[slug])
├── Phones — Coming Soon (/coming-soon)
├── Cart (Slide-over Drawer + /cart fallback)
├── Checkout (/checkout) & Confirmation (/order/success)
├── Track Order (/track-order)
└── Support & Legal (/warranty, /shipping, /returns, /privacy, /terms)
```
- **Navigation Rule:** Compact floating translucent header (`<= 6` top-level items: Shop/Categories, Creator Gear, Chargers & Power, Coming Soon, Search trigger, Cart trigger + Language switcher if bilingual). Full-height sheet drawer on mobile (`390px`) with keyboard focus trapping and staggered reading-order link reveal.

## 5. Proposed Folder & File Structure (Future Implementation)
```text
one-zero-three/
├── .agents/skills/              # Local design skills (approved in Gate 2)
├── docs/                        # Project foundation documentation
├── public/                      # Brand favicon, static OG assets, local fonts (if self-hosted)
└── src/
    ├── app/                     # Next.js App Router pages, layouts, metadata, API/BFF routes
    │   ├── (storefront)/        # Storefront pages (Home, Category, Product, Search, Coming Soon)
    │   ├── (checkout)/          # Cart, Checkout, Order Tracking
    │   └── api/                 # Secure BFF proxies, webhooks, waitlist, order lookup
    ├── components/
    │   ├── ui/                  # Design-system primitives (Button, Badge, Input, Sheet, Skeleton)
    │   ├── layout/              # Header, MobileNav, Footer, SkipLink
    │   ├── commerce/            # ProductCard, PriceTag, SwatchSelector, CartDrawer, SearchModal
    │   └── sections/            # Hero, BentoShowcase, TaglineReveal, CompatibilityStrip, ComingSoon
    ├── lib/
    │   ├── commerce/            # Commerce adapter interface + WooCommerce/API client
    │   ├── validation/          # Zod schemas (checkout, tracking, waitlist)
    │   └── utils/               # Currency/number formatting, RTL helpers, contrast/class utils
    ├── data/                    # Static navigation, category metadata, FAQ, fallback copy
    ├── styles/                  # Global CSS variables, design tokens, text-style classes
    └── types/                   # Shared TypeScript interfaces
```
