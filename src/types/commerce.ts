/**
 * Commerce type definitions for One Zero Three.
 *
 * All UI components depend on these typed interfaces —
 * never on raw API payloads or adapter internals.
 *
 * Phase 1: local catalog adapter only.
 * Phase 2: swap local adapter for WooCommerce/headless CMS adapter
 *           without touching any UI component.
 */

// ── Localized string ──────────────────────────────────────────────────────────

/** A string available in both supported locales. */
export interface LocalizedString {
  ar: string;
  en: string;
}

export type CategoryIconKey =
  | "earbuds" | "smartwatch" | "headphones" | "charger"
  | "powerbank" | "android-case" | "iphone-case" | "mic"
  | "lighting" | "tripod" | "android-tv" | "projector"
  | "gaming-stick" | "led-strip" | "airpods-case" | "speaker"
  | "computer" | "cables" | "holder" | "gaming" | "other";

export interface CategoryBrand {
  id: string;
  /** URL-safe slug used in /category/[slug]/[brandSlug] */
  slug: string;
  /** Categories where this manufacturer appears (dashboard-editable). */
  categorySlugs: string[];
  /** Display order within each category (brand rank differs per category). */
  categorySortOrders?: Record<string, number>;
  name: LocalizedString;
  tagline?: LocalizedString;
  description?: LocalizedString;
  logoPath?: string;
  logoAlt?: LocalizedString;
  bannerImage?: string;
  /** Brand signature color (used on emblem badge, never as a background gradient). */
  accentColor?: string;
  /** Short 2-3 letter monogram shown when official logo image is not yet uploaded. */
  monogram?: string;
  /** Hero banner surface theme. */
  theme?: "dark" | "light";
  /** True when products for this brand are queued to be added soon. */
  comingSoon?: boolean;
  /** Whether this brand is visible in the storefront (dashboard toggle). */
  isActive?: boolean;
  /** Display order in the category brand grid. */
  sortOrder?: number;
}

// ── Catalog ───────────────────────────────────────────────────────────────────

/** Device/platform compatibility tag displayed on product cards. */
export type CompatibilityTag =
  | "MagSafe"
  | "USB-C"
  | "Lightning"
  | "iOS"
  | "Android"
  | "Universal"
  | "ANC"
  | "Wireless"
  | "Wired";

/** A single selectable product option (e.g. color, storage). */
export interface ProductVariant {
  id: string;
  /** Display label — may differ per locale (e.g. color names). */
  label: LocalizedString;
  /** Hex color for swatch rendering. Optional — only for color variants. */
  colorHex?: string;
  /** Whether this variant is currently in stock. */
  inStock: boolean;
  /**
   * Price override for this variant.
   * If undefined, the parent Product.price applies.
   * Always a positive number; currency set by DEFAULT_CURRENCY env var.
   */
  price?: number;
  /** True while prices are placeholders and not yet confirmed. */
  _samplePrice?: true;
}

/** A single product in the catalog. */
export interface Product {
  id: string;
  slug: string;
  name: LocalizedString;
  shortDescription: LocalizedString;
  longDescription: LocalizedString;
  categorySlug: string;
  /** Editable catalog brand identifier, used by category filters. */
  brandId?: string;
  /** Primary display image — relative path under /public or absolute URL. */
  image: string;
  /** Additional gallery images. */
  gallery?: string[];
  compatibility: CompatibilityTag[];
  variants: ProductVariant[];
  /**
   * Base price (used when no variant override applies).
   * Always a positive number; currency set by DEFAULT_CURRENCY env var.
   */
  price: number;
  /** True while prices are placeholders and not yet confirmed. */
  _samplePrice?: true;
  /** Whether the product is in stock (at the base level). */
  inStock: boolean;
  /** SKU / model number — always rendered LTR, isolated with dir="ltr". */
  sku?: string;
  /** Whether this product is featured on the homepage. */
  featured?: boolean;
  /** Real units sold, when tracked. Absent = unknown, never faked. */
  salesCount?: number;
  /** Optional YouTube reference. Review videos remain preview-only until playback is explicitly enabled. */
  youtubeVideoUrl?: string;
  reviewCoverImage?: string;
  /** Whether this product is new (shows "جديد / New" badge). */
  isNew?: boolean;
  /** ISO date string when the product was added. */
  addedAt: string;
  /** Key-value spec pairs for the PDP spec grid. */
  specs?: Record<string, LocalizedString>;
}

