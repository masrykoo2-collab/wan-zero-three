"use client";
import { useMemo, useState } from "react";
import { ProductForm, type DashProductFull } from "./product-form";

export type DashProduct = DashProductFull & { images: number };
export interface DashCategory { slug: string; name: string; count: number; brands: number; }
export interface DashBrand { id: string; name: string; categories: string[]; count: number; }
export interface DashBanner { id: string; title: string; image: string; }
interface Props { products: DashProduct[]; categories: DashCategory[]; brands: DashBrand[]; banners: DashBanner[]; gateState: string; }
type Edit = { price?: number; inStock?: boolean; video?: string };
const SECTIONS = [
  ["overview", "نظرة عامة", "▦"], ["products", "المنتجات", "▤"], ["catalog", "الفئات والبراندات", "◈"],
  ["orders", "الطلبات", "▣"], ["banners", "البانرات والصفحة الرئيسية", "▭"], ["videos", "فيديوهات الشرح", "▶"],
  ["policies", "السياسات", "§"], ["identity", "اللوجو والهوية", "◆"], ["designs", "التصميمات", "▧"], ["seo", "محركات البحث SEO", "⌕"], ["settings", "الإعدادات", "⚙"],
] as const;
type Section = (typeof SECTIONS)[number][0];
const fmt = (n: number) => n.toLocaleString("ar-EG");

