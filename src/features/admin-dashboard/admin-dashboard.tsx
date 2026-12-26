"use client";
import { useEffect, useMemo, useState } from "react";
import { ProductForm, type DashProductFull } from "./product-form";
import { WalletsSection } from "./wallets-section";
import { HomeListsSection } from "./home-lists-section";
import { IS_ORDER_TRACKING_0014_ENABLED } from "@/lib/supabase/env";

export type DashProduct = DashProductFull & { images: number };
export interface DashCategory { slug: string; name: string; count: number; brands: number; }
export interface DashBrand { id: string; name: string; categories: string[]; count: number; }
export interface DashBanner { id: string; title: string; image: string; }
interface Props { products: DashProduct[]; categories: DashCategory[]; brands: DashBrand[]; banners: DashBanner[]; gateState: string; }
type Edit = { price?: number; inStock?: boolean; video?: string };
const SECTIONS = [
  ["overview", "نظرة عامة", "▦"], ["products", "المنتجات", "▤"], ["catalog", "الفئات والبراندات", "◈"],
  ["orders", "الطلبات", "▣"], ["wallets", "المحافظ", "◉"], ["banners", "البانرات والصفحة الرئيسية", "▭"], ["home-lists", "قوائم الرئيسية", "☰"], ["videos", "فيديوهات الشرح", "▶"],
  ["policies", "السياسات", "§"], ["identity", "اللوجو والهوية", "◆"], ["designs", "التصميمات", "▧"], ["seo", "محركات البحث SEO", "⌕"], ["settings", "الإعدادات", "⚙"],
] as const;
type Section = (typeof SECTIONS)[number][0];
const fmt = (n: number) => n.toLocaleString("ar-EG");
interface DbBanner { id: string; placement: string | null; title_ar: string | null; image_url: string | null; mobile_image_url: string | null; href: string | null; sort_order: number; is_active: boolean; }
interface DbCatBrand { slug: string; name_ar: string; name_en: string | null; is_active: boolean; sort_order: number; }
interface DbOrderItem { id: string; product_name_ar: string; variant_label_ar: string | null; unit_price_egp: number | string; quantity: number; line_total_egp: number | string; }
interface DbOrder { id: string; reference_id: string; status: string; customer_full_name: string; customer_phone: string; customer_alt_phone: string | null; governorate_code: string | null; city: string | null; address_line1: string | null; landmark: string | null; notes: string | null; payment_method: string; subtotal_egp: number | string; shipping_egp: number | string; discount_egp: number | string; total_egp: number | string; created_at: string; order_items: DbOrderItem[]; shipping_waybill?: string | null; shipping_qr?: string | null; shipping_status_ar?: string | null; shipping_cost_egp?: number | string | null; shipment_error?: string | null; courier_name?: string | null; courier_phone?: string | null; }
interface ContentResponse { policies?: { key: string; body_ar: string | null }[]; seo?: { title_ar: string | null; description_ar: string | null; keywords: string[] | null; og_image_url: string | null } | null; settings?: Record<string, string>; banners?: DbBanner[]; categories?: DbCatBrand[]; brands?: DbCatBrand[]; }
const ALL_ORDER_STATUSES = [["pending", "جديد"], ["confirmed", "تم التأكيد"], ["preparing", "التحضير"], ["shipped", "في شركة الشحن"], ["out_for_delivery", "في الطريق إليك"], ["delivered", "تم التوصيل ليك"], ["cancelled", "ملغي"], ["returned", "مرتجع"]] as const;
// Pre-0014 «في الطريق إليك» is not a writable/filterable status yet
// (enum value missing on main); it stays in ALL_* only so a label
// still renders if such a row ever appears. See env.ts reactivation.
const ORDER_STATUSES = IS_ORDER_TRACKING_0014_ENABLED ? ALL_ORDER_STATUSES : ALL_ORDER_STATUSES.filter(([k]) => k !== "out_for_delivery");
const statusLabel = (st: string) => ALL_ORDER_STATUSES.find(([k]) => k === st)?.[1] ?? st;

