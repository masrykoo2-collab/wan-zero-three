# One Zero Three — Implementation Plan & Critical Plan Review (Gate 7)

## 1. Locked Implementation Scope
- **Stack:** Next.js (App Router, TypeScript) + Tailwind CSS + Phosphor Icons + Motion + Zod + Vitest + Playwright.
- **Visual Direction:** **Kinetic Modular** (`#F4F6F8` mineral canvas, `#FFFFFF` cards, `#181818` dark creator/coming-soon bands, `#0F766E` accent, `Geist` + `IBM Plex Sans Arabic` + `Geist Mono`).
- **Languages:** Bilingual **Arabic (RTL primary)** + **English (LTR toggle)** with locale routing (`/ar`, `/en` or `/` Arabic default + `/en`).
- **Commerce Mode:** Typed Local Catalog Adapter (`src/lib/commerce/`) powering Category/Filter/Search, PDP (variants/specs/compatibility), Slide-Over Cart, Guest Order-Request Checkout, and Phones Coming Soon Waitlist. *(WooCommerce API, live payments, order tracking, and accounts deferred to Phase 2.)*

---

## 2. Task-Based Implementation Roadmap

### Task 1 — Initial Project Setup & Documentation (`README.md`)
- **Objective:** Scaffold the Next.js + TypeScript + Tailwind workspace cleanly on macOS without unused boilerplate, and add `README.md`.
- **Scope:** Initialize Next.js App Router, Tailwind CSS, TypeScript strict mode, ESLint, Vitest, Playwright config, security headers in `next.config.*`, and `README.md`.
- **Expected Files:** `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `README.md`, `src/app/layout.tsx`.
- **Do Not Modify:** `docs/*`, `.agents/skills/*`, `skills-lock.json`.
- **Acceptance Criteria:** `npm run typecheck`, `npm run lint`, and `npm run build` succeed cleanly; security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, baseline CSP) active.
- **Required Tests:** `tsc --noEmit`, `eslint`, `next build`.

### Task 2 — Design System Tokens, Arabic/Latin Typography & Base Primitives
- **Objective:** Implement the locked Kinetic Modular tokens (`styles/tokens.css`), `next/font/google` (`IBM Plex Sans Arabic`, `Geist`, `Geist Mono`), RTL logical utilities, and reusable UI primitives.
- **Scope:** Semantic CSS tokens, Tailwind named text-style classes (`heading-1`..`caption-5`), `Button` (hover/active/focus/loading/disabled), `Badge`, `Input`, `Skeleton`, `Sheet`/`Drawer`, and `SkipLink`.
- **Expected Files:** `src/styles/tokens.css`, `src/app/globals.css`, `src/components/ui/*`, `src/lib/utils/cn.ts`.
- **Do Not Modify:** `docs/*`, `.agents/*`.
- **Acceptance Criteria:** Zero arbitrary font sizes outside Tailwind scale, zero italics, zero single-sided card borders, ≥44×44px mobile touch targets, WCAG AA contrast ≥4.5:1 verified.
- **Required Tests:** `tsc --noEmit`, `eslint`, Vitest unit check on utility helpers.

### Task 3 — Bilingual i18n, RTL Infrastructure & Typed Commerce Adapter
- **Objective:** Build the Arabic/English dictionary system, locale switcher, typed commerce adapter interface, and realistic local catalog seed data covering all 7 active categories + Phones Coming Soon.
- **Scope:** `src/lib/i18n/`, `src/types/commerce.ts`, `src/lib/commerce/local-adapter.ts`, `src/data/catalog.ts` (clearly marking any sample/placeholder prices until real SKU prices are provided), and currency/numeral formatters (`dir="ltr"` isolation).
- **Expected Files:** `src/types/commerce.ts`, `src/lib/commerce/*`, `src/lib/i18n/*`, `src/data/*`.
- **Do Not Modify:** `src/components/ui/*`, `docs/*`, `.agents/*`.
- **Acceptance Criteria:** No product data hardcoded in UI components; all 7 categories + Coming Soon represented; Arabic copy contains zero placeholder Latin or banned AI filler words; Vitest passes adapter & formatter tests.
- **Required Tests:** Vitest unit tests (`catalog` queries, variant filtering, search matching, cart math, numeral/currency formatting).

### Task 4 — Floating Navigation, Mobile Sheet, Global Search & Footer
- **Objective:** Build the responsive floating translucent navigation capsule, full-height mobile menu sheet (staggered reading-order entrance), instant search modal, locale toggle, and footer (legal/warranty/privacy/404 links).
- **Scope:** `src/components/layout/*`, `src/components/commerce/SearchModal.tsx`, `src/app/[locale]/not-found.tsx`.
- **Do Not Modify:** `src/lib/commerce/*`, `docs/*`.
- **Acceptance Criteria:** Works identically in AR (`dir="rtl"`) and EN (`dir="ltr"`); `Escape` closes search/menu; focus trapped in modals; zero horizontal overflow at `390px`.
- **Required Tests:** Typecheck, lint, Playwright keyboard & 390px/1440px nav/search tests.

### Task 5 — Kinetic Modular Homepage & Category Bento Presentation
- **Objective:** Build the Kinetic Modular homepage: Dual-intent Hero ("Everyday Carry" vs. "Creator Rig"), Asymmetric 4-col Category Bento (with `#181818` Creator Equipment contrast block), Featured Setup Carousel/Grid, B11 Word-by-Word Tagline Reveal (RTL-aware & `prefers-reduced-motion` safe), and Mobile Phones Coming Soon band.
- **Scope:** `src/components/sections/*`, `src/app/[locale]/page.tsx`.
- **Do Not Modify:** `src/lib/commerce/*`, `src/components/ui/*`.
- **Acceptance Criteria:** Tagline Reveal animates word-by-word on `IntersectionObserver` without breaking Arabic connected cursive letters; nested radii obey `inner = outer - gap`; primary CTA visible above the fold on `390px`.
- **Required Tests:** Playwright visual/DOM tests on `390px` & `1440px` in both AR and EN.

### Task 6 — Catalog, Category Filtering & Product Detail Page (PDP)
- **Objective:** Build `/shop` and `/category/[slug]` with URL-synced filters (category, compatibility tag `MagSafe`/`USB-C`/`iOS`, price sort) and `/product/[slug]` PDP with gallery, colorway/connector swatches, spec grid, compatibility badges, and add-to-bag feedback.
- **Scope:** `src/app/[locale]/shop/page.tsx`, `src/app/[locale]/category/[slug]/page.tsx`, `src/app/[locale]/product/[slug]/page.tsx`, `src/components/commerce/ProductCard.tsx`, `src/components/commerce/ProductDetail.tsx`.
- **Do Not Modify:** `src/lib/i18n/*`, `docs/*`.
- **Acceptance Criteria:** Empty filter state shows helpful reset action; out-of-stock variants cannot be added; mobile PDP keeps Add-to-Bag reachable; `<title>` and OG metadata set per product/category.
- **Required Tests:** Vitest filter tests, Playwright browse → filter → PDP variant switch → add to cart flow.

### Task 7 — Slide-Over Cart Drawer, Guest Order Request Checkout & Coming Soon Waitlist
- **Objective:** Implement persistent client cart synced with server-validated Guest Checkout (Order Request API `/api/orders` with Zod validation, server-side total recalculation, and rate limiting) plus `/coming-soon` Phones Waitlist (`/api/waitlist`).
- **Scope:** `src/components/commerce/CartDrawer.tsx`, `src/app/[locale]/checkout/page.tsx`, `src/app/[locale]/coming-soon/page.tsx`, `src/app/api/orders/route.ts`, `src/app/api/waitlist/route.ts`, `src/lib/validation/*`.
- **Do Not Modify:** `src/components/sections/*`, `docs/*`.
- **Acceptance Criteria:** Server recomputes prices from `catalog.ts` (rejects tampered client totals); inline accessible errors on invalid email/phone/required address; Cart/Checkout routes marked `noindex`; rate limiting active on API routes.
- **Required Tests:** Vitest Zod schema + server-total tests; Playwright cart add/increment/remove + checkout submission + waitlist submission + negative validation tests.

### Task 8 — Full QA Audit, Accessibility, RTL & Performance Verification
- **Objective:** Run the full `testing-plan.md` verification suite across all routes in AR (RTL) and EN (LTR) at `390px`, `768px`, and `1440px`, plus `axe-core` WCAG AA check and production build verification.
- **Scope:** Automated Playwright E2E + accessibility audit, bundle/secret check, `docs/decisions.md` & `README.md` final sync.
- **Acceptance Criteria:** Zero TypeScript/ESLint/build errors, zero critical `axe-core` issues, zero `390px` horizontal overflow, all E2E journeys passing cleanly.

---

## 3. Critical Plan Review (Phase 11 Audit)
Honest engineering review of potential gaps before asking for Gate 7 approval:

1. **Sample Pricing & Currency Ambiguity:** Because payment gateway/region is deferred ("Catalog & Cart / Order Request first"), real SKU prices, currency (EGP vs. SAR vs. USD), and shipping rates are not yet finalized.
   - *Correction:* Store catalog prices cleanly in typed config (`DEFAULT_CURRENCY` + clearly labeled sample demo catalog flag) so switching currency or real prices is a 1-file change, and never invent fake customer reviews or guarantees.
2. **Product Imagery & Brand Logo Absence:** The directory currently has zero images or brand SVG files.
   - *Correction:* Build clean custom SVG brand mark + crisp hardware silhouette visuals / local placeholder assets under `public/` with strict `1:1` / `4:5` aspect ratios so the UI stays authentic and swaps seamlessly when studio photography arrives.
3. **Order-Request Persistence Without a Database:** With no DB or WooCommerce connected yet, `/api/orders` and `/api/waitlist` need a clear behavior so orders aren't silently dropped.
   - *Correction:* Validate and compute totals server-side in `/api/orders`, return a signed/structured confirmation reference + optional WhatsApp formatted order summary handoff (or webhook env hook if configured), and clearly document that persistent DB/WooCommerce storage hooks in at Phase 2.
4. **Arabic Locale URL Routing (`/` vs `/ar` & `/en`):** Since Arabic RTL is primary and English LTR is toggled, `/` should either redirect/rewrite cleanly to `/ar` (or serve Arabic at `/` and English at `/en`) without hydration mismatch.
   - *Correction:* Use `next-intl` (or explicit `[locale]` App Router segment with middleware defaulting `/` → `/ar` or `localePrefix: 'as-needed'`) so SSR `<html lang="ar" dir="rtl">` renders immediately with zero flicker.
5. **Bento Grid Density on 390px Mobile:** Kinetic Modular's asymmetric bento must not create cramped 2-column text wrapping on Arabic labels.
   - *Correction:* Highlighted bento cards span full width (`col-span-2`) on 390px mobile, and Arabic `Button`/`Title` text uses generous `12px–16px` padding with `text-wrap: balance`.
