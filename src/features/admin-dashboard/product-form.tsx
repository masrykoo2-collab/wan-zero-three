"use client";
import { useEffect, useState } from "react";

export interface DashVariant {
  id?: string; labelAr: string; labelEn: string;
  priceOverride: number | null; stock: number; colorHex: string; isActive: boolean;
}
export interface DashDescriptionBlock {
  bodyAr: string; bodyEn: string; imageUrl: string;
}
// Slot 0 = المميزات (sort_order 1), slot 1 = المواصفات (sort_order 2),
// slot 2 = الاستخدامات (sort_order 3).
export const emptyDescriptionBlocks = (): DashDescriptionBlock[] => [
  { bodyAr: "", bodyEn: "", imageUrl: "" },
  { bodyAr: "", bodyEn: "", imageUrl: "" },
  { bodyAr: "", bodyEn: "", imageUrl: "" },
];
const normalizeBlocks = (blocks?: DashDescriptionBlock[]): DashDescriptionBlock[] =>
  emptyDescriptionBlocks().map((empty, i) => blocks?.[i] ?? empty);
export interface DashProductFull {
  id: string; slug: string; name: string; category: string; brand: string;
  price: number; inStock: boolean; image: string; imagesList: string[];
  description: string; video: string; featured: boolean; bestSeller: boolean;
  relatedIds: string[]; videoCoverMobile: string; videoCoverDesktop: string;
  variants: DashVariant[];
  /** Exactly 3 slots: [المميزات, المواصفات, الاستخدامات]; an all-empty slot is hidden. */
  descriptionBlocks: DashDescriptionBlock[];
}
interface Opt { value: string; label: string; }
interface Props {
  initial: DashProductFull | null;
  categories: Opt[]; brands: Opt[]; allProducts: { id: string; name: string }[];
  onSave: (p: DashProductFull) => void; onClose: () => void;
}
const input = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800";
const label = "block text-sm font-bold";
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9\u0600-\u06FF]+/g, "-").replace(/^-|-$/g, "") || `product-${Date.now()}`;
const readFiles = (files: FileList | null, cb: (urls: string[]) => void) => {
  if (!files?.length) return;
  const out: string[] = []; let done = 0;
  Array.from(files).forEach((f) => { const r = new FileReader(); r.onload = () => { out.push(String(r.result)); if (++done === files.length) cb(out); }; r.readAsDataURL(f); });
};

