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

  return NextResponse.json({ ok: true, id, slug: p.slug, skippedDataUrls });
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
