/**
 * Catalog read service for the storefront (Phase 5 integration).
 *
 * CATALOG_SOURCE=files (default, safe) — the current TypeScript
 * catalog, exactly as before. CATALOG_SOURCE=db — the proven Phase 4
 * catalog reader over the public views (anon role, RLS-governed,
 * in_stock boolean only, never quantities).
 *
 * Output is mapped to the existing Product type so components do not
 * change. Flipping the flag back to "files" is the rollback path.
 *
 * SERVER ONLY (db path needs DATABASE_URL).
 */
import { PRODUCTS } from "@/lib/commerce/data/products";
import { BROWSE_CATEGORIES } from "@/lib/commerce/data/categories";
import { BRANDS } from "@/lib/commerce/data/brands";
import type { CompatibilityTag, Product } from "@/types/commerce";
import {
  createCatalogReader,
  resolveCatalogSource,
  type CatalogProduct,
} from "./catalog";
import { getDb } from "./db";

export { resolveCatalogSource };

function toProduct(p: CatalogProduct): Product {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    shortDescription: p.shortDescription,
    longDescription: p.longDescription,
    categorySlug: p.categorySlug,
    ...(p.brandId ? { brandId: p.brandId } : {}),
    image: p.image,
    gallery: p.gallery,
    compatibility: p.compatibility as CompatibilityTag[],
    variants: p.variants.map((v) => ({
      id: v.id,
      label: v.label,
      ...(v.colorHex ? { colorHex: v.colorHex } : {}),
      inStock: v.inStock,
      price: v.price,
    })),
    price: p.price,
    inStock: p.inStock,
    ...(p.sku ? { sku: p.sku } : {}),
    ...(p.featured ? { featured: true } : {}),
    ...(p.youtubeVideoUrl ? { youtubeVideoUrl: p.youtubeVideoUrl } : {}),
    ...(p.reviewCoverImage ? { reviewCoverImage: p.reviewCoverImage } : {}),
    ...(p.isNew ? { isNew: true } : {}),
    addedAt: p.addedAt,
    specs: p.specs,
  };
}

function reader() {
  const source = resolveCatalogSource();
  return createCatalogReader(
    source === "db"
      ? { source, db: getDb() }
      : {
          source,
          fileCatalog: {
            products: PRODUCTS,
            categories: BROWSE_CATEGORIES,
            brands: BRANDS,
          },
        },
  );
}

export async function listCatalogProducts(): Promise<Product[]> {
  const products = await reader().getProducts();
  return products.map(toProduct);
}

export async function getCatalogProductBySlug(
  slug: string,
): Promise<Product | null> {
  const product = await reader().getProductBySlug(slug);
  return product ? toProduct(product) : null;
}

export async function getRelatedCatalogProducts(
  product: Product,
  limit = 3,
): Promise<Product[]> {
  const all = await listCatalogProducts();
  return all
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, limit);
}
