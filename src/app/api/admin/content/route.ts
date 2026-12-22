import { NextResponse, type NextRequest } from "next/server";
import { getAdminGate } from "@/features/admin/guard";
import { PUBLIC_SETTING_KEYS } from "@/lib/supabase/content-server";
import {
  createSupabaseServerClient,
  getVerifiedClaims,
} from "@/lib/supabase/server";

/**
 * Dashboard content reads/writes (policies, SEO, settings, identity,
 * banners, categories, brands, product video) with the admin's own
 * session cookies, same gate as /api/admin/products: getAdminGate()
 * requires profiles.role='admin' + aal2, and RLS governs the actual
 * read/write (store_settings + orders writes need migration 0006).
 * No secret key or DATABASE_URL is used.
 *
 * GET  -> { policies, seo, settings, banners, categories, brands }
 *         policies/banners/categories/brands: full table rows;
 *         seo: the seo_settings row (id=1) or null;
 *         settings: { [store_settings.key]: value } for every key
 *         (identity lives here too: store_name, logo_url,
 *         primary_color, accent_color).
 * POST { section, data } with section one of:
 *   "policies"     data: { [key]: body_ar } | [{ key, title_ar?,
 *                  title_en?, body_ar?, body_en?, is_published? }]
 *                  key in returns|shipping|privacy|terms
 *   "seo"          data: { title?, description?, keywords? (string |
 *                  string[]), ogImage? } or DB names (title_ar,
 *                  title_en, description_ar, description_en,
 *                  og_image_url); only sent fields change
 *   "settings"     data: { [key]: string | number } — canonical keys
 *                  (PUBLIC_SETTING_KEYS) or dashboard aliases
 *                  (whatsapp, shipping, freeFrom, youtube, instagram,
 *                  facebook, tiktok); stored as text
 *   "identity"     data: { storeName?, logo?, primary?, accent? } or
 *                  canonical keys; logo must be an http(s) URL (R2),
 *                  data: URLs are rejected, never inlined
 *   "banner"       data: { id? (uuid; absent = insert), placement?,
 *                  title_ar?/title?, title_en?, subtitle_ar?,
 *                  subtitle_en?, image_url?/image?, mobile_image_url?,
 *                  href? (http(s) or /path), sort_order?, is_active?,
 *                  starts_at?, ends_at? }
 *   "bannerDelete" data: { id }
 *   "category"     data: { slug, name_ar, name_en?, is_active?,
 *                  sort_order?, description_ar?, description_en?,
 *                  image_url?, coming_soon? } (upsert on slug)
 *   "brand"        data: same + logo_url? instead of image_url?
 *   "video"        data: { productId, url } — YouTube URL, "" clears
 * Success: { ok: true, section, ...saved row(s) }.
 * Errors:  { error: string } — 400 invalid input, 401 signed-out,
 *          403 bad origin / not admin+aal2, 404 missing row,
 *          502 database error, 503 unconfigured.
 */

type Row = Record<string, unknown>;

class InputError extends Error {}

function badOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== request.nextUrl.host;
  } catch {
    return true;
  }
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
  const claims = await getVerifiedClaims();
  const userId = typeof claims?.sub === "string" ? claims.sub : null;
  return { supabase, userId };
}

type Supabase = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;

const isRecord = (v: unknown): v is Row =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function fail(message: string): never {
  throw new InputError(message);
}

/** Optional trimmed string; undefined = field absent. */
function optStr(data: Row, field: string): string | undefined {
  const v = data[field];
  if (v === undefined) return undefined;
  if (typeof v !== "string") fail(`${field} must be a string`);
  return v.trim();
}

function optBool(data: Row, field: string): boolean | undefined {
  const v = data[field];
  if (v === undefined) return undefined;
  if (typeof v !== "boolean") fail(`${field} must be a boolean`);
  return v;
}

function optInt(data: Row, field: string): number | undefined {
  const v = data[field];
  if (v === undefined) return undefined;
  if (typeof v !== "number" || !Number.isInteger(v)) {
    fail(`${field} must be an integer`);
  }
  return v;
}