export function AdminDashboard({ products, categories, brands, banners, gateState }: Props) {
  const [section, setSection] = useState<Section>("overview");
  const [query, setQuery] = useState(""); const [cat, setCat] = useState("all"); const [brand, setBrand] = useState("all");
  const [page, setPage] = useState(1); const [edits, setEdits] = useState<Record<string, Edit>>(() => { try { return JSON.parse(localStorage.getItem("o103-admin-edits") ?? "{}"); } catch { return {}; } });
  const [custom, setCustom] = useState<DashProductFull[]>(() => { try { return JSON.parse(localStorage.getItem("o103-admin-custom-products") ?? "[]"); } catch { return []; } });
  const [deleted, setDeleted] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem("o103-admin-deleted") ?? "[]"); } catch { return []; } });
  const [formProduct, setFormProduct] = useState<DashProductFull | null | undefined>(undefined);
  const [orderQuery, setOrderQuery] = useState(""); const [orderStatus, setOrderStatus] = useState("all"); const [selectedOrder, setSelectedOrder] = useState<null>(null);
  const [policies, setPolicies] = useState(() => { try { return { returns: "الاستبدال والاسترجاع خلال 14 يوم. عيب الصناعة: استبدال جديد وشحن مجاني بالكامل. الاسترجاع بدون عيب: خصم مصاريف شحن المرتجع فقط، وتحويل المبلغ فور استلام المنتج وفحصه.", shipping: "الشحن 75 ج.م، ومجاني من 3,000 ج.م. التوصيل خلال يومين عمل داخل القاهرة والجيزة، و4 أيام عمل لباقي المحافظات.", privacy: "", terms: "", ...JSON.parse(localStorage.getItem("o103-admin-policies") ?? "{}") }; } catch { return { returns: "", shipping: "", privacy: "", terms: "" }; } });
  const [identity, setIdentity] = useState(() => { try { return { storeName: "One Zero Three — وان زيرو ثري", primary: "#0284c7", accent: "#0f172a", logo: "", ...JSON.parse(localStorage.getItem("o103-admin-identity") ?? "{}") }; } catch { return { storeName: "One Zero Three", primary: "#0284c7", accent: "#0f172a", logo: "" }; } });
  const [seo, setSeo] = useState(() => { try { return { title: "One Zero Three — إكسسوارات الموبايل ومعدات صُنّاع المحتوى", description: "One Zero Three — أفضل سعر في مصر لإكسسوارات الموبايل، السماعات، الساعات الذكية، الشواحن، ومعدات صناعة المحتوى.", keywords: "إكسسوارات موبايل، سماعات، ساعات ذكية، شواحن، باور بنك، One Zero Three", ogImage: "", ...JSON.parse(localStorage.getItem("o103-admin-seo") ?? "{}") }; } catch { return { title: "", description: "", keywords: "", ogImage: "" }; } });
  const saveLocal = (k: string, v: object) => localStorage.setItem(k, JSON.stringify(v));
  const [saveStatus, setSaveStatus] = useState("");
  const [settings, setSettings] = useState({ whatsapp: "201094885643", shipping: 75, freeFrom: 3000, youtube: "https://www.youtube.com/@oneoth", instagram: "", facebook: "", tiktok: "" });
  const saveEdit = (id: string, e: Edit) => setEdits((p) => { const n = { ...p, [id]: { ...p[id], ...e } }; localStorage.setItem("o103-admin-edits", JSON.stringify(n)); return n; });
  const merged = useMemo(() => [...custom.map((p) => ({ ...p, images: p.imagesList.length })), ...products.filter((p) => !deleted.includes(p.id)).map((p) => ({ ...p, ...edits[p.id], images: (edits[p.id] as Partial<DashProductFull> | undefined)?.imagesList?.length ?? p.images }))], [products, edits, custom, deleted]);
  const persistProduct = async (prod: DashProductFull) => {
    if (gateState !== "ok") return;
    setSaveStatus("بيتحفظ في قاعدة البيانات…");
    try {
      const res = await fetch("/api/admin/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ product: prod }) });
      const data = await res.json().catch(() => ({}));
      setSaveStatus(res.ok ? `اتحفظ في قاعدة البيانات وظهر في الموقع فورًا${data.skippedDataUrls ? ` (صور محلية لسه محتاجة رفع R2: ${data.skippedDataUrls})` : ""}` : `الحفظ في قاعدة البيانات فشل: ${data.error ?? res.status}`);
    } catch { setSaveStatus("الحفظ في قاعدة البيانات فشل: تعذر الاتصال بالسيرفر"); }
  };
  const saveProduct = (prod: DashProductFull) => {
    void persistProduct(prod);
    if (custom.some((p) => p.id === prod.id)) { const n = custom.map((p) => p.id === prod.id ? prod : p); setCustom(n); localStorage.setItem("o103-admin-custom-products", JSON.stringify(n)); }
    else if (products.some((p) => p.id === prod.id)) saveEdit(prod.id, prod as unknown as Edit);
    else { const n = [prod, ...custom]; setCustom(n); localStorage.setItem("o103-admin-custom-products", JSON.stringify(n)); }
    setFormProduct(undefined);
  };
  const deleteProduct = (prod: DashProduct) => {
    if (!window.confirm(`حذف «${prod.name}» من الداشبورد؟`)) return;
    if (gateState === "ok") {
      setSaveStatus("بيتحذف من الموقع…");
      void fetch("/api/admin/products", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: prod.id }) })
        .then(async (res) => { const data = await res.json().catch(() => ({})); setSaveStatus(res.ok ? "اتحذف من الموقع فورًا (مخفي من قاعدة البيانات)" : `الحذف فشل: ${data.error ?? res.status}`); })
        .catch(() => setSaveStatus("الحذف فشل: تعذر الاتصال بالسيرفر"));
    }
    if (custom.some((p) => p.id === prod.id)) { const n = custom.filter((p) => p.id !== prod.id); setCustom(n); localStorage.setItem("o103-admin-custom-products", JSON.stringify(n)); }
    else { const n = [...deleted, prod.id]; setDeleted(n); localStorage.setItem("o103-admin-deleted", JSON.stringify(n)); }
  };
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
  const card = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900";
  const input = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800";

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
              ? <><b>الداشبورد شغالة على اللايف:</b> دخول الأدمن وكود الحماية (aal2) متحققين. تعديلات المنتجات بتتحفظ في قاعدة البيانات وتظهر في صفحات المنتج والفئات فورًا. باقي الأقسام لسه محليًا/مسودة.{saveStatus ? <> — <b>{saveStatus}</b></> : null}</>
              : <><b>مرحلة 1 محلية:</b> البيانات حقيقية من كتالوج الموقع. التعديلات بتتحفظ في متصفحك بس وتقدر تصدّرها JSON — الحفظ الدائم على Supabase وتفعيل دخول الأدمن + TOTP في المرحلة الجاية. (بوابة الدخول لسه غير مهيأة في البيئة دي.)</>}
          </div>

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
              <div className={card}><h2 className="mb-3 font-black">الفئات ({fmt(categories.length)})</h2>{categories.map((c) => <div key={c.slug} className="flex justify-between border-b border-slate-100 py-2 text-sm dark:border-slate-800"><b>{c.name}</b><span>{fmt(c.count)} منتج · {fmt(c.brands)} براند</span></div>)}</div>
              <div className={card}><h2 className="mb-3 font-black">البراندات ({fmt(brands.length)})</h2><div className="max-h-[600px] overflow-auto">{brands.map((b) => <div key={b.id} className="flex justify-between border-b border-slate-100 py-2 text-sm dark:border-slate-800"><b dir="ltr">{b.name}</b><span>{fmt(b.count)} منتج · {b.categories.map(catName).join("، ")}</span></div>)}</div></div>
            </div>
          </>}

          {section === "orders" && <><h1 className="mb-4 text-2xl font-black">الطلبات اللي جاية من الموقع</h1>
            <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5">{["جديد","قيد التأكيد","تم الشحن","تم التوصيل","ملغي"].map((st)=><div key={st} className={card}><div className="text-sm text-slate-500">{st}</div><div className="mt-1 text-3xl font-black text-sky-600">0</div></div>)}</div>
            <div className="mb-4 grid gap-2 md:grid-cols-2">
              <input className={input} placeholder="ابحث برقم الطلب أو اسم العميل أو التليفون…" value={orderQuery} onChange={(e)=>setOrderQuery(e.target.value)} />
              <select className={input} value={orderStatus} onChange={(e)=>setOrderStatus(e.target.value)}><option value="all">كل الحالات</option>{["جديد","قيد التأكيد","تم الشحن","تم التوصيل","ملغي"].map((st)=><option key={st}>{st}</option>)}</select>
            </div>
            <div className={card}>
              <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm"><thead><tr className="border-b text-slate-500">{["رقم الطلب","العميل","التليفون / واتساب","المنتجات","الإجمالي","الحالة",""].map((h)=><th key={h} className="p-2 text-right font-bold">{h}</th>)}</tr></thead>
              <tbody><tr><td colSpan={7} className="p-6 text-center leading-relaxed text-slate-500">لسه مفيش طلبات محفوظة — الطلبات الحالية بتروح واتساب بس ({settings.whatsapp}). أول ما يتربط حفظ الطلبات في Supabase، كل طلب من الموقع هيتسجل هنا قبل فتح واتساب: العميل، المنتجات والكميات، الإجمالي والشحن، الحالة، وزر واتساب للعميل، وتفاصيل كاملة في درج جانبي عند الدوس على الطلب.</td></tr></tbody></table></div>
            </div>
            {selectedOrder && <div className="fixed inset-y-0 left-0 z-50 w-full max-w-md bg-white p-5 shadow-2xl dark:bg-slate-900"><button onClick={()=>setSelectedOrder(null)} className="font-black">✕ إغلاق</button></div>}
          </>}

          {section === "banners" && <><h1 className="mb-4 text-2xl font-black">البانرات والصفحة الرئيسية</h1>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{banners.map((b) => <div key={b.id} className={card}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={b.image} alt="" className="mb-3 aspect-video w-full rounded-xl object-cover" /><div className="font-bold leading-snug">{b.title}</div></div>)}</div>
            <p className="mt-4 text-sm text-slate-500">تعديل البانرات وترتيب أقسام الرئيسية بيتربط بجدول محتوى الصفحة الرئيسية في Supabase في المرحلة الجاية.</p></>}

          {section === "videos" && <><h1 className="mb-4 text-2xl font-black">فيديوهات الشرح</h1>
            <div className="mb-4 grid grid-cols-2 gap-3"><div className={card}><div className="text-sm text-slate-500">لها فيديو</div><div className="text-3xl font-black text-sky-600">{fmt(withVideo)}</div></div>
            <div className={card}><div className="text-sm text-slate-500">من غير فيديو (بيشغّل فيديو القناة)</div><div className="text-3xl font-black text-sky-600">{fmt(merged.length - withVideo)}</div></div></div>
            <p className="text-sm leading-relaxed">حط رابط فيديو أي منتج من قسم المنتجات، وهيشتغل مضمّن في نفس مربع صفحة المنتج. القناة: <a className="font-bold text-sky-600" dir="ltr" href={settings.youtube} target="_blank" rel="noreferrer">@oneoth</a></p></>}

          {section === "policies" && <><h1 className="mb-4 text-2xl font-black">سياسات المتجر</h1>
            <div className="grid gap-4">
              {([["returns","سياسة الاستبدال والاسترجاع (14 يوم)"],["shipping","سياسة الشحن والتوصيل"],["privacy","سياسة الخصوصية"],["terms","الشروط والأحكام"]] as const).map(([k,l])=>(
                <label key={k} className={`${card} block text-sm font-bold`}>{l}
                  <textarea rows={4} className={`${input} mt-2 leading-relaxed`} placeholder={k==="privacy"||k==="terms"?"لسه ما اتكتبتش — اكتبها هنا وهتتحفظ محليًا لحد ربط Supabase":""} value={policies[k]} onChange={(e)=>{const n={...policies,[k]:e.target.value};setPolicies(n);saveLocal("o103-admin-policies",n);}} /></label>))}
            </div><p className="mt-3 text-sm text-slate-500">النصوص الحالية مأخوذة من صفحات الموقع الفعلية. الحفظ الدائم والنشر التلقائي على صفحات السياسات في مرحلة Supabase.</p></>}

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
            <p className="mt-3 text-sm text-slate-500">المعاينة فورية والحفظ محلي دلوقتي؛ تطبيق اللوجو والألوان على الموقع كله بيتربط بجدول الهوية في Supabase ورفع الصورة على R2 بالجودة الأصلية.</p></>}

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
              <label className="text-sm font-bold">الشحن (ج.م)<input type="number" className={`${input} mt-1`} value={settings.shipping} onChange={(e) => setSettings({ ...settings, shipping: Number(e.target.value) })} /></label>
              <label className="text-sm font-bold">شحن مجاني من (ج.م)<input type="number" className={`${input} mt-1`} value={settings.freeFrom} onChange={(e) => setSettings({ ...settings, freeFrom: Number(e.target.value) })} /></label>
            </div></>}

          {formProduct !== undefined && <ProductForm initial={formProduct} categories={categories.map((c) => ({ value: c.slug, label: c.name }))} brands={brands.map((b) => ({ value: b.id, label: b.name }))} allProducts={merged.map((p) => ({ id: p.id, name: p.name }))} onSave={saveProduct} onClose={() => setFormProduct(undefined)} />}
          <button onClick={exportEdits} className="mt-6 rounded-xl bg-sky-600 px-5 py-2.5 font-black text-white">تصدير التعديلات والإعدادات JSON</button>
        </main>
      </div>
    </div>
  );
}
