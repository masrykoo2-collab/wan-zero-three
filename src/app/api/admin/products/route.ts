import { NextResponse, type NextRequest } from "next/server";
import { getAdminGate } from "@/features/admin/guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Dashboard product writes (DEV/preview phase).
 *
 * Runs server-side with the admin's own session cookies because the
 * browser cannot always reach supabase.co directly. Authorization is
 * double: getAdminGate() requires profiles.role='admin' + aal2, and
 * RLS (can_manage_catalog) governs the actual write. No secret key or
 * DATABASE_URL is used. Image data URLs are rejected here: originals
 * must go to R2 first (see /api/admin/upload) and only http(s) URLs
 * are stored, so nothing is compressed or inlined into the database.
 */

interface ProductPayload {
  id: string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  inStock: boolean;
  description: string;
  video: string;
  featured: boolean;
  bestSeller: boolean;
  image: string;
  imagesList: string[];
  videoCoverMobile: string;
  videoCoverDesktop: string;
  variants?: Array<{
    id?: string;
    labelAr: string;
    labelEn?: string;
    priceOverride?: number | null;
    stock?: number;
    colorHex?: string;
    isActive?: boolean;
  }>;
  /** [المميزات, المواصفات, الاستخدامات], index = sort_order-1 (1, 2, 3). */
  descriptionBlocks?: Array<{
    bodyAr?: string;
    bodyEn?: string;
    imageUrl?: string;
  }>;
}

function badOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  return Boolean(origin && new URL(origin).host !== request.nextUrl.host);
}

async function requireAdmin() {
  const gate = await getAdminGate();
  if (gate.state === "unconfigured") {
    return { response: NextResponse.json({ unconfigured: true }, { status: 503 }) };
  }
  if (gate.state === "signed-out") {
    return { response: NextResponse.json({ error: "signed-out" }, { status: 401 }) };
  }
  if (gate.state !== "ok") {
    return { response: NextResponse.json({ error: gate.state }, { status: 403 }) };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { response: NextResponse.json({ unconfigured: true }, { status: 503 }) };
  }
  return { supabase };
}

const isHttpUrl = (v: unknown): v is string =>
  typeof v === "string" && /^https?:\/\//.test(v);

/** Live variant rows for one product, so the dashboard form edits the
 *  DB truth (stock/price/color per variant), not the static catalog. */
export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const productId = request.nextUrl.searchParams.get("productId");
  if (!productId) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }
  const { data, error } = await auth.supabase
    .from("product_variants")
    .select("id,label_ar,label_en,price_override,stock_on_hand,color_hex,is_active,sort_order")
    .eq("product_id", productId)
    .order("sort_order");
  if (error) {
    return NextResponse.json(
      { error: `product_variants: ${error.message}` },
      { status: 502 },
    );
  }
  // Description blocks (migration 0019). Missing table / no slug =>
  // blocks: null, the form keeps its empty slots; never an error here.
  const slug = request.nextUrl.searchParams.get("slug");
  let blocks: Array<{ bodyAr: string; bodyEn: string; imageUrl: string }> | null =
    null;
  if (slug) {
    const { data: blockRows, error: blocksError } = await auth.supabase
      .from("product_description_blocks")
      .select("sort_order,body_ar,body_en,image_url")
      .eq("product_slug", slug)
      .order("sort_order");
    if (!blocksError && blockRows) {
      blocks = [1, 2, 3].map((sortOrder) => {
        const row = blockRows.find((r) => Number(r.sort_order) === sortOrder);
        return {
          bodyAr: (row?.body_ar as string | null) ?? "",
          bodyEn: (row?.body_en as string | null) ?? "",
          imageUrl: (row?.image_url as string | null) ?? "",
        };
      });
    }
  }
  return NextResponse.json({
    blocks,
    variants: (data ?? []).map((v) => ({
      id: v.id,
      labelAr: v.label_ar ?? "",
      labelEn: v.label_en ?? "",
      priceOverride:
        v.price_override === null ? null : Number(v.price_override),
      stock: Number(v.stock_on_hand) || 0,
      colorHex: v.color_hex ?? "",
      isActive: Boolean(v.is_active),
    })),
  });
}