/** http(s) URL or null when empty/absent; anything else is rejected. */
function optHttpUrl(data: Row, field: string): string | null | undefined {
  const v = optStr(data, field);
  if (v === undefined) return undefined;
  if (v === "") return null;
  let url: URL;
  try {
    url = new URL(v);
  } catch {
    fail(`${field} must be an http(s) URL`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    fail(`${field} must be an http(s) URL (upload the file first, e.g. R2)`);
  }
  return v;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function dbError(table: string, message: string) {
  return NextResponse.json({ error: `${table}: ${message}` }, { status: 502 });
}

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { supabase } = auth;

  const [policies, seo, settings, banners, categories, brands] =
    await Promise.all([
      supabase.from("store_policies").select("*").order("key"),
      supabase.from("seo_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("store_settings").select("key,value,updated_at").order("key"),
      supabase
        .from("banners")
        .select("*")
        .order("sort_order")
        .order("created_at"),
      supabase
        .from("categories")
        .select(
          "slug,name_ar,name_en,description_ar,description_en,image_url,banner_image_url,icon,coming_soon,sort_order,is_active,created_at,updated_at",
        )
        .order("sort_order")
        .order("slug"),
      supabase
        .from("brands")
        .select(
          "slug,name_ar,name_en,logo_url,tagline_ar,tagline_en,description_ar,description_en,banner_image_url,accent_color,coming_soon,sort_order,is_active,created_at,updated_at",
        )
        .order("sort_order")
        .order("slug"),
    ]);

  for (const [table, result] of [
    ["store_policies", policies],
    ["seo_settings", seo],
    ["store_settings", settings],
    ["banners", banners],
    ["categories", categories],
    ["brands", brands],
  ] as const) {
    if (result.error) return dbError(table, result.error.message);
  }

  const settingsMap: Record<string, string> = {};
  for (const row of settings.data ?? []) {
    settingsMap[row.key as string] = row.value as string;
  }

  return NextResponse.json({
    policies: policies.data ?? [],
    seo: seo.data ?? null,
    settings: settingsMap,
    banners: banners.data ?? [],
    categories: categories.data ?? [],
    brands: brands.data ?? [],
  });
}

// ---------------------------------------------------------------------------
// POST sections
// ---------------------------------------------------------------------------

const POLICY_TITLES: Record<string, { ar: string; en: string }> = {
  returns: { ar: "سياسة الاسترجاع", en: "Returns" },
  shipping: { ar: "سياسة الشحن", en: "Shipping" },
  privacy: { ar: "الخصوصية", en: "Privacy" },
  terms: { ar: "الشروط", en: "Terms" },
};

async function savePolicies(supabase: Supabase, userId: string | null, data: unknown) {
  const entries: { key: string; fields: Row }[] = [];
  if (Array.isArray(data)) {
    for (const item of data) {
      if (!isRecord(item) || typeof item.key !== "string") {
        fail("policies array items need a key");
      }
      entries.push({ key: item.key, fields: item });
    }
  } else if (isRecord(data) && typeof data.key === "string") {
    entries.push({ key: data.key, fields: data });
  } else if (isRecord(data)) {
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === "string") entries.push({ key, fields: { body_ar: value } });
      else if (isRecord(value)) entries.push({ key, fields: value });
      else fail(`policies.${key} must be a string or an object`);
    }
  } else {
    fail("policies data must be an object or an array");
  }
  if (entries.length === 0) fail("policies data is empty");
  for (const { key } of entries) {
    if (!(key in POLICY_TITLES)) {
      fail(`unknown policy key "${key}" (returns|shipping|privacy|terms)`);
    }
  }

  // Merge over existing rows so a body-only save keeps titles/body_en.
  const { data: existing, error: readError } = await supabase
    .from("store_policies")
    .select("*")
    .in("key", entries.map((e) => e.key));
  if (readError) return dbError("store_policies", readError.message);
  const byKey = new Map((existing ?? []).map((r) => [r.key as string, r]));

  const now = new Date().toISOString();
  const rows = entries.map(({ key, fields }) => {
    const prev = byKey.get(key);
    return {
      key,
      title_ar: optStr(fields, "title_ar") || prev?.title_ar || POLICY_TITLES[key].ar,
      title_en: optStr(fields, "title_en") || prev?.title_en || POLICY_TITLES[key].en,
      body_ar: optStr(fields, "body_ar") ?? prev?.body_ar ?? "",
      body_en: optStr(fields, "body_en") ?? prev?.body_en ?? "",
      is_published: optBool(fields, "is_published") ?? prev?.is_published ?? true,
      updated_by: userId,
      updated_at: now,
    };
  });

  const { data: saved, error } = await supabase
    .from("store_policies")
    .upsert(rows, { onConflict: "key" })
    .select("*");
  if (error) return dbError("store_policies", error.message);
  return NextResponse.json({ ok: true, section: "policies", policies: saved ?? [] });
}

