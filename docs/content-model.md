# One Zero Three — Content & Product Data Model

## 1. Content & Asset Organization Rules
- **No Hardcoded Product Catalogs in UI:** Product, category, spec, and compatibility data live in typed data schemas / commerce backend adapters (`src/lib/commerce/`), never embedded inside presentational components.
- **No Invented Facts:** Prices, stock counts, warranty durations, reviews, and photography must come from verified store data or marked placeholders (`{{price}}`, `{{warranty_period}}`) during prototyping.
- **Bilingual Field Readiness:** Textual content fields use localized string structures (`{ ar: string; en: string }` or locale-keyed endpoints) so RTL/LTR rendering never relies on brittle runtime translation hacks.

## 2. Core Domain Models (TypeScript Contracts)

### Category
- `id`, `slug`, `parentId?` (e.g., `creator-gear` -> `microphones`, `lighting`, `tripods`)
- `name`: LocalizedString
- `description`: LocalizedString
- `status`: `'active' | 'coming_soon'` (Used for **Mobile Phones — Coming Soon**)
- `heroImage`: MediaAsset
- `sortOrder`: number

### Product
- `id`, `slug`, `sku`, `categoryId`
- `title`: LocalizedString
- `subtitle`: LocalizedString (concise 1-line value summary)
- `brand`: string (e.g., One Zero Three or partner brand)
- `price`: `{ amount: number; compareAtAmount?: number; currency: string }` (stored in minor units or strict decimal)
- `stockStatus`: `'in_stock' | 'low_stock' | 'out_of_stock' | 'coming_soon'`
- `variants`: `ProductVariant[]` (Colorway, Finish, Connector/Model fit like USB-C / Lightning / iPhone 16 Pro / 44mm)
- `specs`: `Array<{ key: LocalizedString; value: string; unit?: string }>` (e.g., `Output: 65W GaN`, `Capacity: 20,000mAh`, `Sample Rate: 48kHz`)
- `compatibility`: `string[]` (Normalized tags: `MagSafe`, `USB-C`, `iOS`, `Android`, `Universal 1/4"`)
- `inTheBox`: `LocalizedString[]`
- `warranty`: LocalizedString
- `gallery`: `MediaAsset[]`
- `seo`: `{ title: LocalizedString; description: LocalizedString }`

### ProductVariant
- `id`, `sku`, `name`: LocalizedString
- `colorHex?`: string (for swatch rendering)
- `attributes`: Record<string, string> (e.g., `{ finish: 'Matte Black', fit: 'iPhone 16 Pro Max' }`)
- `priceOverride?`: number
- `stockQuantity`: number
- `imageId`: string

### Cart & Checkout
- `Cart`: `{ id, items: CartItem[], subtotal, discountTotal, shippingEstimate, total, currency, updatedAt }`
- `CartItem`: `{ lineId, productId, variantId, quantity, unitPrice, lineTotal, title, image }`
- `OrderTrackingResult`: `{ orderNumber, status: 'pending' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled', placedAt, trackingCode?, carrier?, timeline[] }` *(sanitized—never exposes full customer PII without verification)*

### ComingSoonWaitlistEntry
- `id`, `categorySlug` (`'mobile-phones'`), `contact` (email or phone), `preferredChannel` (`'email' | 'whatsapp'`), `createdAt`, `consentAccepted: boolean`

## 3. Media & Asset Management
- **Directory Strategy:** Static brand assets (favicon, logo SVGs, OG fallback) in `public/brand/`; product & editorial photography served via optimized CDN / Commerce Media Library (`next/image` remotePatterns locked to explicit allowlisted domains).
- **Naming Convention:** `lowercase-kebab-case` (`earbuds-pro-anc-matte-black-01.webp`).
- **Format & Dimension Standards (per `images.md` & Web CWV):**
  - Product gallery shots: `WebP` or `AVIF` (`1200×1200` 1:1 or `1200×1500` 4:5), sRGB color profile, `alt` text required for every product image.
  - Hero / Editorial banners: `1920×1080` (desktop) + optional `900×1100` (mobile crop).
  - Icons: Vector SVG via Phosphor Icons; brand mark as clean SVG (no rasterized logos).
  - Dark-mode image rule (`dark-mode.md`): Transparent cutouts or studio-toned backgrounds so white-box JPEGs never create harsh glare on dark surfaces.
