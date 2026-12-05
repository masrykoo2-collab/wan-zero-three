# One Zero Three — Architectural & Product Decisions

This log records settled technical decisions and **Open Decisions** awaiting user approval before Gate 3–7 sign-off and implementation.

---

## Settled Foundation Decisions (Pending Gate Confirmation)

### ADR-001: Dual-Skill Adaptation & Arabic Typography Override
- **Decision:** Combine `ai-design-skills` (`landing-page-design`) token discipline and `apple-design-skill` (HIG craft/accessibility/RTL lenses), while overriding `ai-design-skills`'s Latin-only font list with a paired Arabic+Latin webfont system (`IBM Plex Sans Arabic` + `Geist` / `Manrope` + `Geist Mono`).
- **Why:** Verified `Geist`, `Manrope`, `Geist Mono`, and `Poppins` lack Arabic glyph support, and `SF Arabic` is OS-restricted and cannot be web-hosted cross-platform.
- **Alternatives Considered:** Using system fonts only (causes inconsistent Windows/Android typography); using `Poppins` alone (breaks Arabic rendering).

### ADR-002: Next.js (App Router + TypeScript) + Tailwind CSS + Phosphor Icons
- **Decision:** Build the custom storefront on Next.js App Router, TypeScript, Tailwind CSS, and Phosphor Icons.
- **Why:** Provides SSR/ISR for product SEO, server-side BFF routes to protect commerce/payment keys, native Tailwind token alignment with `ai-design-skills`, and logical CSS properties for true RTL support.
- **Alternatives Considered:** Pure SPA Vite/React (weaker SEO and requires a separate BFF server to keep payment/WooCommerce keys secret).

### ADR-003: Adapter Pattern for Commerce Layer
- **Decision:** Abstract all catalog, cart, checkout, and order tracking operations behind a typed `src/lib/commerce/` adapter interface.
- **Why:** Decouples UI craft from backend specifics (WooCommerce vs. Medusa vs. Shopify vs. Custom DB) and prevents vendor payload shapes from leaking into components.

---

## Open Decisions — Resolved in Gate 2–5

| ID | Decision | Approved Choice | Status |
|---|---|---|---|
| **OD-01** | **Commerce Backend** | **Typed Local Catalog Adapter first** (structured in `src/lib/commerce/` so WooCommerce or another API plugs in cleanly later) | **Locked** |
| **OD-02** | **Language & RTL Scope** | **Bilingual — Arabic (RTL primary) + English (LTR toggle)** | **Locked** |
| **OD-03** | **Visual Direction** | **Direction 3: Kinetic Modular** (Setup & Compatibility Bento System) | **Locked** |
| **OD-04** | **Payments & Checkout** | **Catalog & Cart / Guest Order Request first** (validated checkout payload; live payment gateway deferred to Phase 2) | **Locked** |
| **OD-05** | **MVP Feature Scope** | Catalog/Categories/Search/Filters, PDP (variants/specs/compatibility), Slide-over Cart & Guest Checkout, Mobile Phones Coming Soon Waitlist. *(Order Tracking, Accounts & Wishlists deferred to Phase 2)* | **Locked** |
| **OD-06** | **Local Design Skills** | `landing-page-design` (`ai-design-skills`) & `apple-design` (`apple-design-skill`) installed in `.agents/skills/` | **Completed** |

## Remaining Pre-Implementation Clarifications
- **Currency & Display Price Mode:** Confirm target display currency (e.g., EGP, SAR, AED, USD) or whether prototype cards should show marked placeholder prices (`{{price}}`) until real SKU pricing is supplied.
- **Order Request & Waitlist Submission Target:** Confirm whether MVP checkout/waitlist requests log to local server validation/JSON/email webhook or open a formatted WhatsApp order summary, or both.
- **Brand Assets:** Confirm whether a final logo SVG and real product photos will be supplied before launch or if clean geometric hardware SVGs / studio placeholders should be used during initial build.