export async function POST(request: NextRequest) {
  if (badOrigin(request)) {
    return NextResponse.json({ error: "bad origin" }, { status: 403 });
  }
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { supabase } = auth;

  const body = (await request.json().catch(() => null)) as
    | { action?: string; product?: ProductPayload }
    | null;
  const p = body?.product;
  if (!p || !p.id || !p.slug || !p.name?.trim() || !(p.price > 0)) {
    return NextResponse.json({ error: "invalid product" }, { status: 400 });
  }

  const isNew = p.id.startsWith("local-");
  const id = isNew ? p.slug : p.id;
  const row = {
    id,
    slug: p.slug,
    category_slug: p.category || null,
    brand_slug: p.brand || null,
    name_ar: p.name.trim(),
    name_en: p.name.trim(),
    short_description_ar: p.description || null,
    long_description_ar: p.description || null,
    price: p.price,
    youtube_video_url: isHttpUrl(p.video) ? p.video : null,
    featured: Boolean(p.featured),
    is_best_seller: Boolean(p.bestSeller),
    video_cover_mobile_url: isHttpUrl(p.videoCoverMobile)
      ? p.videoCoverMobile
      : null,
    video_cover_desktop_url: isHttpUrl(p.videoCoverDesktop)
      ? p.videoCoverDesktop
      : null,
    is_active: true,
    updated_at: new Date().toISOString(),
  };

  const { error: productError } = await supabase
    .from("products")
    .upsert(row, { onConflict: "id" });
  if (productError) {
    return NextResponse.json(
      { error: `products: ${productError.message}` },
      { status: 502 },
    );
  }

  // Variants (size/color) from the dashboard form go to the existing
  // product_variants table; the storefront reads them through
  // public_product_variants, so a saved variant is selectable on the
  // product page immediately. No variants in the payload (or an empty
  // list) keeps the old behaviour: one default variant carries the
  // product price + availability.
  const formVariants = (p.variants ?? []).filter((v) => v.labelAr?.trim());
  if (formVariants.length > 0) {
    const { data: existingRows } = await supabase
      .from("product_variants")
      .select("id,reserved_quantity")
      .eq("product_id", id);
    const reservedById = new Map(
      (existingRows ?? []).map((r) => [r.id as string, Number(r.reserved_quantity) || 0]),
    );
    const slugPart = (v: (typeof formVariants)[number], i: number) =>
      (v.labelEn || v.labelAr)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `v${i + 1}`;
    const usedIds = new Set<string>();
    const rows = formVariants.map((v, i) => {
      // Keep a real DB id; namespace anything else (static-catalog ids
      // like "black" would collide across products on the PK).
      let variantId =
        v.id && reservedById.has(v.id) ? v.id : `${id}-${slugPart(v, i)}`;
      while (usedIds.has(variantId)) variantId = `${variantId}-${i + 1}`;
      usedIds.add(variantId);
      const stock = Math.max(0, Math.floor(Number(v.stock) || 0));
      return {
        id: variantId,
        product_id: id,
        label_ar: v.labelAr.trim(),
        label_en: v.labelEn?.trim() || v.labelAr.trim(),
        price_override:
          v.priceOverride === null || v.priceOverride === undefined || !(Number(v.priceOverride) > 0)
            ? null
            : Number(v.priceOverride),
        // Never below what is already reserved (DB check constraint).
        stock_on_hand: Math.max(stock, reservedById.get(variantId) ?? 0),
        color_hex:
          v.colorHex && /^#[0-9a-fA-F]{6}$/.test(v.colorHex.trim())
            ? v.colorHex.trim()
            : null,
        sort_order: i,
        is_active: v.isActive !== false,
        updated_at: new Date().toISOString(),
      };
    });
    const { error: variantsError } = await supabase
      .from("product_variants")
      .upsert(rows, { onConflict: "id" });
    if (variantsError) {
      return NextResponse.json(
        { error: `product_variants: ${variantsError.message}` },
        { status: 502 },
      );
    }
    // Rows the form no longer lists are hidden, not deleted, so past
    // orders keep their variant reference.
    const removedIds = [...reservedById.keys()].filter((x) => !usedIds.has(x));
    if (removedIds.length > 0) {
      await supabase
        .from("product_variants")
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .in("id", removedIds);
    }
  } else {
    // Default variant carries price + availability for the storefront view.
    const variantId = `${id}-default`;
    const { data: existingVariant } = await supabase
      .from("product_variants")
      .select("id,stock_on_hand")
      .eq("product_id", id)
      .order("sort_order")
      .limit(1)
      .maybeSingle();
    const variantRow: Record<string, string | number | boolean> = existingVariant
      ? {
          id: existingVariant.id as string,
          product_id: id,
          price_override: p.price,
          stock_on_hand: p.inStock
            ? Math.max(1, Number(existingVariant.stock_on_hand) || 0)
            : 0,
          is_active: true,
          updated_at: new Date().toISOString(),
        }
      : {
          id: variantId,
          product_id: id,
          label_ar: "الافتراضي",
          label_en: "Default",
          price_override: p.price,
          stock_on_hand: p.inStock ? 5 : 0,
          is_active: true,
        };
    const { error: variantError } = await supabase
      .from("product_variants")
      .upsert(variantRow, { onConflict: "id" });
    if (variantError) {
      return NextResponse.json(
        { error: `product_variants: ${variantError.message}` },
        { status: 502 },
      );
    }
  }

  // Images: only stored http(s) URLs (R2 originals). Data URLs from the
  // local form are skipped and reported, never inlined or compressed.
  const urls = [...new Set([p.image, ...(p.imagesList ?? [])])].filter(
    isHttpUrl,
  );
  const skippedDataUrls = [p.image, ...(p.imagesList ?? [])].filter(
    (u) => typeof u === "string" && u.startsWith("data:"),
  ).length;
  if (urls.length > 0) {
    await supabase.from("product_images").delete().eq("product_id", id);
    const { error: imageError } = await supabase.from("product_images").insert(
      urls.map((url, i) => ({
        product_id: id,
        url,
        is_primary: url === p.image || i === 0,
        sort_order: i,
        status: "confirmed",
      })),
    );
    if (imageError) {
      return NextResponse.json(
        { error: `product_images: ${imageError.message}` },
        { status: 502 },
      );
    }
  }

  // المميزات (sort 1) + المواصفات (sort 2) + الاستخدامات (sort 3):
  // emptied slots delete. Only http(s) image URLs are stored (R2
  // originals, uploaded by the dashboard first). If the table does
  // not exist yet the product save still succeeds and the response
  // carries blocksWarning so the dashboard can say so plainly.
  let blocksWarning: string | undefined;
  if (Array.isArray(p.descriptionBlocks)) {
    const slots = p.descriptionBlocks.slice(0, 3).map((b, i) => ({
      sort_order: i + 1,
      body_ar: b.bodyAr?.trim() || null,
      body_en: b.bodyEn?.trim() || null,
      image_url: isHttpUrl(b.imageUrl) ? b.imageUrl : null,
    }));
    const filled = slots.filter((s) => s.body_ar || s.body_en || s.image_url);
    const emptied = slots
      .filter((s) => !s.body_ar && !s.body_en && !s.image_url)
      .map((s) => s.sort_order);
    const now = new Date().toISOString();
    if (filled.length > 0) {
      const { error: blocksError } = await supabase
        .from("product_description_blocks")
        .upsert(
          filled.map((s) => ({
            product_slug: p.slug,
            ...s,
            is_active: true,
            updated_at: now,
          })),
          { onConflict: "product_slug,sort_order" },
        );
      if (blocksError) blocksWarning = `product_description_blocks: ${blocksError.message}`;
    }
    if (!blocksWarning && emptied.length > 0) {
      const { error: blocksError } = await supabase
        .from("product_description_blocks")
        .delete()
        .eq("product_slug", p.slug)
        .in("sort_order", emptied);
      if (blocksError) blocksWarning = `product_description_blocks: ${blocksError.message}`;
    }
  }

  return NextResponse.json({
    ok: true,
    id,
    slug: p.slug,
    skippedDataUrls,
    ...(blocksWarning ? { blocksWarning } : {}),
  });
}

export async function DELETE(request: NextRequest) {
  if (badOrigin(request)) {
    return NextResponse.json({ error: "bad origin" }, { status: 403 });
  }
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { supabase } = auth;

  const body = (await request.json().catch(() => null)) as
    | { id?: string }
    | null;
  if (!body?.id) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }
  // Soft delete: hide from storefront (is_active=false) so orders/history
  // stay intact; anon RLS already hides inactive products.
  const { error } = await supabase
    .from("products")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("id", body.id);
  if (error) {
    return NextResponse.json(
      { error: `products: ${error.message}` },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true, id: body.id, hidden: true });
}