async function saveSeo(supabase: Supabase, userId: string | null, data: unknown) {
  if (!isRecord(data)) fail("seo data must be an object");
  const row: Row = { id: 1, updated_by: userId, updated_at: new Date().toISOString() };
  const titleAr = optStr(data, "title_ar") ?? optStr(data, "title");
  const titleEn = optStr(data, "title_en");
  const descAr = optStr(data, "description_ar") ?? optStr(data, "description");
  const descEn = optStr(data, "description_en");
  if (titleAr !== undefined) row.title_ar = titleAr || null;
  if (titleEn !== undefined) row.title_en = titleEn || null;
  if (descAr !== undefined) row.description_ar = descAr || null;
  if (descEn !== undefined) row.description_en = descEn || null;
  if (data.keywords !== undefined) {
    const raw = data.keywords;
    const list =
      typeof raw === "string"
        ? raw.split(/[،,]/)
        : Array.isArray(raw) && raw.every((k) => typeof k === "string")
          ? raw
          : fail("keywords must be a string or an array of strings");
    row.keywords = list.map((k) => k.trim()).filter(Boolean);
  }
  const og = optHttpUrl(data, "og_image_url") ?? optHttpUrl(data, "ogImage");
  if (og !== undefined) row.og_image_url = og;
  if (Object.keys(row).length <= 3) fail("seo data is empty");

  const { data: saved, error } = await supabase
    .from("seo_settings")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .single();
  if (error) return dbError("seo_settings", error.message);
  return NextResponse.json({ ok: true, section: "seo", seo: saved });
}

const SETTING_ALIASES: Record<string, string> = {
  whatsapp: "whatsapp_number",
  shipping: "shipping_cost",
  freeFrom: "free_shipping_threshold",
  youtube: "youtube_url",
  instagram: "instagram_url",
  facebook: "facebook_url",
  tiktok: "tiktok_url",
  storeName: "store_name",
  logo: "logo_url",
  primary: "primary_color",
  accent: "accent_color",
};

const IDENTITY_KEYS = ["store_name", "logo_url", "primary_color", "accent_color"];

