import { NextResponse, type NextRequest } from "next/server";
import { getAdminGate } from "@/features/admin/guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Dashboard home rails (migration 0019): curated product order for
 * the home "new arrivals" / "best sellers" lists. Same gate as
 * /api/admin/products: getAdminGate() requires profiles.role='admin'
 * + aal2, RLS (can_manage_catalog) governs the write, no secret key.
 *
 * GET  -> { lists: { new_arrivals: slug[], best_sellers: slug[] } }
 *         or { lists: null, unavailable: true } while migration 0019
 *         is not applied yet (storefront stays automatic).
 * POST { listKey, slugs: string[] } replaces that list's order;
 *         an empty slugs array clears it back to automatic.
 */

const LIST_KEYS = ["new_arrivals", "best_sellers"] as const;
type ListKey = (typeof LIST_KEYS)[number];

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

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { data, error } = await auth.supabase
    .from("home_product_lists")
    .select("list_key,product_slug,sort_order")
    .eq("is_active", true)
    .order("sort_order");
  if (error) {
    // Table missing (migration 0019 not applied) is an expected state.
    return NextResponse.json({ lists: null, unavailable: true });
  }
  const lists: Record<ListKey, string[]> = {
    new_arrivals: [],
    best_sellers: [],
  };
  for (const row of data ?? []) {
    const key = row.list_key as ListKey;
    if (key in lists) lists[key].push(row.product_slug as string);
  }
  return NextResponse.json({ lists });
}

export async function POST(request: NextRequest) {
  if (badOrigin(request)) {
    return NextResponse.json({ error: "bad origin" }, { status: 403 });
  }
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { supabase } = auth;

  const body = (await request.json().catch(() => null)) as
    | { listKey?: string; slugs?: unknown }
    | null;
  const listKey = body?.listKey as ListKey | undefined;
  if (!listKey || !LIST_KEYS.includes(listKey) || !Array.isArray(body?.slugs)) {
    return NextResponse.json({ error: "invalid list" }, { status: 400 });
  }
  const slugs = [
    ...new Set(
      body.slugs.filter(
        (s): s is string => typeof s === "string" && s.trim().length > 0,
      ),
    ),
  ].slice(0, 24);

  // Replace the whole list: delete first so sort_order uniqueness
  // never collides with the previous order.
  const { error: deleteError } = await supabase
    .from("home_product_lists")
    .delete()
    .eq("list_key", listKey);
  if (deleteError) {
    return NextResponse.json(
      { error: `home_product_lists: ${deleteError.message}` },
      { status: 502 },
    );
  }
  if (slugs.length > 0) {
    const now = new Date().toISOString();
    const { error: insertError } = await supabase
      .from("home_product_lists")
      .insert(
        slugs.map((slug, i) => ({
          list_key: listKey,
          product_slug: slug,
          sort_order: i + 1,
          is_active: true,
          updated_at: now,
        })),
      );
    if (insertError) {
      return NextResponse.json(
        { error: `home_product_lists: ${insertError.message}` },
        { status: 502 },
      );
    }
  }
  return NextResponse.json({ ok: true, listKey, slugs });
}
