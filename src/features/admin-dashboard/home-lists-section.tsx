"use client";
import { useEffect, useState } from "react";

type ListKey = "new_arrivals" | "best_sellers";
const LISTS: Array<{ key: ListKey; label: string; auto: string }> = [
  { key: "new_arrivals", label: "وصل حديثًا", auto: "أحدث المنتجات تلقائيًا" },
  { key: "best_sellers", label: "الأكثر مبيعًا", auto: "المنتجات المعلّمة «الأكثر مبيعًا» تلقائيًا" },
];

interface Props {
  /** All dashboard products, for search + names. */
  products: Array<{ slug: string; name: string }>;
  gateState: string;
}

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800";

/**
 * Curated home rails (migration 0019): pick products and their order
 * for "new arrivals" / "best sellers". An empty list means the home
 * page keeps its automatic selection.
 */
export function HomeListsSection({ products, gateState }: Props) {
  const [lists, setLists] = useState<Record<ListKey, string[]>>({
    new_arrivals: [],
    best_sellers: [],
  });
  const [unavailable, setUnavailable] = useState(false);
  const [queries, setQueries] = useState<Record<ListKey, string>>({
    new_arrivals: "",
    best_sellers: "",
  });
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (gateState !== "ok") return;
    let live = true;
    fetch("/api/admin/home-lists")
      .then(async (res) => (res.ok ? res.json() : null))
      .then((data: { lists?: Record<ListKey, string[]> | null; unavailable?: boolean } | null) => {
        if (!live || !data) return;
        if (data.lists) setLists(data.lists);
        if (data.unavailable) setUnavailable(true);
      })
      .catch(() => {});
    return () => { live = false; };
  }, [gateState]);

  const nameOf = (slug: string) =>
    products.find((p) => p.slug === slug)?.name ?? slug;

  const move = (key: ListKey, index: number, dir: -1 | 1) =>
    setLists((prev) => {
      const next = [...prev[key]];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, [key]: next };
    });

  const save = async (key: ListKey, label: string) => {
    if (gateState !== "ok") {
      setStatus("الحفظ في قاعدة البيانات محتاج دخول الأدمن وكود الحماية");
      return;
    }
    setStatus(`بيتحفظ ترتيب «${label}» في قاعدة البيانات…`);
    try {
      const res = await fetch("/api/admin/home-lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listKey: key, slugs: lists[key] }),
      });
      const data = await res.json().catch(() => ({})) as { error?: string };
      setStatus(res.ok
        ? lists[key].length
          ? `اتحفظ ترتيب «${label}» وظهر في الرئيسية فورًا`
          : `اتمسح ترتيب «${label}» — الرئيسية رجعت للاختيار التلقائي`
        : `حفظ «${label}» فشل: ${data.error ?? res.status}`);
    } catch {
      setStatus(`حفظ «${label}» فشل: تعذر الاتصال بالسيرفر`);
    }
  };

  return (
    <>
      <h1 className="mb-4 text-2xl font-black">قوائم الصفحة الرئيسية</h1>
      <p className="mb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        اختار المنتجات وترتيبها لقائمتي «وصل حديثًا» و«الأكثر مبيعًا» اللي بيظهروا
        تحت خالص في الرئيسية. لو القائمة فاضية، الموقع بيختار تلقائيًا.
      </p>
      {unavailable && (
        <p className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
          جدول قوائم الرئيسية لسه مش موجود في قاعدة البيانات (ميجرشن 0019 لسه ما
          اتطبقش) — الرئيسية شغالة بالاختيار التلقائي، والحفظ هنا هيشتغل بعد تطبيق الميجرشن.
        </p>
      )}
      {status && <p className="mb-4 text-sm font-bold">{status}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {LISTS.map(({ key, label, auto }) => {
          const query = queries[key];
          const candidates = query
            ? products
                .filter((p) => !lists[key].includes(p.slug) && (p.name.includes(query) || p.slug.includes(query.toLowerCase())))
                .slice(0, 8)
            : [];
          return (
            <section key={key} className="glass-surface rounded-2xl p-4 dark:border-slate-700 dark:bg-slate-900" aria-label={`قائمة ${label}`}>
              <h2 className="text-lg font-black">{label}</h2>
              <p className="mt-1 text-xs text-slate-500">
                {lists[key].length
                  ? `${lists[key].length} منتج بالترتيب ده`
                  : `فاضية — الموقع هيعرض ${auto}`}
              </p>
              <input
                className={`${input} mt-3`}
                placeholder={`ابحث عن منتج تضيفه لقائمة ${label}…`}
                value={query}
                onChange={(e) => setQueries((p) => ({ ...p, [key]: e.target.value }))}
              />
              {candidates.length > 0 && (
                <div className="mt-2 grid gap-1">
                  {candidates.map((p) => (
                    <button
                      key={p.slug}
                      type="button"
                      className="rounded-lg bg-slate-100 px-3 py-2 text-right text-sm font-bold dark:bg-slate-800"
                      onClick={() => {
                        setLists((prev) => ({ ...prev, [key]: [...prev[key], p.slug] }));
                        setQueries((prev) => ({ ...prev, [key]: "" }));
                      }}
                    >
                      + {p.name}
                    </button>
                  ))}
                </div>
              )}
              <ol className="mt-3 grid gap-1">
                {lists[key].map((slug, i) => (
                  <li key={slug} className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-bold dark:bg-slate-800">
                    <span className="min-w-6 text-center text-slate-500">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate">{nameOf(slug)}</span>
                    <button type="button" aria-label="تحريك لأعلى" disabled={i === 0} className="rounded-lg bg-white px-2 py-1 disabled:opacity-40 dark:bg-slate-700" onClick={() => move(key, i, -1)}>↑</button>
                    <button type="button" aria-label="تحريك لأسفل" disabled={i === lists[key].length - 1} className="rounded-lg bg-white px-2 py-1 disabled:opacity-40 dark:bg-slate-700" onClick={() => move(key, i, 1)}>↓</button>
                    <button type="button" aria-label={`حذف ${nameOf(slug)} من القائمة`} className="rounded-lg bg-red-600 px-2 py-1 text-white" onClick={() => setLists((prev) => ({ ...prev, [key]: prev[key].filter((s) => s !== slug) }))}>✕</button>
                  </li>
                ))}
              </ol>
              <button
                type="button"
                className="mt-4 rounded-xl bg-sky-600 px-5 py-2.5 font-black text-white"
                onClick={() => void save(key, label)}
              >
                حفظ ترتيب {label}
              </button>
            </section>
          );
        })}
      </div>
    </>
  );
}