/** A product category. */
export interface Category {
  id?: string;
  slug: string;
  name: LocalizedString;
  description: LocalizedString;
  /** Relative path under /public or absolute URL. */
  image: string;
  /** Short shopper facing label used in compact navigation. */
  navigationName?: LocalizedString;
  /** Image-only banner used at the top of category landing pages. */
  bannerImage?: string;
  /** Category navigation icon. */
  icon?: CategoryIconKey;
  /** Canonical catalog category used to retrieve matching products. */
  productCategorySlug?: string;
  /** Editable brand choices shown on this category page. */
  brands?: CategoryBrand[];
  /** Whether this category is "coming soon" (not yet live). */
  comingSoon?: boolean;
  /** Display order in navigation / category grid. */
  sortOrder: number;
}

/** A data driven page in the sixteen item category browsing system. */
export interface BrowseCategory extends Category {
  id: string;
  navigationName: LocalizedString;
  bannerImage: string;
  icon: CategoryIconKey;
  brands: CategoryBrand[];
}

// ── Cart ──────────────────────────────────────────────────────────────────────

/** A single item in the shopping cart. */
export interface CartItem {
  productId: string;
  variantId?: string;
  quantity: number;
  /** Snapshot of the price at the time of adding (for display only). */
  unitPrice: number;
  /** Snapshot of the product name at time of adding. */
  name: LocalizedString;
  /** Snapshot of the product image at time of adding. */
  image: string;
  /** Snapshot of the selected variant label (if applicable). */
  variantLabel?: LocalizedString;
}

/** The full shopping cart. */
export interface Cart {
  items: CartItem[];
  /** Client-computed subtotal (for display only — never trusted server-side). */
  subtotal: number;
  /** ISO timestamp of last modification. */
  updatedAt: string;
}

// ── Order ─────────────────────────────────────────────────────────────────────

/** Guest checkout form data sent to /api/orders. */
export interface OrderRequest {
  items: Array<{
    productId: string;
    variantId?: string;
    quantity: number;
  }>;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: {
      line1: string;
      line2?: string;
      city: string;
      country: string;
    };
  };
  /**
   * Client-submitted subtotal.
   * The BFF recalculates from the catalog and rejects if mismatched.
   * Never trust this value — it exists only for the tampering check.
   */
  clientSubtotal: number;
  locale: "ar" | "en";
}

/** Order confirmation returned by /api/orders. */
export interface OrderConfirmation {
  referenceId: string;
  /** ISO timestamp of order creation. */
  createdAt: string;
  /** Optional WhatsApp summary link (env-configurable). */
  whatsappLink?: string;
}

// ── Waitlist ──────────────────────────────────────────────────────────────────

/** Coming Soon waitlist entry sent to /api/waitlist. */
export interface WaitlistEntry {
  email: string;
  /** Optional WhatsApp/phone number for notification. */
  phone?: string;
  /** Which product/category the user is waiting for (e.g. "phones"). */
  category: string;
}

// ── Commerce adapter interface ────────────────────────────────────────────────

/** All UI components depend on this interface, never on adapter internals. */
export interface CommerceAdapter {
  /** Fetch all categories. */
  getCategories(): Promise<Category[]>;
  /** Fetch all products (optionally filtered by category). */
  getProducts(params?: { categorySlug?: string; limit?: number }): Promise<Product[]>;
  /** Fetch a single product by slug. */
  getProductBySlug(slug: string): Promise<Product | null>;
  /** Search products by query string. */
  searchProducts(query: string): Promise<Product[]>;
  /**
   * Calculate the server-side total for a set of order items.
   * Used by /api/orders to verify the client-submitted total.
   */
  calculateTotal(
    items: Array<{ productId: string; variantId?: string; quantity: number }>
  ): Promise<number>;
}
