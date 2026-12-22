"use client";
import { useState } from "react";

export interface DashProductFull {
  id: string; slug: string; name: string; category: string; brand: string;
  price: number; inStock: boolean; image: string; imagesList: string[];
  description: string; video: string; featured: boolean; bestSeller: boolean;
  relatedIds: string[]; videoCoverMobile: string; videoCoverDesktop: string;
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
  const [f, setF] = useState<DashProductFull>(() => initial ?? {
    id: `local-${Date.now()}`, slug: "", name: "", category: categories[0]?.value ?? "", brand: brands[0]?.value ?? "",
    price: 0, inStock: false, image: "", imagesList: [], description: "", video: "",
    featured: false, bestSeller: false, relatedIds: [], videoCoverMobile: "", videoCoverDesktop: "",
  });
  const [relQuery, setRelQuery] = useState("");
  const set = (patch: Partial<DashProductFull>) => setF((p) => ({ ...p, ...patch }));
  const relCandidates = allProducts.filter((p) => p.id !== f.id && (!relQuery || p.name.includes(relQuery))).slice(0, 8);
  const valid = f.name.trim() && f.category && f.price > 0;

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
          <label className={`${label} md:col-span-2`}>وصف المنتج<textarea rows={4} className={`${input} mt-1 leading-relaxed`} value={f.description} onChange={(e) => set({ description: e.target.value })} placeholder="كل تفاصيل المنتج ومميزاته…" /></label>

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
