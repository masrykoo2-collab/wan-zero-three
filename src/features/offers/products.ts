import { connection } from "next/server";
import { PRODUCTS } from "@/lib/commerce/data/products";
import {
  IS_SUPABASE_CATALOG,
  listSupabaseProductsByCategory,
} from "@/lib/supabase/catalog-server";
import type { Product } from "@/types/commerce";
import { OFFER_CAMPAIGNS, type OfferSlug } from "./data";
import { USED_IPHONE_OFFER_PRODUCTS } from "./custom/used-iphones";

export const OFFER_PRODUCT_LIMIT = 24;

const ACCESSORY_WORDS = [
  "استراب",
  "strap",
  "جراب",
  "كفر",
  "case",
  "غطاء",
  "حماية",
  "protector",
  "شاحن ساعة",
  "watch charger",
];

function productText(product: Product): string {
  return `${product.name.ar} ${product.name.en} ${product.shortDescription.ar} ${product.shortDescription.en}`.toLowerCase();
}

function hasAny(text: string, words: string[]): boolean {
  return words.some((word) => text.includes(word));
}

/** Keeps each offer page to products that actually belong on that page. */
export function selectOfferProducts(slug: OfferSlug, products: Product[]): Product[] {
  if (slug === "used-iphones") return USED_IPHONE_OFFER_PRODUCTS;

  const selected = products.filter((product) => {
    if (product.price <= 0 || !product.image) return false;
    const text = productText(product);

    if (slug === "smart-watches") {
      return (
        product.categorySlug === "smart-watches" &&
        !hasAny(text, ACCESSORY_WORDS) &&
        hasAny(text, ["ساعة", "watch", "smartwatch"])
      );
    }

    if (slug === "earbuds") {
      return (
        product.categorySlug === "airpods-earbuds" &&
        !hasAny(text, ACCESSORY_WORDS) &&
        hasAny(text, ["سماعات", "إيربودز", "ايربودز", "earbuds", "airpods", "buds"])
      );
    }

    if (product.categorySlug === "lighting-photography") {
      return !hasAny(text, ["مصباح مكتبي", "desk lamp"]);
    }
    if (product.categorySlug === "holders") {
      return hasAny(text, [
        "حامل رقبة",
        "حامل صدر",
        "تتبع الوجه",
        "للكاميرا",
        "لترايبود",
        "neck mount",
        "chest mount",
        "face tracking",
        "tripod",
      ]);
    }
    return false;
  });

  const unique = Array.from(new Map(selected.map((product) => [product.slug, product])).values());
  return unique.slice(0, OFFER_PRODUCT_LIMIT);
}

export async function getOfferProducts(slug: OfferSlug): Promise<Product[]> {
  if (slug === "used-iphones") return USED_IPHONE_OFFER_PRODUCTS;

  const categorySlugs = OFFER_CAMPAIGNS[slug].categorySlugs;
  if (IS_SUPABASE_CATALOG) {
    await connection();
    const groups = await Promise.all(
      categorySlugs.map((categorySlug) => listSupabaseProductsByCategory(categorySlug, 500)),
    );
    const live = selectOfferProducts(slug, groups.flat());
    if (live.length > 0) return live;
  }

  return selectOfferProducts(
    slug,
    PRODUCTS.filter((product) => categorySlugs.includes(product.categorySlug)),
  );
}
