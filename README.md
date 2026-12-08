# One Zero Three (103)

Premium mobile-accessories storefront for the Egyptian market. Arabic RTL is
the primary experience (`/`), English LTR is secondary (`/en`), and prices are
shown in EGP.

This repository is a **frontend catalog + order-request implementation**.
There is no payment gateway, authentication backend, or order database yet.
The checkout flow creates an order request in the browser session and hands it
to the store team via WhatsApp once the official number is configured.

See the [project map](docs/project-map.md) for routes, architecture and order flow.

## Stack

- Next.js 16 (App Router, Cache Components) + React 19 + TypeScript
- Tailwind CSS v4 with design tokens in `src/styles/tokens.css`
- next-intl for locale routing and UI messages
- React Context for the cart (no external state library)
- Vitest + Testing Library, Playwright for e2e
- Phosphor Icons

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000> for Arabic (RTL) or
<http://localhost:3000/en> for English (LTR).

### Environment

Copy `.env.example` to `.env.local` and set the official business WhatsApp
number:

```bash
NEXT_PUBLIC_WHATSAPP_NUMBER=201000000000   # digits only, international format
```

Without this variable, WhatsApp CTAs degrade to an honest "not configured
yet" state — no placeholder phone number is used, and no order data is sent
anywhere automatically.

Optionally set `NEXT_PUBLIC_SITE_URL` to the canonical origin (for example
`https://example.com`) so social/metadata image URLs resolve correctly.
It defaults to `http://localhost:3000`.

## Scripts

| Script              | Purpose                              |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the development server         |
| `npm run build`     | Production build                     |
| `npm run start`     | Run the production build             |
| `npm run lint`      | ESLint                               |
| `npm run typecheck` | TypeScript (`tsc --noEmit`)          |
| `npm test`          | Vitest unit tests                    |
| `npm run test:e2e`  | Playwright end-to-end tests          |

## Routes

| Route (Arabic)            | Route (English)               | Purpose                    |
| ------------------------- | ----------------------------- | -------------------------- |
| `/`                       | `/en`                         | Homepage                   |
| `/categories`             | `/en/categories`              | Category index             |
| `/category/[slug]`        | `/en/category/[slug]`         | Product listing            |
| `/product/[slug]`         | `/en/product/[slug]`          | Product detail             |
| `/cart`                   | `/en/cart`                    | Shopping cart              |
| `/checkout`               | `/en/checkout`                | Order request form         |
| `/order/success`          | `/en/order/success`           | Order confirmation         |
| `/account`                | `/en/account`                 | Guest account / support    |

`localePrefix` is `as-needed`: Arabic has no prefix and `/ar/...` redirects to
the unprefixed path. Use `localeHref()` for `router.push` calls and the
next-intl `Link` for anchors.

## What works

- 8 catalog categories and 9 products with bilingual data, variants, specs,
  compatibility tags, EGP prices and stock states.
- Homepage hero, brand statement, 16-category slider (catalog-backed tiles
  link to real listings), featured products, promo banner and tiles.
- Category index, category listing with in-stock filter and price sorting,
  empty states, and localized product cards.
- Product detail with gallery, variant selection, quantity stepper,
  add-to-cart, order-now shortcut, specs and related products.
- Persistent cart (localStorage) with catalog re-validation, quantity limits
  (1–99), live badge, shipping calculation and empty state.
- Checkout form with Egyptian phone validation, governorate list, field-level
  errors, order summary, cash-on-delivery notice and order-request creation.
- Confirmation page showing the reference, items, totals and delivery details,
  with a pre-filled WhatsApp handoff when configured.
- Guest account page: no fake sign-in. Language switch and honest Phase 2
  notices.
- Global mobile bottom navigation (Home, Categories, WhatsApp, Cart, Account)
  with a real cart badge and active states.

## Architecture

```
src/
  app/[locale]/          Route segments (layout is the root <html>)
  features/              Home, category, product, cart, checkout, order, account
  lib/commerce/          Catalog data, formatting, config, order-request model
  lib/i18n/              Routing, request config, navigation helpers
  shared/                Design-system UI components
  store/cart.tsx         Context + external store cart
  types/commerce.ts      Typed catalog/cart/order contracts
  messages/              next-intl AR/EN messages
```

The commerce layer is typed for a future WooCommerce/API adapter:
`src/types/commerce.ts` defines `CommerceAdapter` and `OrderRequest`. Swapping
the local catalog adapter for a remote one should not require UI changes.

## Order flow (Phase 1)

1. Checkout validates the form and builds a `PendingOrder`.
2. The order is stored in `sessionStorage` (tab-scoped, so customer PII does not
   persist across browser sessions).
3. The cart is cleared and the user is routed to `/order/success`.
4. The confirmation page shows the full summary and, when
   `NEXT_PUBLIC_WHATSAPP_NUMBER` is set, a button that opens WhatsApp with a
   pre-filled message.
5. The team confirms by phone; payment is cash on delivery.

There is no automatic server-side order creation yet. A real backend is needed
for persistent orders, inventory reservation, authentication and payment.

## Remaining backend work

- `POST /api/orders` (or WooCommerce) to persist order requests server-side and
  recalculate totals from the catalog.
- Inventory/stock synchronization.
- Customer accounts, order history and saved addresses.
- Payment gateway integration (not in Phase 1).
- Official WhatsApp number / business account configuration.

