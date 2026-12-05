# One Zero Three — Project Brief

## 1. Purpose & Brand Vision
**One Zero Three** is a premium mobile accessories brand and direct-to-consumer e-commerce storefront. The goal is to deliver a distinctive, high-trust, high-conversion digital shopping experience that elevates everyday mobile hardware and creator gear above generic electronics marketplaces.

## 2. Product Scope & Categories
### Launch Categories (Phase 1 Catalog)
1. **Earbuds & AirPods** — True wireless audio, ANC earbuds, protective audio cases.
2. **Smartwatches** — Wearables, bands, magnetic chargers, screen protection.
3. **Headphones** — Over-ear and on-ear wireless/studio headphones.
4. **Chargers & Cables** — GaN fast wall/car chargers, braided USB-C/Lightning cables, MagSafe docks.
5. **Mobile Cases** — Protective, MagSafe-compatible, minimalist/tactile phone cases.
6. **Power Banks** — High-density portable batteries, wireless magnetic power packs.
7. **Content Creation Equipment** — Wireless lavalier/shotgun microphones, LED/ring lighting, tripods, gimbals, and mounting rigs.

### Future Category (Teaser / Waitlist)
- **Mobile Phones — Coming Soon**: Dedicated teaser experience with product-launch waitlist capture and no active checkout/inventory commitment at launch.

## 3. Target Users
- **Primary Shoppers (Everyday Premium Tech Users):** Smartphone owners seeking reliable, design-forward protection, fast charging, and wireless audio with clear device compatibility.
- **Content Creators & Mobile Filmmakers:** Video creators, streamers, and podcasters looking for compact microphones, lighting, tripods, and portable power that work seamlessly with smartphones.
- **Gift Buyers:** Shoppers looking for curated bundles, clear warranty/return assurances, and fast delivery.

## 4. Core Problems Solved
- Generic electronics stores suffer from visual clutter, unclear compatibility (wattage, port type, phone model fit), low trust, and poor mobile/Arabic-RTL UX.
- One Zero Three solves this through **spec-clarity** (compatibility & technical specs surfaced cleanly), **curated visual restraint**, **fast mobile-first shopping**, and **bilingual/RTL parity** (pending language confirmation).

## 5. Storefront Capabilities (Confirmed Scope)
| Capability | Launch Priority | Status |
|---|---|---|
| Branded Homepage & Category Discovery (`Kinetic Modular`) | Core (MVP) | **Approved** |
| Bilingual Arabic (RTL primary) + English (LTR toggle) | Core (MVP) | **Approved** |
| Catalog Browsing, Filtering & Sorting | Core (MVP) | **Approved** |
| Product Detail Pages (variants, specs, compatibility) | Core (MVP) | **Approved** |
| Global Instant Search | Core (MVP) | **Approved** |
| Slide-Over Cart Drawer & Guest Checkout (Order Request) | Core (MVP) | **Approved** |
| Mobile Phones "Coming Soon" Waitlist | Core (MVP) | **Approved** |
| Live Payment Gateway / WooCommerce API Integration | Phase 2 | Deferred (Adapter ready) |
| Order Tracking Lookup / Customer Accounts / Wishlists | Phase 2 | Deferred |

## 6. Explicit Assumptions & Clarifications
### Confirmed Baseline
- Visual Direction: **Kinetic Modular** (`#F4F6F8` mineral slate canvas, `#FFFFFF` cards, `#181818` Creator/Coming Soon focal bands, `#0F766E` Deep Mineral Teal accent).
- Commerce Layer: Typed Local Catalog Adapter (`src/lib/commerce/`) ready to swap for WooCommerce or another backend later.
- Language Priority: Arabic (`dir="rtl"`) primary with English (`dir="ltr"`) toggle.

### Minor Operational Details Still Open (Non-Blocking for Setup)
1. **Currency / Sample Pricing:** Whether MVP uses a specific currency (e.g., EGP/SAR/USD) or marked placeholder prices until real SKU data arrives.
2. **Order Request Channel:** Whether guest checkout submits to a local BFF order-request endpoint + confirmation screen, WhatsApp handoff, or both.
3. **Brand Assets:** Whether a logo SVG and real product photos will be supplied or generated/stubbed during initial build.

## 7. Success Criteria
- Distinct brand identity that avoids generic e-commerce templates and Apple clones.
- Sub-2.5s Largest Contentful Paint (LCP) on mobile 4G, zero horizontal overflow at 390px.
- WCAG AA contrast (≥4.5:1 body, ≥3:1 large text/UI) across all surfaces and states.
- Verified Arabic glyph shaping and true RTL mirroring (if Arabic is enabled).
- End-to-end verified cart, checkout validation, search, and order tracking flows.
