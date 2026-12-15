/**
 * Local typed product catalog — Phase 1 source of truth.
 * All prices in EGP. All text bilingual (ar + en).
 * Never hardcode prices in UI components — always read from here via the adapter.
 */

import type { Product } from "@/types/commerce";

export const PRODUCTS: Product[] = [];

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
