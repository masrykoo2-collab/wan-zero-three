import { NextResponse, type NextRequest } from "next/server";
import { PRODUCTS } from "@/lib/commerce/data/products";
import {
  IS_SUPABASE_CATALOG,
  searchSupabaseProducts,
} from "@/lib/supabase/catalog-server";
import type { Product } from "@/types/commerce";

/**
 * Storefront product search for the header search modal.
 *
 * GET ?q=<term>&locale=<ar|en>
 *   -> { results: [{ id, slug, name, price, image }] } (max 6;
 *      name is Arabic unless locale=en; price in EGP)
 *
 * When the Supabase catalog is live (CATALOG_SOURCE=supabase) results
 * come from searchSupabaseProducts (active products only, anon RLS);
 * otherwise the static PRODUCTS catalog is filtered on the server
 * with the same fields the modal used client-side. Empty q -> [].
 */

const LIMIT = 6;

function toResult(product: Product, locale: "ar" | "en") {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name[locale] ?? product.name.ar,
    price: product.price,
    image: product.image,
  };
}

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  const locale =
    request.nextUrl.searchParams.get("locale") === "en" ? "en" : "ar";
  if (!q) return NextResponse.json({ results: [] });

  if (IS_SUPABASE_CATALOG) {
    const products = await searchSupabaseProducts(q, LIMIT);
    return NextResponse.json({
      results: products.slice(0, LIMIT).map((p) => toResult(p, locale)),
    });
  }

  const term = q.toLowerCase();
  const results = PRODUCTS.filter((product) => {
    const fields = [
      product.name.ar,
      product.name.en,
      product.shortDescription.ar,
      product.shortDescription.en,
      product.sku,
      ...product.compatibility,
      ...Object.values(product.specs ?? {}).flatMap((spec) => [
        spec.ar,
        spec.en,
      ]),
    ].filter((value): value is string => typeof value === "string");
    return fields.some((value) => value.toLowerCase().includes(term));
  })
    .slice(0, LIMIT)
    .map((p) => toResult(p, locale));
  return NextResponse.json({ results });
}