export function ProductForm({ initial, categories, brands, allProducts, onSave, onClose }: Props) {
  const [f, setF] = useState<DashProductFull>(() => initial ? { ...initial, variants: initial.variants ?? [], descriptionBlocks: normalizeBlocks(initial.descriptionBlocks) } : {
    id: `local-${Date.now()}`, slug: "", name: "", category: categories[0]?.value ?? "", brand: brands[0]?.value ?? "",
    price: 0, inStock: false, image: "", imagesList: [], description: "", video: "",
    featured: false, bestSeller: false, relatedIds: [], videoCoverMobile: "", videoCoverDesktop: "",
    variants: [], descriptionBlocks: emptyDescriptionBlocks(),
  });
  const [relQuery, setRelQuery] = useState("");
  // Existing product: the DB rows are the truth (stock/price/color per
  // variant), not the static catalog the dashboard list was built from.
  useEffect(() => {
    if (!initial || initial.id.startsWith("local-")) return;
    let live = true;
    fetch(`/api/admin/products?productId=${encodeURIComponent(initial.id)}&slug=${encodeURIComponent(initial.slug)}`)
      .then(async (res) => (res.ok ? res.json() : null))
      .then((data: { variants?: DashVariant[]; blocks?: DashDescriptionBlock[] | null } | null) => {
        if (!live || !data) return;
        setF((p) => ({
          ...p,
          ...(data.variants ? { variants: data.variants } : {}),
          ...(data.blocks ? { descriptionBlocks: normalizeBlocks(data.blocks) } : {}),
        }));
      })
      .catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const set = (patch: Partial<DashProductFull>) => setF((p) => ({ ...p, ...patch }));
  const relCandidates = allProducts.filter((p) => p.id !== f.id && (!relQuery || p.name.includes(relQuery))).slice(0, 8);
  const valid = f.name.trim() && f.category && f.price > 0
    && f.variants.every((v) => v.labelAr.trim());

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-3 md:p-6" role="dialog" aria-modal="true">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-5 shadow-2xl dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">{initial ? "تعديل منتج" : "إضافة منتج جديد"}</h2>
          <button onClick={onClose} className="rounded-full bg-slate-100 px-3 py-1 font-black dark:bg-slate-800" aria-label="إغلاق">✕</button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className={label}>اسم المنتج *<input className={`${input} mt-1`} value={f.name} onChange={(e) => set({ name: e.target.value, slug: initial ? f.slug : slugify(e.target.value) })} placeholder="مثال: سبيكر بلوتوث…" /></label>
          <label className={label}>رابط المنتج (Slug)<input dir="ltr" className={`${input} mt-1`} value={f.slug} onChange={(e) => set({ slug: slugify(e.target.value) })} /></label>
          <label className={label}>الفئة *<select className={`${input} mt-1`} value={f.category} onChange={(e) => set({ category: e.target.value })}>{categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></label>
          <label className={label}>البراند<select className={`${input} mt-1`} value={f.brand} onChange={(e) => set({ brand: e.target.value })}><option value="">من غير براند</option>{brands.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}</select></label>
          <label className={label}>السعر (ج.م) *<input type="number" min={0} className={`${input} mt-1`} value={f.price || ""} onChange={(e) => set({ price: Number(e.target.value) })} /></label>
          <label className="flex items-end gap-2 pb-2 text-sm font-bold"><input type="checkbox" checked={f.inStock} onChange={(e) => set({ inStock: e.target.checked })} /> متوفر في المخزن</label>
          <label className={`${label} md:col-span-2`}>الوصف الأساسي للمنتج<textarea rows={4} className={`${input} mt-1 leading-relaxed`} value={f.description} onChange={(e) => set({ description: e.target.value })} placeholder="الوصف الأساسي اللي بيظهر تحت اسم المنتج وفي «عن المنتج»…" /><span className="mt-1 block text-xs font-normal text-slate-500">ده الوصف الأساسي. المميزات والمواصفات والاستخدامات ليهم خانات لوحدهم تحت، وكل واحدة ليها صورة.</span></label>

          <div className="md:col-span-2">
            <span className={label}>المميزات والمواصفات والاستخدامات (بيظهروا تحت فيديو الشرح)</span>
            <p className="mt-1 text-xs text-slate-500">الأولى «المميزات» وبعدها «المواصفات» وبعدها «الاستخدامات»، وكل واحدة: الوصف الأول وبعده تصميمها بعرض الشاشة الكامل كامل من غير قص. الخانة الفاضية خالص (من غير وصف ولا صورة) بتختفي ومش بتظهر للعميل. الصورة بتترفع بجودتها الأصلية من غير ضغط.</p>
            <div className="mt-2 grid gap-3">
              {f.descriptionBlocks.map((block, i) => {
                const blockTitle = ["المميزات", "المواصفات", "الاستخدامات"][i] ?? "الاستخدامات";
                const setBlock = (patch: Partial<DashDescriptionBlock>) =>
                  set({ descriptionBlocks: f.descriptionBlocks.map((b, j) => j === i ? { ...b, ...patch } : b) });
                return (
                  <div key={i} className="grid gap-2 rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
                    <span className="text-sm font-black">{blockTitle}</span>
                    <label className="text-xs font-bold">وصف {blockTitle} بالعربي<textarea rows={3} className={`${input} mt-1 leading-relaxed`} value={block.bodyAr} placeholder={`اكتب وصف ${blockTitle}…`} onChange={(e) => setBlock({ bodyAr: e.target.value })} /></label>
                    <label className="text-xs font-bold">وصف {blockTitle} بالإنجليزي<textarea dir="ltr" rows={3} className={`${input} mt-1 leading-relaxed`} value={block.bodyEn} placeholder={["Features in English…", "Specifications in English…", "Uses in English…"][i]} onChange={(e) => setBlock({ bodyEn: e.target.value })} /></label>
                    <span className="text-xs font-bold">تصميم {blockTitle} — رفع صورة
                      <input type="file" accept="image/*" aria-label={`رفع صورة ${blockTitle}`} className={`${input} mt-1`} onChange={(e) => readFiles(e.target.files, (urls) => setBlock({ imageUrl: urls[0] }))} />
                    </span>
                    <label className="text-xs font-bold">أو رابط صورة {blockTitle}<input dir="ltr" className={`${input} mt-1`} value={block.imageUrl.startsWith("data:") ? "" : block.imageUrl} placeholder="https://…" onChange={(e) => setBlock({ imageUrl: e.target.value })} /></label>
                    {block.imageUrl && <span className="relative block w-full max-w-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={block.imageUrl} alt={`معاينة صورة ${blockTitle}`} className="aspect-square w-full rounded-xl object-contain bg-white" />
                      <button type="button" className="absolute left-1 top-1 rounded-full bg-red-600 px-2 text-xs font-bold text-white" onClick={() => setBlock({ imageUrl: "" })}>حذف الصورة</button>
                    </span>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-2">
            <span className={label}>صور المنتج (تقدر ترفع كذا صورة مرة واحدة، بالجودة الأصلية من غير ضغط)</span>
            <input type="file" accept="image/*" multiple className={`${input} mt-1`} onChange={(e) => readFiles(e.target.files, (urls) => set({ imagesList: [...f.imagesList, ...urls], image: f.image || urls[0] }))} />
            {f.imagesList.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{f.imagesList.map((src, i) => (
              <span key={i} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className={`h-20 w-20 rounded-xl object-cover ${f.image === src ? "ring-4 ring-sky-500" : ""}`} />
                <button title="الصورة الرئيسية" onClick={() => set({ image: src })} className="absolute bottom-1 right-1 rounded-full bg-sky-600 px-2 text-xs font-bold text-white">رئيسية</button>
                <button title="حذف الصورة" onClick={() => { const list = f.imagesList.filter((_, j) => j !== i); set({ imagesList: list, image: f.image === src ? (list[0] ?? "") : f.image }); }} className="absolute left-1 top-1 rounded-full bg-red-600 px-2 text-xs font-bold text-white">✕</button>
              </span>))}</div>}
            <p className="mt-1 text-xs text-slate-500">{f.imagesList.length} صورة — الصورة الرئيسية عليها إطار أزرق.</p>
          </div>

          <label className={`${label} md:col-span-2`}>رابط فيديو شرح المنتج (YouTube)
            <input dir="ltr" className={`${input} mt-1`} placeholder="https://www.youtube.com/watch?v=…" value={f.video} onChange={(e) => set({ video: e.target.value })} />
            <span className="mt-1 block text-xs font-normal text-slate-500">هيشتغل مضمّن في نفس مربع صفحة المنتج، مش صفحة خارجية.</span></label>

          {([["videoCoverMobile", "غلاف الفيديو — موبايل", "1080×1350 (4:5)", "aspect-[4/5] w-28"], ["videoCoverDesktop", "غلاف الفيديو — ديسكتوب", "1920×1080 (16:9)", "aspect-video w-48"]] as const).map(([key, lbl, size, cls]) => (
            <div key={key}>
              <span className={label}>{lbl} <span dir="ltr" className="rounded-full bg-sky-100 px-2 py-0.5 text-xs text-sky-700">{size}</span></span>
              <input type="file" accept="image/*" className={`${input} mt-1`} onChange={(e) => readFiles(e.target.files, (urls) => set({ [key]: urls[0] }))} />
              {f[key] ? <span className="relative mt-2 block w-fit">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f[key]} alt={`معاينة ${lbl}`} className={`${cls} rounded-xl object-cover`} />
                <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-xl text-white">▶</span></span>
              </span> : <p className="mt-1 text-xs text-slate-500">لسه ما اترفعش — ارفعه بالمقاس ده عشان يظهر مظبوط.</p>}
            </div>
          ))}

          <div className="grid gap-2 md:col-span-2 sm:grid-cols-3">
            {([["bestSeller", "في قائمة الأكثر مبيعًا 🔥"], ["featured", "منتج مميز في الرئيسية"], ["inStock", "متوفر في المخزن"]] as const).map(([key, lbl]) => (
              <label key={key} className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-sm font-bold dark:bg-slate-800">
                <input type="checkbox" checked={f[key]} onChange={(e) => set({ [key]: e.target.checked })} /> {lbl}</label>
            ))}
          </div>

          <div className="md:col-span-2">
            <span className={label}>متغيرات المنتج (مقاس / لون)</span>
            <p className="mt-1 text-xs text-slate-500">كل متغير بيظهر للعميل يختاره في صفحة المنتج. السعر الفاضي = سعر المنتج الأساسي. لو مفيش متغيرات خالص هيتستخدم المتغير الافتراضي.</p>
            <div className="mt-2 grid gap-2">
              {f.variants.map((v, i) => (
                <div key={i} className="grid gap-2 rounded-xl bg-slate-100 p-3 dark:bg-slate-800 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="text-xs font-bold">الاسم بالعربي *<input className={`${input} mt-1`} value={v.labelAr} placeholder="مثال: أسود / مقاس L" onChange={(e) => set({ variants: f.variants.map((x, j) => j === i ? { ...x, labelAr: e.target.value } : x) })} /></label>
                  <label className="text-xs font-bold">الاسم بالإنجليزي<input dir="ltr" className={`${input} mt-1`} value={v.labelEn} placeholder="Black / Size L" onChange={(e) => set({ variants: f.variants.map((x, j) => j === i ? { ...x, labelEn: e.target.value } : x) })} /></label>
                  <label className="text-xs font-bold">سعر المتغير (ج.م)<input type="number" min={0} className={`${input} mt-1`} value={v.priceOverride ?? ""} placeholder={String(f.price || "")} onChange={(e) => set({ variants: f.variants.map((x, j) => j === i ? { ...x, priceOverride: e.target.value === "" ? null : Number(e.target.value) } : x) })} /></label>
                  <label className="text-xs font-bold">المخزون<input type="number" min={0} className={`${input} mt-1`} value={v.stock} onChange={(e) => set({ variants: f.variants.map((x, j) => j === i ? { ...x, stock: Math.max(0, Number(e.target.value) || 0) } : x) })} /></label>
                  <label className="text-xs font-bold">لون المتغير (اختياري)
                    <span className="mt-1 flex items-center gap-2">
                      <input type="color" aria-label="اختيار اللون" className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-white p-1 dark:border-slate-600 dark:bg-slate-800" value={/^#[0-9a-fA-F]{6}$/.test(v.colorHex) ? v.colorHex : "#000000"} onChange={(e) => set({ variants: f.variants.map((x, j) => j === i ? { ...x, colorHex: e.target.value } : x) })} />
                      <input dir="ltr" className={input} value={v.colorHex} placeholder="#111111" onChange={(e) => set({ variants: f.variants.map((x, j) => j === i ? { ...x, colorHex: e.target.value } : x) })} />
                      {v.colorHex && <button type="button" className="shrink-0 text-xs font-bold text-red-600" onClick={() => set({ variants: f.variants.map((x, j) => j === i ? { ...x, colorHex: "" } : x) })}>من غير لون</button>}
                    </span></label>
                  <label className="flex items-end gap-2 pb-2 text-sm font-bold"><input type="checkbox" checked={v.isActive} onChange={(e) => set({ variants: f.variants.map((x, j) => j === i ? { ...x, isActive: e.target.checked } : x) })} /> ظاهر للعميل</label>
                  <span className="flex items-end pb-1"><button type="button" className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white" onClick={() => set({ variants: f.variants.filter((_, j) => j !== i) })}>حذف المتغير</button></span>
                </div>
              ))}
            </div>
            <button type="button" className="mt-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-black text-white" onClick={() => set({ variants: [...f.variants, { labelAr: "", labelEn: "", priceOverride: null, stock: 0, colorHex: "", isActive: true }] })}>+ إضافة متغير</button>
          </div>

          <div className="md:col-span-2">
            <span className={label}>اقتراحات لمنتجات تانية (هيظهر كاقتراح مع المنتجات دي)</span>
            <input className={`${input} mt-1`} placeholder="ابحث عن منتج تضيفه كاقتراح…" value={relQuery} onChange={(e) => setRelQuery(e.target.value)} />
            {relQuery && <div className="mt-2 grid gap-1">{relCandidates.map((p) => (
              <button key={p.id} disabled={f.relatedIds.includes(p.id)} onClick={() => set({ relatedIds: [...f.relatedIds, p.id] })}
                className="rounded-lg bg-slate-100 px-3 py-2 text-right text-sm font-bold disabled:opacity-40 dark:bg-slate-800">+ {p.name}</button>))}</div>}
            {f.relatedIds.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{f.relatedIds.map((id) => (
              <span key={id} className="rounded-full bg-sky-100 px-3 py-1 text-sm font-bold text-sky-800">
                {allProducts.find((p) => p.id === id)?.name ?? id}
                <button className="mr-2 text-red-600" onClick={() => set({ relatedIds: f.relatedIds.filter((x) => x !== id) })}>✕</button></span>))}</div>}
          </div>
        </div>
        <div className="mt-6 flex gap-2">
          <button disabled={!valid} onClick={() => onSave({ ...f, slug: f.slug || slugify(f.name) })} className="flex-1 rounded-xl bg-sky-600 px-5 py-3 font-black text-white disabled:opacity-40">{initial ? "حفظ التعديلات" : "إضافة المنتج"}</button>
          <button onClick={onClose} className="rounded-xl bg-slate-200 px-5 py-3 font-black dark:bg-slate-700">إلغاء</button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">في نسخة التجربة الحفظ بيروح لقاعدة البيانات ويظهر في الموقع فورًا. الصور الجديدة من جهازك لسه محتاجة رفع R2 بجودتها الأصلية.</p>
      </div>
    </div>
  );
}