async function saveSettings(
  supabase: Supabase,
  userId: string | null,
  section: "settings" | "identity",
  data: unknown,
) {
  if (!isRecord(data)) fail(`${section} data must be an object`);
  const allowed =
    section === "identity" ? IDENTITY_KEYS : [...PUBLIC_SETTING_KEYS];
  const now = new Date().toISOString();
  const rows: Row[] = [];

  for (const [rawKey, rawValue] of Object.entries(data)) {
    const key = SETTING_ALIASES[rawKey] ?? rawKey;
    if (!allowed.includes(key)) {
      fail(`unknown ${section} key "${rawKey}" (allowed: ${allowed.join(", ")})`);
    }
    if (typeof rawValue !== "string" && typeof rawValue !== "number") {
      fail(`${rawKey} must be a string or a number`);
    }
    const value = String(rawValue).trim();

    if (["shipping_cost", "free_shipping_threshold", "reservation_ttl_hours"].includes(key)) {
      const n = Number(value);
      if (!Number.isFinite(n) || n < 0) fail(`${rawKey} must be a number >= 0`);
    } else if (key === "whatsapp_number") {
      if (!/^\d{8,15}$/.test(value)) {
        fail("whatsapp must be 8-15 digits, country code included, no + or spaces");
      }
    } else if (key.endsWith("_url")) {
      if (value !== "") optHttpUrl({ [rawKey]: value }, rawKey);
    } else if (key.endsWith("_color")) {
      if (value !== "" && !/^#[0-9a-f]{6}$/i.test(value)) {
        fail(`${rawKey} must be a #rrggbb color`);
      }
    } else if (key === "store_name" && value === "") {
      fail("storeName must not be empty");
    }
    rows.push({ key, value, updated_by: userId, updated_at: now });
  }
  if (rows.length === 0) fail(`${section} data is empty`);

  const { data: saved, error } = await supabase
    .from("store_settings")
    .upsert(rows, { onConflict: "key" })
    .select("key,value");
  if (error) return dbError("store_settings", error.message);
  const settings: Record<string, string> = {};
  for (const row of saved ?? []) settings[row.key as string] = row.value as string;
  return NextResponse.json({ ok: true, section, settings });
}

async function saveBanner(supabase: Supabase, data: unknown) {
  if (!isRecord(data)) fail("banner data must be an object");
  const row: Row = { updated_at: new Date().toISOString() };

  const id = optStr(data, "id");
  if (id) {
    if (!UUID_RE.test(id)) fail("banner id must be a uuid (omit it to insert)");
    row.id = id;
  }
  const placement = optStr(data, "placement");
  if (placement !== undefined) {
    if (!SLUG_RE.test(placement)) fail("placement must be a slug like hero or offers");
    row.placement = placement;
  }
  const titleAr = optStr(data, "title_ar") ?? optStr(data, "title");
  if (titleAr !== undefined) row.title_ar = titleAr || null;
  for (const field of ["title_en", "subtitle_ar", "subtitle_en"] as const) {
    const v = optStr(data, field);
    if (v !== undefined) row[field] = v || null;
  }
  const image = optHttpUrl(data, "image_url") ?? optHttpUrl(data, "image");
  if (image !== undefined) row.image_url = image;
  const mobileImage = optHttpUrl(data, "mobile_image_url");
  if (mobileImage !== undefined) row.mobile_image_url = mobileImage;
  const href = optStr(data, "href");
  if (href !== undefined) {
    if (href !== "" && !href.startsWith("/")) optHttpUrl({ href }, "href");
    row.href = href || null;
  }
  const sortOrder = optInt(data, "sort_order");
  if (sortOrder !== undefined) row.sort_order = sortOrder;
  const isActive = optBool(data, "is_active") ?? optBool(data, "enabled");
  if (isActive !== undefined) row.is_active = isActive;
  for (const field of ["starts_at", "ends_at"] as const) {
    const v = optStr(data, field);
    if (v !== undefined) {
      if (v !== "" && Number.isNaN(Date.parse(v))) fail(`${field} must be an ISO date`);
      row[field] = v || null;
    }
  }
  if (!id && !row.title_ar && !row.image_url) {
    fail("a new banner needs at least a title_ar or an image_url");
  }

  const query = id
    ? supabase.from("banners").upsert(row, { onConflict: "id" })
    : supabase.from("banners").insert(row);
  const { data: saved, error } = await query.select("*").single();
  if (error) return dbError("banners", error.message);
  return NextResponse.json({ ok: true, section: "banner", banner: saved });
}

async function deleteBanner(supabase: Supabase, data: unknown) {
  if (!isRecord(data)) fail("bannerDelete data must be { id }");
  const id = optStr(data, "id");
  if (!id || !UUID_RE.test(id)) fail("bannerDelete id must be a uuid");
  const { data: deleted, error } = await supabase
    .from("banners")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) return dbError("banners", error.message);
  if (!deleted || deleted.length === 0) {
    return NextResponse.json({ error: `banner ${id} not found` }, { status: 404 });
  }
  return NextResponse.json({ ok: true, section: "bannerDelete", id });
}

