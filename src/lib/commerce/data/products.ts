/**
 * Local typed product catalog — Phase 1 source of truth.
 * All prices in EGP. All text bilingual (ar + en).
 * Never hardcode prices in UI components — always read from here via the adapter.
 */

import type { Product } from "@/types/commerce";
import { SPEAKER_PRODUCTS } from "./speakers.generated";
import { COMPUTER_PRODUCTS } from "./computer.generated";
import { CHARGERS_PRODUCTS } from "./chargers.generated";
import { CABLES_PRODUCTS } from "./cables.generated";
import { SMART_WATCHES_PRODUCTS } from "./smart-watches.generated";
import { POWER_BANK_PRODUCTS } from "./power-bank.generated";
import { AIRPODS_EARBUDS_PRODUCTS } from "./airpods-earbuds.generated";
import { HEADPHONES_PRODUCTS } from "./headphones.generated";
import { LIGHTING_PHOTOGRAPHY_PRODUCTS } from "./lighting-photography.generated";
import { HOLDERS_PRODUCTS } from "./holders.generated";
import { PHONE_CASES_PRODUCTS } from "./phone-cases.generated";
import { GAMING_PRODUCTS } from "./gaming.generated";
import { OTHER_PRODUCTS } from "./other.generated";

export const PRODUCTS: Product[] = [
  {
    id: "kisonli-c100",
    slug: "kisonli-c100",
    name: { ar: "سبيكر محمول كيسونلي Kisonli C100", en: "Kisonli C100 Portable Speaker" },
    shortDescription: {
      ar: "سبيكر بلوتوث ميني مغناطيسي 5 وات بإضاءة RGB وشحن Type-C",
      en: "Mini magnetic Bluetooth speaker, 5W, RGB lighting, Type-C charging",
    },
    longDescription: {
      ar: "سبيكر كيسونلي C100 ميني بحجم الجيب، بقدرة 5 وات وإضاءة RGB، وقاعدته مغناطيس تلزقه على أي سطح معدن. بيدعم TWS تربط اتنين مع بعض، وبيتشحن بكابل Type-C. الألوان: أسود / أزرق / بينك.",
      en: "Pocket-size Kisonli C100 mini speaker with 5W output, RGB lighting and a magnetic base. Supports TWS pairing and Type-C charging. Colors: black / blue / pink.",
    },
    categorySlug: "speakers",
    brandId: "kisonli",
    image: "/images/products/kisonli-c100/4.jpg",
    gallery: [
      "/images/products/kisonli-c100/5.jpg",
      "/images/products/kisonli-c100/6.jpg",
      "/images/products/kisonli-c100/7.jpg",
      "/images/products/kisonli-c100/8.jpg",
      "/images/products/kisonli-c100/9.jpg",
      "/images/products/kisonli-c100/10.jpg",
      "/images/products/kisonli-c100/11.jpg",
      "/images/products/kisonli-c100/12.jpg",
      "/images/products/kisonli-c100/13.jpg",
    ],
    compatibility: ["USB-C"],
    variants: [
      { id: "black", label: { ar: "أسود", en: "Black" }, colorHex: "#111111", inStock: false },
      { id: "blue", label: { ar: "أزرق", en: "Blue" }, colorHex: "#38bdf8", inStock: false },
      { id: "pink", label: { ar: "بينك", en: "Pink" }, colorHex: "#f472b6", inStock: false },
    ],
    price: 240,
    inStock: false,
    sku: "C100",
    addedAt: "2026-12-15",
    specs: {
      model: { ar: "C100", en: "C100" },
      power: { ar: "5 وات", en: "5W" },
      connection: { ar: "بلوتوث + TWS", en: "Bluetooth + TWS" },
      mount: { ar: "قاعدة مغناطيس", en: "Magnetic base" },
      lighting: { ar: "RGB", en: "RGB" },
      charging: { ar: "Type-C", en: "Type-C" },
    },
  },
  ...SPEAKER_PRODUCTS,
  ...COMPUTER_PRODUCTS,
  ...CHARGERS_PRODUCTS,
  ...CABLES_PRODUCTS,
  ...SMART_WATCHES_PRODUCTS,
  ...POWER_BANK_PRODUCTS,
  ...AIRPODS_EARBUDS_PRODUCTS,
  ...HEADPHONES_PRODUCTS,
  ...LIGHTING_PHOTOGRAPHY_PRODUCTS,
  ...HOLDERS_PRODUCTS,
  ...PHONE_CASES_PRODUCTS,
  ...GAMING_PRODUCTS,
  ...OTHER_PRODUCTS,
];

/** Look up a product by its slug. Returns null if not found. */
export function getProductBySlug(slug: string): Product | null {
  return PRODUCTS.find((p) => p.slug === slug) ?? null;
}

/** Get products filtered by category slug. */
export function getProductsByCategory(categorySlug: string): Product[] {
  return PRODUCTS.filter((p) => p.categorySlug === categorySlug);
}

/** Get products filtered by category slug and manufacturer brand id. */
export function getProductsByCategoryAndBrand(
  categorySlug: string,
  brandId: string
): Product[] {
  return PRODUCTS.filter(
    (p) => p.categorySlug === categorySlug && p.brandId === brandId
  );
}

/** Get featured products (homepage showcase). */
export function getFeaturedProducts(): Product[] {
  return PRODUCTS.filter((p) => p.featured);
}

/** Related products: same category, excluding the given product. */
export function getRelatedProducts(product: Product, limit = 3): Product[] {
  return PRODUCTS.filter(
    (p) => p.categorySlug === product.categorySlug && p.id !== product.id
  ).slice(0, limit);
}
