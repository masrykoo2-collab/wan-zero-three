# One Zero Three — Testing & Quality Assurance Plan

## 1. QA Philosophy
A passing production build does **not** prove UI correctness, RTL integrity, conversion usability, or commerce reliability. Verification spans static checks, functional/E2E user journeys, visual/responsive audits, Arabic & RTL checks, accessibility, performance, and security.

## 2. Test Layers & Tooling

| Layer | Tooling | Scope & Acceptance Gate |
|---|---|---|
| **Static & Type Safety** | `tsc --noEmit`, `eslint`, formatting check | Zero TypeScript errors, zero lint errors, no unused exports or dead links. |
| **Production Build** | `next build` | Clean production compilation with zero route/SSR hydration warnings. |
| **Unit & Schema Tests** | Vitest | Price/currency formatting, cart total math, Zod validation schemas (checkout, waitlist, tracking), RTL/LTR text & numeral helpers, commerce adapter mapping. |
| **E2E & Critical Flows** | Playwright | Browse category → filter → open PDP → switch variant → add to cart → update quantity in drawer → checkout validation → order tracking lookup → Coming Soon waitlist submission → instant search. |

## 3. UI, Responsive & RTL Audit Matrix
Every page and modal must pass inspection across:
- **Viewports:** `390×844` (mobile), `768×1024` (tablet), `1440×900` (desktop).
  - Verify **zero horizontal overflow**, primary CTA visible above the fold on mobile, and `>= 44×44px` tap targets.
- **Arabic & RTL Verification (if Arabic enabled):**
  - Verify actual Arabic font renders (no fallback to Arial/Tahoma/Times in computed font inspection).
  - Verify connected cursive letter shaping in headings, buttons, and the **B11 Tagline Reveal** (word-by-word animation must preserve connected glyphs and flow Right-to-Left).
  - Verify prices, phone numbers, SKUs, and mixed Latin specs (`100W USB-C`) render in correct reading order without digit reversal.
  - Verify directional icons (arrows/sliders) flip in RTL while logos, checkmarks, and product photos stay unflipped.
- **Interactive State Audit:**
  - Confirm Hover, Active (`scale(0.98)`), Keyboard Focus ring, Loading skeletons, Empty states (empty cart, zero search results), and Inline Error states on all interactive components.

## 4. Accessibility, Performance & Security Checks
- **Accessibility (WCAG 2.1 AA):**
  - Contrast check (`>= 4.5:1` body text, `>= 3:1` headings ≥24px/18px bold & UI borders/icons, including gradient heading endpoints).
  - Full keyboard-only navigation (`Tab`, `Shift+Tab`, `Escape` closes drawers/search, focus trapped in modals, visible Skip-to-Content link).
  - `prefers-reduced-motion` disables scroll/word-reveal movement cleanly.
  - Automated Playwright + `axe-core` scan + semantic HTML landmarks (`<nav>`, `<main>`, `<section>`, `<footer>`) and image `alt` checks.
- **Performance & SEO:**
  - Lighthouse mobile audit targeting Performance `>= 90`, Accessibility `>= 95`, Best Practices `>= 95`, SEO `>= 95`, LCP `< 2.5s`, CLS `< 0.05`.
  - Verify `<title>`, meta descriptions, `og:image`, canonical URLs, `404` page, and `noindex` on cart/checkout/tracking pages.
- **Security Verification:**
  - Inspect built client bundle to confirm zero secrets/private env vars leaked.
  - Verify negative tests: invalid checkout payload rejected (400), order tracking without matching email/phone rejected (403/404), rate-limit triggers verified.