async function saveCategoryOrBrand(
  supabase: Supabase,
  section: "category" | "brand",
  data: unknown,
) {
  if (!isRecord(data)) fail(`${section} data must be an object`);
  const table = section === "category" ? "categories" : "brands";
  const slug = optStr(data, "slug");
  if (!slug || !SLUG_RE.test(slug)) fail(`${section} slug must be a slug like phone-cases`);
  const nameAr = optStr(data, "name_ar") ?? optStr(data, "name");
  if (!nameAr) fail(`${section} name_ar is required`);
  const row: Row = {
    slug,
    name_ar: nameAr,
    name_en: optStr(data, "name_en") || nameAr,
    is_active: optBool(data, "is_active") ?? true,
    sort_order: optInt(data, "sort_order") ?? 0,
    updated_at: new Date().toISOString(),
  };
  for (const field of ["description_ar", "description_en"] as const) {
    const v = optStr(data, field);
    if (v !== undefined) row[field] = v || null;
  }
  const imageField = section === "category" ? "image_url" : "logo_url";
  const image = optHttpUrl(data, imageField);
  if (image !== undefined) row[imageField] = image;
  const comingSoon = optBool(data, "coming_soon");
  if (comingSoon !== undefined) row.coming_soon = comingSoon;

  const { data: saved, error } = await supabase
    .from(table)
    .upsert(row, { onConflict: "slug" })
    .select("*")
    .single();
  if (error) return dbError(table, error.message);
  return NextResponse.json({ ok: true, section, [section]: saved });
}

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtube-nocookie.com",
]);

async function saveVideo(supabase: Supabase, data: unknown) {
  if (!isRecord(data)) fail("video data must be { productId, url }");
  const productId = optStr(data, "productId");
  if (!productId) fail("video productId is required");
  const url = optStr(data, "url");
  if (url === undefined) fail('video url is required ("" clears it)');
  if (url !== "") {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      fail("video url must be a YouTube URL");
    }
    if (!YOUTUBE_HOSTS.has(parsed.hostname)) {
      fail("video url must be a YouTube URL (youtube.com or youtu.be)");
    }
  }
  const { data: saved, error } = await supabase
    .from("products")
    .update({
      youtube_video_url: url || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", productId)
    .select("id,slug,youtube_video_url");
  if (error) return dbError("products", error.message);
  if (!saved || saved.length === 0) {
    return NextResponse.json(
      { error: `product ${productId} not found` },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true, section: "video", product: saved[0] });
}

export async function POST(request: NextRequest) {
  if (badOrigin(request)) {
    return NextResponse.json({ error: "bad origin" }, { status: 403 });
  }
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { supabase, userId } = auth;

  const body = (await request.json().catch(() => null)) as
    | { section?: unknown; data?: unknown }
    | null;
  if (!body || typeof body.section !== "string" || body.data === undefined) {
    return NextResponse.json(
      { error: "body must be { section, data }" },
      { status: 400 },
    );
  }

  try {
    switch (body.section) {
      case "policies":
        return await savePolicies(supabase, userId, body.data);
      case "seo":
        return await saveSeo(supabase, userId, body.data);
      case "settings":
      case "identity":
        return await saveSettings(supabase, userId, body.section, body.data);
      case "banner":
        return await saveBanner(supabase, body.data);
      case "bannerDelete":
        return await deleteBanner(supabase, body.data);
      case "category":
      case "brand":
        return await saveCategoryOrBrand(supabase, body.section, body.data);
      case "video":
        return await saveVideo(supabase, body.data);
      default:
        return NextResponse.json(
          {
            error: `unknown section "${body.section}" (policies|seo|settings|identity|banner|bannerDelete|category|brand|video)`,
          },
          { status: 400 },
        );
    }
  } catch (error) {
    if (error instanceof InputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