export function AdminDashboard({ products, categories, brands, banners, gateState }: Props) {
  const [section, setSection] = useState<Section>("overview");
  const [query, setQuery] = useState(""); const [cat, setCat] = useState("all"); const [brand, setBrand] = useState("all");
  const [page, setPage] = useState(1); const [edits, setEdits] = useState<Record<string, Edit>>(() => { try { return JSON.parse(localStorage.getItem("o103-admin-edits") ?? "{}"); } catch { return {}; } });
  const [custom, setCustom] = useState<DashProductFull[]>(() => { try { return JSON.parse(localStorage.getItem("o103-admin-custom-products") ?? "[]"); } catch { return []; } });
  const [deleted, setDeleted] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem("o103-admin-deleted") ?? "[]"); } catch { return []; } });
  const [formProduct, setFormProduct] = useState<DashProductFull | null | undefined>(undefined);
  const [orderQuery, setOrderQuery] = useState(""); const [orderStatus, setOrderStatus] = useState("all"); const [selectedOrder, setSelectedOrder] = useState<DbOrder | null>(null);
  const [courierDraft, setCourierDraft] = useState<{ id: string; name: string; phone: string } | null>(null);
  const [policies, setPolicies] = useState(() => { try { return { returns: "الاستبدال والاسترجاع خلال 14 يوم. عيب الصناعة: استبدال جديد وشحن مجاني بالكامل. الاسترجاع بدون عيب: خصم مصاريف شحن المرتجع فقط، وتحويل المبلغ فور استلام المنتج وفحصه.", shipping: "مصاريف الشحن 75 ج.م لكل الطلبات وكل المحافظات، ومفيش شحن مجاني. التوصيل خلال يومين عمل داخل القاهرة والجيزة، و4 أيام عمل لباقي المحافظات.", privacy: "", terms: "", ...JSON.parse(localStorage.getItem("o103-admin-policies") ?? "{}") }; } catch { return { returns: "", shipping: "", privacy: "", terms: "" }; } });
  const [identity, setIdentity] = useState(() => { try { return { storeName: "One Zero Three — وان زيرو ثري", primary: "#0284c7", accent: "#0f172a", logo: "", ...JSON.parse(localStorage.getItem("o103-admin-identity") ?? "{}") }; } catch { return { storeName: "One Zero Three", primary: "#0284c7", accent: "#0f172a", logo: "" }; } });
  const [seo, setSeo] = useState(() => { try { return { title: "One Zero Three — إكسسوارات الموبايل ومعدات صُنّاع المحتوى", description: "One Zero Three — أفضل سعر في مصر لإكسسوارات الموبايل، السماعات، الساعات الذكية، الشواحن، ومعدات صناعة المحتوى.", keywords: "إكسسوارات موبايل، سماعات، ساعات ذكية، شواحن، باور بنك، One Zero Three", ogImage: "", ...JSON.parse(localStorage.getItem("o103-admin-seo") ?? "{}") }; } catch { return { title: "", description: "", keywords: "", ogImage: "" }; } });
  const saveLocal = (k: string, v: object) => localStorage.setItem(k, JSON.stringify(v));
  const [saveStatus, setSaveStatus] = useState("");
  // In-page delete confirmation: window.confirm is auto-dismissed in
  // some browsers, which made the delete button look dead.
  const [pendingConfirm, setPendingConfirm] = useState<{ label: string; action: () => void } | null>(null);
  const [settings, setSettings] = useState({ whatsapp: "201094885643", youtube: "https://www.youtube.com/@oneoth", instagram: "", facebook: "", tiktok: "" });
  const [dbBanners, setDbBanners] = useState<DbBanner[] | null>(null);
  const [dbCats, setDbCats] = useState<DbCatBrand[] | null>(null);
  const [dbBrands, setDbBrands] = useState<DbCatBrand[] | null>(null);
  const [orders, setOrders] = useState<DbOrder[] | null>(null);
  const [videoDrafts, setVideoDrafts] = useState<Record<string, string>>({});
  const [newBanner, setNewBanner] = useState({ placement: "hero", title_ar: "", image_url: "", mobile_image_url: "", href: "", sort_order: 0, is_active: true });
  const saveEdit = (id: string, e: Edit) => setEdits((p) => { const n = { ...p, [id]: { ...p[id], ...e } }; localStorage.setItem("o103-admin-edits", JSON.stringify(n)); return n; });
  const merged = useMemo(() => [...custom.map((p) => ({ ...p, images: p.imagesList.length })), ...products.filter((p) => !deleted.includes(p.id)).map((p) => ({ ...p, ...edits[p.id], images: (edits[p.id] as Partial<DashProductFull> | undefined)?.imagesList?.length ?? p.images }))], [products, edits, custom, deleted]);
  const uploadLocalImage = async (src: string): Promise<string> => {
    if (!src.startsWith("data:")) return src;
    // JSON body, not multipart: the owner's browser/extension blocks
    // multipart file uploads ("Failed to fetch", request never reaches
    // the server), while JSON POSTs to the same origin work.
    const post = () => fetch("/api/admin/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataUrl: src }),
    });
    // One retry: a transient network drop should not fail the save.
    const res = await post().catch(post);
    const data = await res.json().catch(() => ({})) as { url?: string; error?: string };
    if (!res.ok || !data.url) throw new Error(data.error ?? String(res.status));
    return data.url;
  };
  const persistProduct = async (prod: DashProductFull): Promise<DashProductFull> => {
    if (gateState !== "ok") return prod;
    setSaveStatus("بيترفع الصور وبيتحفظ في قاعدة البيانات…");
    try {
      const imagesList = await Promise.all(prod.imagesList.map(uploadLocalImage));
      const image = prod.image.startsWith("data:")
        ? imagesList[prod.imagesList.indexOf(prod.image)] ?? imagesList[0] ?? ""
        : prod.image;
      const finalProd: DashProductFull = {
        ...prod,
        image,
        imagesList,
        videoCoverMobile: await uploadLocalImage(prod.videoCoverMobile || ""),
        videoCoverDesktop: await uploadLocalImage(prod.videoCoverDesktop || ""),
        descriptionBlocks: await Promise.all(
          (prod.descriptionBlocks ?? []).map(async (b) => ({
            ...b,
            imageUrl: await uploadLocalImage(b.imageUrl || ""),
          })),
        ),
      };
      const res = await fetch("/api/admin/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ product: finalProd }) });
      const data = await res.json().catch(() => ({}));
      setSaveStatus(res.ok
        ? data.blocksWarning
          ? `اتحفظ المنتج، بس بلوكات المميزات والمواصفات والاستخدامات ما اتحفظتش (جدولهم لسه مش موجود — ميجرشن 0019): ${data.blocksWarning}`
          : "اتحفظ في قاعدة البيانات وظهر في الموقع فورًا"
        : `الحفظ في قاعدة البيانات فشل: ${data.error ?? res.status}`);
      return finalProd;
    } catch (e) {
      setSaveStatus(`رفع الصور فشل وما اتحفظش المنتج: ${e instanceof Error ? e.message : "تعذر الاتصال بالسيرفر"}`);
      return prod;
    }
  };
  const saveProduct = (prod: DashProductFull) => {
    setFormProduct(undefined);
    void persistProduct(prod).then((finalProd) => {
      if (custom.some((p) => p.id === finalProd.id)) { const n = custom.map((p) => p.id === finalProd.id ? finalProd : p); setCustom(n); localStorage.setItem("o103-admin-custom-products", JSON.stringify(n)); }
      else if (products.some((p) => p.id === finalProd.id)) saveEdit(finalProd.id, finalProd as unknown as Edit);
      else { const n = [finalProd, ...custom]; setCustom(n); localStorage.setItem("o103-admin-custom-products", JSON.stringify(n)); }
    });
  };
  const deleteProduct = (prod: DashProduct) => {
    setPendingConfirm({ label: `حذف «${prod.name}» من الداشبورد؟`, action: () => doDeleteProduct(prod) });
  };
  const doDeleteProduct = (prod: DashProduct) => {
    if (gateState === "ok") {
      setSaveStatus("بيتحذف من الموقع…");
      void fetch("/api/admin/products", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: prod.id }) })
        .then(async (res) => { const data = await res.json().catch(() => ({})); setSaveStatus(res.ok ? "اتحذف من الموقع فورًا (مخفي من قاعدة البيانات)" : `الحذف فشل: ${data.error ?? res.status}`); })
        .catch(() => setSaveStatus("الحذف فشل: تعذر الاتصال بالسيرفر"));
    }
    if (custom.some((p) => p.id === prod.id)) { const n = custom.filter((p) => p.id !== prod.id); setCustom(n); localStorage.setItem("o103-admin-custom-products", JSON.stringify(n)); }
    else { const n = [...deleted, prod.id]; setDeleted(n); localStorage.setItem("o103-admin-deleted", JSON.stringify(n)); }
  };
  const postContent = async (section: string, data: unknown, label: string) => {
    if (gateState !== "ok") { setSaveStatus("الحفظ في قاعدة البيانات محتاج دخول الأدمن وكود الحماية"); return null; }
    setSaveStatus(`بيتحفظ ${label} في قاعدة البيانات…`);
    try {
      const res = await fetch("/api/admin/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ section, data }) });
      const body = await res.json().catch(() => ({})) as Record<string, unknown>;
      if (!res.ok) { setSaveStatus(`حفظ ${label} فشل: ${typeof body.error === "string" ? body.error : res.status}`); return null; }
      setSaveStatus(`اتحفظ ${label} في قاعدة البيانات وظهر في الموقع فورًا`);
      return body;
    } catch { setSaveStatus(`حفظ ${label} فشل: تعذر الاتصال بالسيرفر`); return null; }
  };
  useEffect(() => {
    if (gateState !== "ok") return;
    let live = true;
    (async () => {
      try {
        const [cRes, oRes] = await Promise.all([fetch("/api/admin/content"), fetch("/api/admin/orders")]);
        if (!live) return;
        if (cRes.ok) {
          const c = await cRes.json() as ContentResponse;
          if (!live) return;
          // DB fills the states; empty DB values keep the local fallback.
          setPolicies((prev: typeof policies) => { const n = { ...prev }; for (const row of c.policies ?? []) if (row.body_ar && row.key in n) n[row.key as keyof typeof n] = row.body_ar; return n; });
          if (c.seo) setSeo((prev: typeof seo) => ({ title: c.seo?.title_ar || prev.title, description: c.seo?.description_ar || prev.description, keywords: c.seo?.keywords?.length ? c.seo.keywords.join("، ") : prev.keywords, ogImage: c.seo?.og_image_url || prev.ogImage }));
          const st = c.settings ?? {};
          setSettings((prev) => ({ whatsapp: st.whatsapp_number || prev.whatsapp, youtube: st.youtube_url || prev.youtube, instagram: st.instagram_url ?? prev.instagram, facebook: st.facebook_url ?? prev.facebook, tiktok: st.tiktok_url ?? prev.tiktok }));
          setIdentity((prev: typeof identity) => ({ storeName: st.store_name || prev.storeName, logo: st.logo_url || prev.logo, primary: st.primary_color || prev.primary, accent: st.accent_color || prev.accent }));
          if (c.banners) setDbBanners(c.banners);
          if (c.categories) setDbCats(c.categories);
          if (c.brands) setDbBrands(c.brands);
        }
        if (oRes.ok) { const o = await oRes.json() as { orders?: DbOrder[] }; if (live) setOrders(o.orders ?? []); }
        if (live && (!cRes.ok || !oRes.ok)) setSaveStatus("تعذر تحميل بعض المحتوى/الطلبات من قاعدة البيانات — شغال بالنسخة المحلية");
      } catch { if (live) setSaveStatus("تعذر تحميل المحتوى والطلبات من قاعدة البيانات — شغال بالنسخة المحلية"); }
    })();
    return () => { live = false; };
  }, [gateState]);
  const saveIdentity = async () => {
    const localLogo = identity.logo !== "" && !identity.logo.startsWith("http");
    const r = await postContent("identity", { storeName: identity.storeName, primary: identity.primary, accent: identity.accent, ...(identity.logo.startsWith("http") ? { logo: identity.logo } : {}) }, "الهوية");
    if (r && localLogo) setSaveStatus("اتحفظت الهوية في قاعدة البيانات — اللوجو المرفوع من الجهاز لسه محلي لحد رفع R2");
  };
  const patchBanner = (id: string, patch: Partial<DbBanner>) => setDbBanners((rows) => rows?.map((b) => b.id === id ? { ...b, ...patch } : b) ?? rows);
  const saveBanner = async (b: DbBanner) => {
    const r = await postContent("banner", { id: b.id, placement: b.placement ?? "hero", title_ar: b.title_ar ?? "", image_url: b.image_url ?? "", mobile_image_url: b.mobile_image_url ?? "", href: b.href ?? "", sort_order: b.sort_order, is_active: b.is_active }, "البانر");
    if (r?.banner) patchBanner(b.id, r.banner as DbBanner);
  };
  const addBanner = async () => {
    const r = await postContent("banner", newBanner, "البانر الجديد");
    if (r?.banner) { setDbBanners((rows) => [...(rows ?? []), r.banner as DbBanner]); setNewBanner({ placement: "hero", title_ar: "", image_url: "", mobile_image_url: "", href: "", sort_order: 0, is_active: true }); }
  };
  const removeBanner = (b: DbBanner) => {
    setPendingConfirm({
      label: `حذف بانر «${b.title_ar ?? b.id}»؟`,
      action: () => void (async () => {
        const r = await postContent("bannerDelete", { id: b.id }, "حذف البانر");
        if (r) setDbBanners((rows) => rows?.filter((x) => x.id !== b.id) ?? rows);
      })(),
    });
  };
  const saveCatBrand = (section: "category" | "brand", row: DbCatBrand) =>
    postContent(section, { slug: row.slug, name_ar: row.name_ar, name_en: row.name_en ?? row.name_ar, is_active: row.is_active, sort_order: row.sort_order }, section === "category" ? "الفئة" : "البراند");
  const saveVideo = async (prod: DashProduct) => {
    const url = (videoDrafts[prod.id] ?? "").trim();
    if (!url) { setSaveStatus("حط رابط فيديو يوتيوب الأول"); return; }
    const r = await postContent("video", { productId: prod.id, url }, `فيديو «${prod.name}»`);
    if (r) saveEdit(prod.id, { video: url });
  };
  const changeOrderStatus = async (order: DbOrder, status: string) => {
    setSaveStatus("بيتحدث حالة الطلب…");
    try {
      const res = await fetch("/api/admin/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: order.id, status }) });
      const body = await res.json().catch(() => ({})) as { order?: DbOrder; error?: string };
      if (!res.ok || !body.order) { setSaveStatus(`تحديث حالة الطلب فشل: ${body.error ?? res.status}`); return; }
      const updated = body.order;
      setOrders((rows) => rows?.map((o) => o.id === updated.id ? updated : o) ?? rows);
      setSelectedOrder((prev) => prev?.id === updated.id ? updated : prev);
      setSaveStatus(`طلب ${updated.reference_id} بقى «${statusLabel(updated.status)}»`);
    } catch { setSaveStatus("تحديث حالة الطلب فشل: تعذر الاتصال بالسيرفر"); }
  };
  const saveCourier = async (order: DbOrder) => {
    if (!IS_ORDER_TRACKING_0014_ENABLED) return;
    if (!courierDraft || courierDraft.id !== order.id) return;
    setSaveStatus("بيتحفظ رقم المندوب…");
    try {
      const res = await fetch("/api/admin/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: order.id, courierName: courierDraft.name, courierPhone: courierDraft.phone }) });
      const body = await res.json().catch(() => ({})) as { order?: DbOrder; error?: string };
      if (!res.ok || !body.order) { setSaveStatus(`حفظ رقم المندوب فشل: ${body.error ?? res.status}`); return; }
      const updated = body.order;
      setOrders((rows) => rows?.map((o) => o.id === updated.id ? updated : o) ?? rows);
      setSelectedOrder((prev) => prev?.id === updated.id ? updated : prev);
      setSaveStatus(`اتحفظ رقم مندوب طلب ${updated.reference_id} — هيظهر للعميل لما الطلب يبقى «في الطريق إليك»`);
    } catch { setSaveStatus("حفظ رقم المندوب فشل: تعذر الاتصال بالسيرفر"); }
  };
  const visibleOrders = (orders ?? []).filter((o) => (orderStatus === "all" || o.status === orderStatus) && (!orderQuery || `${o.reference_id} ${o.customer_full_name} ${o.customer_phone}`.toLowerCase().includes(orderQuery.toLowerCase())));
  const filtered = useMemo(() => merged.filter((p) => (cat === "all" || p.category === cat) && (brand === "all" || p.brand === brand) && (!query || p.name.toLowerCase().includes(query.toLowerCase()) || p.slug.includes(query.toLowerCase()))), [merged, cat, brand, query]);
  const pageItems = filtered.slice((page - 1) * 25, page * 25);
  const inStock = merged.filter((p) => p.inStock).length;
  const withVideo = merged.filter((p) => p.video).length;
  const catName = (s: string) => categories.find((c) => c.slug === s)?.name ?? s;
  const brandName = (s: string) => brands.find((b) => b.id === s)?.name ?? s;
  const exportEdits = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), edits, customProducts: custom, deletedProductIds: deleted, settings, policies, identity, seo }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "one-zero-three-admin-edits.json"; a.click(); URL.revokeObjectURL(a.href);
  };
  const card = "glass-surface rounded-2xl p-4 dark:border-slate-700 dark:bg-slate-900";
  const input = "glass-input w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800";
  const saveBtn = (label: string, onClick: () => void) => <button onClick={onClick} className="mt-4 rounded-xl bg-sky-600 px-5 py-2.5 font-black text-white">{label}</button>;

  return (
    <div dir="rtl" className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <div className="mx-auto flex max-w-[1400px] flex-col md:flex-row">
        <aside className="shrink-0 border-b border-slate-200 bg-slate-900 text-white md:min-h-screen md:w-64 md:border-b-0">
          <div className="p-5"><div className="text-xl font-black">One Zero Three</div><div className="mt-1 text-sm text-sky-300">لوحة التحكم</div></div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-4 md:flex-col md:overflow-visible">
            {SECTIONS.map(([id, label, icon]) => (
              <button key={id} onClick={() => setSection(id)} className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold ${section === id ? "bg-sky-500 text-white" : "text-slate-300 hover:bg-slate-800"}`}><span aria-hidden>{icon}</span>{label}</button>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-7">
          <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
            {gateState === "ok"
              ? <><b>الداشبورد شغالة على اللايف:</b> دخول الأدمن وكود الحماية (aal2) متحققين. كل الأقسام بتتحفظ في قاعدة البيانات وتظهر في الموقع فورًا: المنتجات، السياسات، SEO، الإعدادات، الهوية، البانرات، الفئات والبراندات، فيديوهات الشرح، وحالة الطلبات.{saveStatus ? <> — <b>{saveStatus}</b></> : null}</>
              : <><b>مرحلة 1 محلية:</b> البيانات حقيقية من كتالوج الموقع. التعديلات بتتحفظ في متصفحك بس وتقدر تصدّرها JSON — الحفظ الدائم على Supabase وتفعيل دخول الأدمن + TOTP في المرحلة الجاية. (بوابة الدخول لسه غير مهيأة في البيئة دي.)</>}
          </div>

          {pendingConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="alertdialog" aria-label="تأكيد الحذف">
              <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-slate-900 shadow-xl dark:bg-slate-900 dark:text-slate-50">
                <p className="mb-5 font-black">{pendingConfirm.label}</p>
                <div className="flex gap-2">
                  <button onClick={() => { const a = pendingConfirm.action; setPendingConfirm(null); a(); }} className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 font-black text-white">أيوه، احذف</button>
                  <button onClick={() => setPendingConfirm(null)} className="flex-1 rounded-xl bg-slate-200 px-4 py-2.5 font-black text-slate-800 dark:bg-slate-700 dark:text-slate-100">إلغاء</button>
                </div>
              </div>
            </div>
          )}

          {section === "overview" && <>
            <h1 className="mb-4 text-2xl font-black">نظرة عامة</h1>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[["إجمالي المنتجات", fmt(merged.length)], ["الفئات", fmt(categories.length)], ["البراندات", fmt(brands.length)], ["متوفر في المخزن", fmt(inStock)], ["غير متوفر", fmt(merged.length - inStock)], ["لها فيديو شرح", fmt(withVideo)], ["من غير فيديو", fmt(merged.length - withVideo)], ["تعديلات محلية", fmt(Object.keys(edits).length)]].map(([l, v]) => (
                <div key={l} className={card}><div className="text-sm text-slate-500">{l}</div><div className="mt-1 text-3xl font-black text-sky-600">{v}</div></div>
              ))}
            </div>
            <div className={`${card} mt-4`}><h2 className="mb-3 font-black">المنتجات حسب الفئة</h2>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{categories.map((c) => <button key={c.slug} onClick={() => { setCat(c.slug); setPage(1); setSection("products"); }} className="flex justify-between rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold hover:bg-sky-100 dark:bg-slate-800"><span>{c.name}</span><span>{fmt(c.count)}</span></button>)}</div>
            </div>
          </>}

          {section === "products" && <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-black">المنتجات <span className="text-base text-slate-500">({fmt(filtered.length)})</span></h1>
            <button onClick={() => setFormProduct(null)} className="rounded-xl bg-sky-600 px-5 py-2.5 font-black text-white">+ إضافة منتج</button></div>
            <div className="mb-4 grid gap-2 md:grid-cols-3">
              <input className={input} placeholder="ابحث بالاسم أو الرابط…" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
              <select className={input} value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }}><option value="all">كل الفئات</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name} ({fmt(c.count)})</option>)}</select>
              <select className={input} value={brand} onChange={(e) => { setBrand(e.target.value); setPage(1); }}><option value="all">كل البراندات</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name} ({fmt(b.count)})</option>)}</select>
            </div>
            <div className="grid gap-3">
              {pageItems.map((p) => (
                <div key={p.id} className={`${card} flex flex-col gap-3 sm:flex-row sm:items-center`}>
                  <img src={p.image} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" loading="lazy" />
                  <div className="min-w-0 flex-1"><div className="font-bold leading-snug">{p.name}</div>
                    <div className="mt-1 text-xs text-slate-500">{catName(p.category)} · {brandName(p.brand)} · {fmt(p.images)} صورة · {p.video ? "له فيديو" : "من غير فيديو"}{p.bestSeller ? " · الأكثر مبيعًا 🔥" : ""}{p.featured ? " · مميز" : ""}{p.relatedIds?.length ? ` · اقتراح لـ${fmt(p.relatedIds.length)} منتج` : ""}</div></div>
                  <label className="text-xs font-bold">السعر (ج.م)<input type="number" min={0} className={`${input} mt-1 w-28`} value={p.price} onChange={(e) => saveEdit(p.id, { price: Number(e.target.value) })} /></label>
                  <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={p.inStock} onChange={(e) => saveEdit(p.id, { inStock: e.target.checked })} /> متوفر</label>
                  <label className="text-xs font-bold">رابط فيديو الشرح<input dir="ltr" className={`${input} mt-1 w-52`} placeholder="https://youtube.com/…" value={p.video} onChange={(e) => saveEdit(p.id, { video: e.target.value })} /></label>
                  <div className="flex gap-2">
                    <button onClick={() => setFormProduct(p)} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-black text-white">تعديل كامل</button>
                    <button onClick={() => deleteProduct(p)} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-black text-white">حذف</button>
                  </div>
                </div>
              ))}
              {pageItems.length === 0 && <div className={card}>مفيش منتجات مطابقة.</div>}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-xl bg-slate-900 px-4 py-2 font-bold text-white disabled:opacity-40">السابق</button>
              <span className="text-sm">صفحة {fmt(page)} من {fmt(Math.max(1, Math.ceil(filtered.length / 25)))}</span>
              <button disabled={page * 25 >= filtered.length} onClick={() => setPage(page + 1)} className="rounded-xl bg-slate-900 px-4 py-2 font-bold text-white disabled:opacity-40">التالي</button>
            </div>
          </>}

          {section === "catalog" && <>
            <h1 className="mb-4 text-2xl font-black">الفئات والبراندات</h1>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className={card}><h2 className="mb-3 font-black">الفئات ({fmt(dbCats?.length ?? categories.length)})</h2>
                {dbCats ? dbCats.map((c) => (
                  <div key={c.slug} className="flex flex-wrap items-center gap-2 border-b border-slate-100 py-2 text-sm dark:border-slate-800">
                    <input className={`${input} min-w-32 flex-1`} value={c.name_ar} onChange={(e) => setDbCats(dbCats.map((x) => x.slug === c.slug ? { ...x, name_ar: e.target.value } : x))} />
                    <span className="text-xs text-slate-500">{fmt(categories.find((x) => x.slug === c.slug)?.count ?? 0)} منتج</span>
                    <label className="flex items-center gap-1 text-xs font-bold"><input type="checkbox" checked={c.is_active} onChange={(e) => setDbCats(dbCats.map((x) => x.slug === c.slug ? { ...x, is_active: e.target.checked } : x))} /> مفعّلة</label>
                    <button onClick={() => void saveCatBrand("category", c)} className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-black text-white">حفظ</button>
                  </div>))
                : categories.map((c) => <div key={c.slug} className="flex justify-between border-b border-slate-100 py-2 text-sm dark:border-slate-800"><b>{c.name}</b><span>{fmt(c.count)} منتج · {fmt(c.brands)} براند</span></div>)}
              </div>
              <div className={card}><h2 className="mb-3 font-black">البراندات ({fmt(dbBrands?.length ?? brands.length)})</h2><div className="max-h-[600px] overflow-auto">
                {dbBrands ? dbBrands.map((b) => (
                  <div key={b.slug} className="flex flex-wrap items-center gap-2 border-b border-slate-100 py-2 text-sm dark:border-slate-800">
                    <input className={`${input} min-w-32 flex-1`} value={b.name_ar} onChange={(e) => setDbBrands(dbBrands.map((x) => x.slug === b.slug ? { ...x, name_ar: e.target.value } : x))} />
                    <span dir="ltr" className="text-xs text-slate-500">{b.name_en ?? b.slug} · {fmt(brands.find((x) => x.id === b.slug)?.count ?? 0)}</span>
                    <label className="flex items-center gap-1 text-xs font-bold"><input type="checkbox" checked={b.is_active} onChange={(e) => setDbBrands(dbBrands.map((x) => x.slug === b.slug ? { ...x, is_active: e.target.checked } : x))} /> مفعّل</label>
                    <button onClick={() => void saveCatBrand("brand", b)} className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-black text-white">حفظ</button>
                  </div>))
                : brands.map((b) => <div key={b.id} className="flex justify-between border-b border-slate-100 py-2 text-sm dark:border-slate-800"><b dir="ltr">{b.name}</b><span>{fmt(b.count)} منتج · {b.categories.map(catName).join("، ")}</span></div>)}
              </div></div>
            </div>
          </>}

          {section === "orders" && <><h1 className="mb-4 text-2xl font-black">الطلبات اللي جاية من الموقع</h1>
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">{ORDER_STATUSES.map(([key, label]) => <button key={key} onClick={() => setOrderStatus(orderStatus === key ? "all" : key)} className={`${card} text-right ${orderStatus === key ? "ring-2 ring-sky-500" : ""}`}><div className="text-sm text-slate-500">{label}</div><div className="mt-1 text-3xl font-black text-sky-600">{fmt((orders ?? []).filter((o) => o.status === key).length)}</div></button>)}</div>
            <div className="mb-4 grid gap-2 md:grid-cols-2">
              <input className={input} placeholder="ابحث برقم الطلب أو اسم العميل أو التليفون…" value={orderQuery} onChange={(e) => setOrderQuery(e.target.value)} />
              <select className={input} value={orderStatus} onChange={(e) => setOrderStatus(e.target.value)}><option value="all">كل الحالات</option>{ORDER_STATUSES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
            </div>
            <div className={card}>
              <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-sm"><thead><tr className="border-b text-slate-500">{["رقم الطلب", "العميل", "التليفون / واتساب", "المنتجات", "الإجمالي", "التاريخ", "الحالة"].map((h) => <th key={h} className="p-2 text-right font-bold">{h}</th>)}</tr></thead>
              <tbody>
                {visibleOrders.map((o) => (
                  <tr key={o.id} onClick={() => setSelectedOrder(o)} className="cursor-pointer border-b border-slate-100 hover:bg-sky-50 dark:border-slate-800 dark:hover:bg-slate-800">
                    <td className="p-2 font-black text-sky-700" dir="ltr">{o.reference_id}</td>
                    <td className="p-2 font-bold">{o.customer_full_name}</td>
                    <td className="p-2"><span dir="ltr">{o.customer_phone}</span> <a className="font-bold text-emerald-600" href={`https://wa.me/${o.customer_phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>واتساب</a></td>
                    <td className="p-2">{fmt(o.order_items.reduce((a, i) => a + i.quantity, 0))} قطعة</td>
                    <td className="p-2 font-black">{fmt(Number(o.total_egp) || 0)} ج.م</td>
                    <td className="p-2 text-slate-500">{new Date(o.created_at).toLocaleString("ar-EG")}</td>
                    <td className="p-2" onClick={(e) => e.stopPropagation()}><select className={input} value={o.status} onChange={(e) => void changeOrderStatus(o, e.target.value)}>{ORDER_STATUSES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></td>
                  </tr>))}
                {visibleOrders.length === 0 && <tr><td colSpan={7} className="p-6 text-center leading-relaxed text-slate-500">{orders === null ? "الطلبات بتتحمّل من قاعدة البيانات… لو ما ظهرتش، تأكد من دخول الأدمن وكود الحماية." : "مفيش طلبات مطابقة — الطلبات الجديدة من الموقع هتظهر هنا."}</td></tr>}
              </tbody></table></div>
            </div>
            {selectedOrder && <div className="fixed inset-y-0 left-0 z-50 w-full max-w-md overflow-y-auto bg-white p-5 shadow-2xl dark:bg-slate-900">
              <div className="flex items-center justify-between"><h2 className="text-lg font-black">طلب <span dir="ltr">{selectedOrder.reference_id}</span></h2><button onClick={() => setSelectedOrder(null)} className="font-black">✕ إغلاق</button></div>
              <div className="mt-3 grid gap-1 text-sm leading-relaxed">
                <div><b>العميل:</b> {selectedOrder.customer_full_name}</div>
                <div><b>التليفون:</b> <span dir="ltr">{selectedOrder.customer_phone}</span>{selectedOrder.customer_alt_phone ? <> · <span dir="ltr">{selectedOrder.customer_alt_phone}</span></> : null} <a className="font-bold text-emerald-600" href={`https://wa.me/${selectedOrder.customer_phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">واتساب</a></div>
                <div><b>العنوان:</b> {[selectedOrder.governorate_code, selectedOrder.city, selectedOrder.address_line1, selectedOrder.landmark].filter(Boolean).join(" — ") || "—"}</div>
                {selectedOrder.notes && <div><b>ملحوظة للمندوب:</b> {selectedOrder.notes}</div>}
                <div><b>الدفع:</b> {selectedOrder.payment_method === "cod" ? "عند الاستلام" : selectedOrder.payment_method} · <b>التاريخ:</b> {new Date(selectedOrder.created_at).toLocaleString("ar-EG")}</div>
                {selectedOrder.shipping_waybill && <div><b>بوليصة RN Express:</b> <span dir="ltr">{selectedOrder.shipping_waybill}</span>{selectedOrder.shipping_status_ar ? <> · {selectedOrder.shipping_status_ar}</> : null}{selectedOrder.shipping_cost_egp != null ? <> · تكلفة الشحن {fmt(Number(selectedOrder.shipping_cost_egp) || 0)} ج.م</> : null}</div>}
                {selectedOrder.shipment_error && <div className="text-red-600"><b>خطأ الشحن:</b> {selectedOrder.shipment_error}</div>}
              </div>
              <div className="mt-4 grid gap-2">{selectedOrder.order_items.map((i) => (
                <div key={i.id} className="flex justify-between gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800"><span><b>{i.product_name_ar}</b>{i.variant_label_ar ? ` (${i.variant_label_ar})` : ""} × {fmt(i.quantity)}</span><b>{fmt(Number(i.line_total_egp) || 0)} ج.م</b></div>))}
              </div>
              <div className="mt-4 grid gap-1 border-t pt-3 text-sm">
                <div className="flex justify-between"><span>المنتجات</span><span>{fmt(Number(selectedOrder.subtotal_egp) || 0)} ج.م</span></div>
                <div className="flex justify-between"><span>الشحن</span><span>{fmt(Number(selectedOrder.shipping_egp) || 0)} ج.م</span></div>
                {(Number(selectedOrder.discount_egp) || 0) > 0 && <div className="flex justify-between"><span>خصم</span><span>-{fmt(Number(selectedOrder.discount_egp))} ج.م</span></div>}
                <div className="flex justify-between text-base font-black"><span>الإجمالي</span><span>{fmt(Number(selectedOrder.total_egp) || 0)} ج.م</span></div>
              </div>
              <label className="mt-4 block text-sm font-bold">حالة الطلب<select className={`${input} mt-1`} value={selectedOrder.status} onChange={(e) => void changeOrderStatus(selectedOrder, e.target.value)}>{ORDER_STATUSES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
              <div className="mt-4 grid gap-2 border-t pt-4">
                <div className="text-sm font-black">المندوب</div>
                <label className="text-xs font-bold">اسم المندوب<input disabled={!IS_ORDER_TRACKING_0014_ENABLED} className={`${input} mt-1 disabled:opacity-50`} placeholder="اسم المندوب (اختياري)" value={courierDraft?.id === selectedOrder.id ? courierDraft.name : selectedOrder.courier_name ?? ""} onChange={(e) => setCourierDraft({ id: selectedOrder.id, name: e.target.value, phone: courierDraft?.id === selectedOrder.id ? courierDraft.phone : selectedOrder.courier_phone ?? "" })} /></label>
                <label className="text-xs font-bold">رقم المندوب<input disabled={!IS_ORDER_TRACKING_0014_ENABLED} dir="ltr" inputMode="tel" className={`${input} mt-1 disabled:opacity-50`} placeholder="01xxxxxxxxx" value={courierDraft?.id === selectedOrder.id ? courierDraft.phone : selectedOrder.courier_phone ?? ""} onChange={(e) => setCourierDraft({ id: selectedOrder.id, name: courierDraft?.id === selectedOrder.id ? courierDraft.name : selectedOrder.courier_name ?? "", phone: e.target.value })} /></label>
                <button disabled={!IS_ORDER_TRACKING_0014_ENABLED} onClick={() => void saveCourier(selectedOrder)} className="rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-50">حفظ رقم المندوب</button>
                <p className="text-xs leading-relaxed text-slate-500">{IS_ORDER_TRACKING_0014_ENABLED ? "الرقم بيظهر للعميل في «طلباتي» بس لما حالة الطلب تبقى «في الطريق إليك»، مع زرار اتصال وواتساب." : "رقم المندوب هيتفعل لما ناخد API شركة الشحن ونطبق تحديث قاعدة البيانات (0014) — لحد وقتها الحقول دي مقفولة والعميل شايف «رقم المندوب هيظهر لما الطلب يبقى في الطريق إليك»."}</p>
              </div>
            </div>}
          </>}

          {section === "wallets" && <WalletsSection gateState={gateState} />}

          {section === "home-lists" && <HomeListsSection gateState={gateState} products={merged.map((p) => ({ slug: p.slug, name: p.name }))} />}

          {section === "banners" && <><h1 className="mb-4 text-2xl font-black">البانرات والصفحة الرئيسية</h1>
            {dbBanners ? <>
              <div className={`${card} mb-4`}><h2 className="mb-3 font-black">إضافة بانر جديد</h2>
                <div className="grid gap-3 md:grid-cols-3">
                  {([["title_ar", "العنوان"], ["placement", "المكان (hero / offers)"], ["image_url", "رابط الصورة"], ["mobile_image_url", "رابط صورة الموبايل"], ["href", "رابط الضغط"]] as const).map(([k, l]) => (
                    <label key={k} className="text-xs font-bold">{l}<input dir={k === "title_ar" ? "rtl" : "ltr"} className={`${input} mt-1`} value={newBanner[k]} onChange={(e) => setNewBanner({ ...newBanner, [k]: e.target.value } as typeof newBanner)} /></label>))}
                  <label className="text-xs font-bold">الترتيب<input type="number" className={`${input} mt-1`} value={newBanner.sort_order} onChange={(e) => setNewBanner({ ...newBanner, sort_order: Number(e.target.value) })} /></label>
                </div>
                <div className="mt-3 flex items-center gap-4"><label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={newBanner.is_active} onChange={(e) => setNewBanner({ ...newBanner, is_active: e.target.checked })} /> مفعّل</label>
                <button onClick={() => void addBanner()} className="rounded-xl bg-sky-600 px-5 py-2.5 font-black text-white">+ إضافة البانر</button></div>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">{dbBanners.map((b) => (
                <div key={b.id} className={card}>
                  {b.image_url && <img src={b.image_url} alt="" className="mb-3 aspect-video w-full rounded-xl object-cover" loading="lazy" />}
                  <div className="grid gap-3 md:grid-cols-2">
                    {([["title_ar", "العنوان"], ["placement", "المكان (hero / offers)"], ["image_url", "رابط الصورة"], ["mobile_image_url", "رابط صورة الموبايل"], ["href", "رابط الضغط"]] as const).map(([k, l]) => (
                      <label key={k} className="text-xs font-bold">{l}<input dir={k === "title_ar" ? "rtl" : "ltr"} className={`${input} mt-1`} value={b[k] ?? ""} onChange={(e) => patchBanner(b.id, { [k]: e.target.value } as Partial<DbBanner>)} /></label>))}
                    <label className="text-xs font-bold">الترتيب<input type="number" className={`${input} mt-1`} value={b.sort_order} onChange={(e) => patchBanner(b.id, { sort_order: Number(e.target.value) })} /></label>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={b.is_active} onChange={(e) => patchBanner(b.id, { is_active: e.target.checked })} /> مفعّل</label>
                    <button onClick={() => void saveBanner(b)} className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-black text-white">حفظ البانر</button>
                    <button onClick={() => void removeBanner(b)} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-black text-white">حذف</button>
                  </div>
                </div>))}
                {dbBanners.length === 0 && <div className={card}>مفيش بانرات في قاعدة البيانات لسه — ضيف أول بانر من فوق.</div>}
              </div>
            </> : <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{banners.map((b) => <div key={b.id} className={card}><img src={b.image} alt="" className="mb-3 aspect-video w-full rounded-xl object-cover" /><div className="font-bold leading-snug">{b.title}</div></div>)}</div>
              <p className="mt-4 text-sm text-slate-500">دي البانرات الحالية في الموقع. تعديلها وإضافة بانرات جديدة بيظهر هنا بعد دخول الأدمن وتحميل قاعدة البيانات.</p>
            </>}
          </>}

          {section === "videos" && <><h1 className="mb-4 text-2xl font-black">فيديوهات الشرح</h1>
            <div className="mb-4 grid grid-cols-2 gap-3"><div className={card}><div className="text-sm text-slate-500">لها فيديو</div><div className="text-3xl font-black text-sky-600">{fmt(withVideo)}</div></div>
            <div className={card}><div className="text-sm text-slate-500">من غير فيديو (بيشغّل فيديو القناة)</div><div className="text-3xl font-black text-sky-600">{fmt(merged.length - withVideo)}</div></div></div>
            <p className="mb-4 text-sm leading-relaxed">حط رابط فيديو يوتيوب لأي منتج من اللي تحت واضغط حفظ — هيتحفظ في قاعدة البيانات ويشتغل مضمّن في نفس مربع صفحة المنتج. القناة: <a className="font-bold text-sky-600" dir="ltr" href={settings.youtube} target="_blank" rel="noreferrer">@oneoth</a></p>
            <h2 className="mb-3 font-black">منتجات من غير فيديو (أول {fmt(Math.min(50, merged.length - withVideo))} من {fmt(merged.length - withVideo)})</h2>
            <div className="grid gap-3">
              {merged.filter((prod) => !prod.video).slice(0, 50).map((prod) => (
                <div key={prod.id} className={`${card} flex flex-col gap-3 sm:flex-row sm:items-center`}>
                  <img src={prod.image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" loading="lazy" />
                  <div className="min-w-0 flex-1"><div className="font-bold leading-snug">{prod.name}</div>
                    <div className="mt-1 text-xs text-slate-500">{catName(prod.category)} · {brandName(prod.brand)}</div></div>
                  <input dir="ltr" className={`${input} sm:w-72`} placeholder="https://youtube.com/watch?v=…" value={videoDrafts[prod.id] ?? ""} onChange={(e) => setVideoDrafts({ ...videoDrafts, [prod.id]: e.target.value })} />
                  <button onClick={() => void saveVideo(prod)} className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-black text-white">حفظ الفيديو</button>
                </div>))}
              {merged.length - withVideo === 0 && <div className={card}>كل المنتجات لها فيديو شرح 🎉</div>}
            </div>
          </>}

          {section === "policies" && <><h1 className="mb-4 text-2xl font-black">سياسات المتجر</h1>
            <div className="grid gap-4">
              {([["returns","سياسة الاستبدال والاسترجاع (14 يوم)"],["shipping","سياسة الشحن والتوصيل"],["privacy","سياسة الخصوصية"],["terms","الشروط والأحكام"]] as const).map(([k,l])=>(
                <label key={k} className={`${card} block text-sm font-bold`}>{l}
                  <textarea rows={4} className={`${input} mt-2 leading-relaxed`} placeholder={k==="privacy"||k==="terms"?"لسه ما اتكتبتش — اكتبها هنا واضغط حفظ السياسات":""} value={policies[k]} onChange={(e)=>{const n={...policies,[k]:e.target.value};setPolicies(n);saveLocal("o103-admin-policies",n);}} /></label>))}
            </div>{saveBtn("حفظ السياسات في قاعدة البيانات", () => void postContent("policies", policies, "السياسات"))}<p className="mt-3 text-sm text-slate-500">النصوص بتتحمّل من قاعدة البيانات عند فتح الداشبورد، والحفظ بيحدّث صفحات السياسات في الموقع فورًا.</p></>}

          {section === "identity" && <><h1 className="mb-4 text-2xl font-black">اللوجو والهوية</h1>
            <div className={`${card} grid gap-4 md:grid-cols-2`}>
              <label className="text-sm font-bold">اسم المتجر<input className={`${input} mt-1`} value={identity.storeName} onChange={(e)=>{const n={...identity,storeName:e.target.value};setIdentity(n);saveLocal("o103-admin-identity",n);}} /></label>
              <label className="text-sm font-bold">رفع لوجو جديد (معاينة فورية، من غير ضغط)
                <input type="file" accept="image/*" className={`${input} mt-1`} onChange={(e)=>{const f=e.target.files?.[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{const n={...identity,logo:String(r.result)};setIdentity(n);saveLocal("o103-admin-identity",n);}; r.readAsDataURL(f);}} /></label>
              <label className="text-sm font-bold">اللون الأساسي<input type="color" className="mt-1 block h-11 w-full cursor-pointer rounded-xl border" value={identity.primary} onChange={(e)=>{const n={...identity,primary:e.target.value};setIdentity(n);saveLocal("o103-admin-identity",n);}} /></label>
              <label className="text-sm font-bold">لون التمييز<input type="color" className="mt-1 block h-11 w-full cursor-pointer rounded-xl border" value={identity.accent} onChange={(e)=>{const n={...identity,accent:e.target.value};setIdentity(n);saveLocal("o103-admin-identity",n);}} /></label>
            </div>
            <div className={`${card} mt-4 flex items-center gap-4`} style={{background:identity.accent}}>
              {identity.logo ? <img src={identity.logo} alt="معاينة اللوجو" className="h-16 w-16 rounded-2xl object-contain bg-white p-1" /> : <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-2xl font-black" style={{color:identity.primary}}>3</div>}
              <div className="text-xl font-black text-white">{identity.storeName}</div>
              <span className="rounded-full px-3 py-1 text-sm font-bold text-white" style={{background:identity.primary}}>معاينة الهوية</span>
            </div>
            {saveBtn("حفظ الهوية في قاعدة البيانات", () => void saveIdentity())}<p className="mt-3 text-sm text-slate-500">المعاينة فورية، والحفظ بيخزّن اسم المتجر والألوان في قاعدة البيانات. اللوجو بيتحفظ لو رابطه http — اللوجو المرفوع من الجهاز لسه محلي لحد رفع R2 بالجودة الأصلية.</p></>}

          {section === "designs" && <><h1 className="mb-4 text-2xl font-black">التصميمات</h1>
            <div className="grid gap-3 md:grid-cols-2">
              {[["سلايدر الصفحة الرئيسية — ديسكتوب","1920×600 WebP"],["سلايدر الصفحة الرئيسية — موبايل","1080×1242 WebP"],["بانر عروض — ديسكتوب","1920×500"],["بانر عروض — موبايل","1200×480"],["صور المنتجات","1024×1024"],["صور الفئات","1200×900"],["صورة المشاركة OG","1200×630"]].map(([l,size])=>(
                <div key={l} className={card}><div className="flex items-center justify-between gap-2"><b>{l}</b><span dir="ltr" className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-700">{size}</span></div>
                <input type="file" accept="image/*" className={`${input} mt-3`} /><p className="mt-2 text-xs text-slate-500">الرفع بالجودة الأصلية من غير ضغط على R2 في مرحلة الحفظ الدائم.</p></div>))}
            </div>
            <h2 className="mb-3 mt-6 font-black">البانرات الحالية ({fmt(banners.length)})</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{banners.map((b)=><div key={b.id} className={card}><img src={b.image} alt="" className="mb-3 aspect-video w-full rounded-xl object-cover" /><div className="font-bold leading-snug">{b.title}</div></div>)}</div></>}

          {section === "seo" && <><h1 className="mb-4 text-2xl font-black">محركات البحث — Google SEO</h1>
            <div className={`${card} grid gap-4`}>
              <label className="text-sm font-bold">عنوان الموقع في جوجل (Title)<input className={`${input} mt-1`} value={seo.title} onChange={(e)=>{const n={...seo,title:e.target.value};setSeo(n);saveLocal("o103-admin-seo",n);}} /><span className="mt-1 block text-xs font-normal text-slate-500">{fmt(seo.title.length)} حرف — الأفضل أقل من ٦٠</span></label>
              <label className="text-sm font-bold">وصف الموقع (Description)<textarea rows={3} className={`${input} mt-1 leading-relaxed`} value={seo.description} onChange={(e)=>{const n={...seo,description:e.target.value};setSeo(n);saveLocal("o103-admin-seo",n);}} /><span className="mt-1 block text-xs font-normal text-slate-500">{fmt(seo.description.length)} حرف — الأفضل أقل من ١٦٠</span></label>
              <label className="text-sm font-bold">الكلمات المفتاحية<input className={`${input} mt-1`} value={seo.keywords} onChange={(e)=>{const n={...seo,keywords:e.target.value};setSeo(n);saveLocal("o103-admin-seo",n);}} /></label>
              <label className="text-sm font-bold">صورة المشاركة OG (1200×630)<input dir="ltr" className={`${input} mt-1`} placeholder="https://…" value={seo.ogImage} onChange={(e)=>{const n={...seo,ogImage:e.target.value};setSeo(n);saveLocal("o103-admin-seo",n);}} /></label>
            </div>
            {saveBtn("حفظ SEO في قاعدة البيانات", () => void postContent("seo", seo, "SEO"))}
            <div className={`${card} mt-4`}><h2 className="mb-2 font-black">معاينة نتيجة جوجل</h2>
              <div dir="ltr" className="text-left"><div className="text-sm text-slate-500">wan-zero-three.vercel.app</div><div className="text-xl text-sky-700">{seo.title}</div><p className="text-sm leading-relaxed text-slate-600">{seo.description}</p></div></div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {[["Sitemap","موجود وبيتولد تلقائيًا من المنتجات والفئات","/sitemap.xml"],["Robots.txt","موجود — الصفحات الخاصة مقفولة عن جوجل","/robots.txt"],["Google Search Console","لسه ما اتربطش — التسجيل والتحقق خطوة جاية مع الدومين",""]].map(([l,d,href])=>(
                <div key={l} className={card}><b dir="ltr">{l}</b><p className="mt-1 text-sm leading-relaxed text-slate-500">{d}</p>{href && <a dir="ltr" className="mt-2 block text-sm font-bold text-sky-600" href={href} target="_blank" rel="noreferrer">{href}</a>}</div>))}
            </div></>}

          {section === "settings" && <><h1 className="mb-4 text-2xl font-black">الإعدادات</h1>
            <div className={`${card} grid gap-4 md:grid-cols-2`}>
              {([["whatsapp", "رقم واتساب الطلبات"], ["youtube", "رابط يوتيوب"], ["instagram", "رابط إنستجرام"], ["facebook", "رابط فيسبوك"], ["tiktok", "رابط تيك توك"]] as const).map(([k, l]) => (
                <label key={k} className="text-sm font-bold">{l}<input dir="ltr" className={`${input} mt-1`} value={settings[k]} onChange={(e) => { const n = { ...settings, [k]: e.target.value }; setSettings(n); localStorage.setItem("o103-admin-settings", JSON.stringify(n)); }} /></label>
              ))}
              <p className="text-sm leading-relaxed text-slate-500">مصاريف الشحن 75 ج.م لكل الطلبات ومفيش شحن مجاني — أسعار المحافظات/المناطق هتتعدل من مكان واحد في الكود (src/lib/commerce/shipping.ts) لما توصل، مش من هنا.</p>
            </div>{saveBtn("حفظ الإعدادات في قاعدة البيانات", () => void postContent("settings", settings, "الإعدادات"))}</>}

          {formProduct !== undefined && <ProductForm initial={formProduct} categories={categories.map((c) => ({ value: c.slug, label: c.name }))} brands={brands.map((b) => ({ value: b.id, label: b.name }))} allProducts={merged.map((p) => ({ id: p.id, name: p.name }))} onSave={saveProduct} onClose={() => setFormProduct(undefined)} />}
          <button onClick={exportEdits} className="mt-6 rounded-xl bg-sky-600 px-5 py-2.5 font-black text-white">تصدير التعديلات والإعدادات JSON</button>
        </main>
      </div>
    </div>
  );
}
