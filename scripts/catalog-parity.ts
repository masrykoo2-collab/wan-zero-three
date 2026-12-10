/**
 * Catalog parity check: files source vs db source, field by field.
 * Usage: DATABASE_URL=postgresql://... npm run catalog:parity
 * Exit 0 = parity OK, 1 = mismatch, 2 = DATABASE_URL missing.
 * Read-only; safe against the DEV project.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { PRODUCTS } from "../src/lib/commerce/data/products";
import { BROWSE_CATEGORIES } from "../src/lib/commerce/data/categories";
import { BRANDS } from "../src/lib/commerce/data/brands";
import * as schema from "../src/lib/backend/schema";
import { createCatalogReader } from "../src/lib/backend/catalog";
import { compareCatalogs, formatParityTable } from "../src/lib/backend/parity";

async function main() {
  const url = process.env.DATABASE_URL ?? "";
  if (!url || url.includes("REPLACE_ME")) {
    console.error(
      "DATABASE_URL is not set (or still a placeholder). " +
        "Point it at the DEV project / local harness and re-run.",
    );
    process.exit(2);
  }
  const client = postgres(url, {
    prepare: false,
    max: 1,
    ssl: url.includes("supabase.co") ? "require" : undefined,
  });
  try {
    const db = drizzle(client, { schema });
    const files = createCatalogReader({
      source: "files",
      fileCatalog: {
        products: PRODUCTS,
        categories: BROWSE_CATEGORIES,
        brands: BRANDS,
      },
    });
    const fromDb = createCatalogReader({ source: "db", db });
    const [filesProducts, dbProducts] = await Promise.all([
      files.getProducts(),
      fromDb.getProducts(),
    ]);
    const result = compareCatalogs(filesProducts, dbProducts);
    console.log(formatParityTable(result));
    process.exit(result.ok ? 0 : 1);
  } finally {
    await client.end({ timeout: 5 });
  }
}

void main();
