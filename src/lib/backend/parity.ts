/**
 * Catalog parity check (Phase 4, Step 4): compares the files-source
 * product list against the db-source product list field by field.
 * Used by catalog.test.ts and printable as a table for the proof doc.
 *
 * Parity fields (Phase 4 exit gate): count, slug, price, category,
 * brand, primary image, gallery, in-stock visibility — plus name,
 * descriptions, sku, isNew, review cover, specs and variant identity
 * so silent content drift is caught too.
 *
 * Step 4b (migration 0002) extended parity to the formerly-gapped
 * fields: compatibility, featured, specs KEY ORDER (PDP display
 * order), variant sortOrder/sku/colorHex. Category/brand parity
 * (coming-soon visibility, registry metadata) is asserted in
 * catalog.test.ts.
 */
import type { CatalogProduct } from './catalog';

export interface ParityIssue {
  slug: string;
  field: string;
  files: unknown;
  db: unknown;
}

export interface ParityResult {
  filesCount: number;
  dbCount: number;
  matched: number;
  issues: ParityIssue[];
  ok: boolean;
}

// Canonical deep equality: object key order is ignored for CONTENT
// comparison (jsonb does not preserve it); specs display order is
// checked separately via Object.keys sequence (specs_order, 0002).
const canonical = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(canonical)
    : v && typeof v === 'object'
      ? Object.fromEntries(
          Object.entries(v as Record<string, unknown>)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, val]) => [k, canonical(val)]),
        )
      : v;
const eq = (a: unknown, b: unknown) =>
  JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

export function compareCatalogs(
  filesProducts: CatalogProduct[],
  dbProducts: CatalogProduct[],
): ParityResult {
  const issues: ParityIssue[] = [];
  const dbBySlug = new Map(dbProducts.map((p) => [p.slug, p]));
  let matched = 0;

  for (const f of filesProducts) {
    const d = dbBySlug.get(f.slug);
    if (!d) {
      issues.push({ slug: f.slug, field: 'presence', files: 'present', db: 'missing' });
      continue;
    }
    const before = issues.length;
    const check = (field: string, a: unknown, b: unknown) => {
      if (!eq(a, b)) issues.push({ slug: f.slug, field, files: a, db: b });
    };
    check('id', f.id, d.id);
    check('name', f.name, d.name);
    check('shortDescription', f.shortDescription, d.shortDescription);
    check('longDescription', f.longDescription, d.longDescription);
    check('categorySlug', f.categorySlug, d.categorySlug);
    check('brandId', f.brandId ?? null, d.brandId ?? null);
    check('price', f.price, d.price);
    check('image', f.image, d.image);
    check('gallery', f.gallery, d.gallery);
    check('inStock', f.inStock, d.inStock);
    check('purchasable', f.purchasable, d.purchasable);
    check('sku', f.sku ?? null, d.sku ?? null);
    check('compatibility', f.compatibility, d.compatibility);
    check('isNew', f.isNew, d.isNew);
    check('featured', f.featured, d.featured);
    check('addedAt', f.addedAt, d.addedAt);
    check('reviewCoverImage', f.reviewCoverImage ?? null, d.reviewCoverImage ?? null);
    check('youtubeVideoUrl', f.youtubeVideoUrl ?? null, d.youtubeVideoUrl ?? null);
    check('specs', f.specs, d.specs);
    check('specsOrder', Object.keys(f.specs), Object.keys(d.specs));
    check(
      'variants',
      f.variants.map((v) => [v.id, v.label, v.price, v.inStock, v.purchasable, v.sortOrder, v.sku ?? null, v.colorHex ?? null]),
      d.variants.map((v) => [v.id, v.label, v.price, v.inStock, v.purchasable, v.sortOrder, v.sku ?? null, v.colorHex ?? null]),
    );
    if (issues.length === before) matched++;
  }
  for (const d of dbProducts) {
    if (!filesProducts.some((f) => f.slug === d.slug)) {
      issues.push({ slug: d.slug, field: 'presence', files: 'missing', db: 'present' });
    }
  }

  return {
    filesCount: filesProducts.length,
    dbCount: dbProducts.length,
    matched,
    issues,
    ok: issues.length === 0 && filesProducts.length === dbProducts.length,
  };
}

export function formatParityTable(result: ParityResult): string {
  const lines = [
    `files=${result.filesCount} db=${result.dbCount} matched=${result.matched} issues=${result.issues.length}`,
  ];
  for (const issue of result.issues) {
    lines.push(
      `  MISMATCH ${issue.slug} ${issue.field}: files=${JSON.stringify(issue.files)} db=${JSON.stringify(issue.db)}`,
    );
  }
  lines.push(result.ok ? 'PARITY OK' : 'PARITY FAILED');
  return lines.join('\n');
}
