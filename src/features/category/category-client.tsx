"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { ArrowsDownUp, Funnel, Sparkle } from "@phosphor-icons/react";
import { cn } from "@/lib/utils/cn";
import { Link } from "@/lib/i18n/navigation";
import { localeHref } from "@/lib/i18n/locale-href";
import { ProductCard } from "@/shared/ui";
import type { Category, Product } from "@/types/commerce";

interface CategoryClientProps {
  category: Category;
  products: Product[];
  locale: string;
}

type SortKey = "default" | "price-asc" | "price-desc";
type QuickFilter = "all" | "best-sellers" | "under-500" | "lowest-price";

export function CategoryClient({ category, products, locale }: CategoryClientProps) {
  const isAr = locale === "ar";
  const catName = category.name[isAr ? "ar" : "en"] ?? category.name.ar;
  const catDesc = category.description[isAr ? "ar" : "en"] ?? category.description.ar;
  const brands = useMemo(() => category.brands ?? [], [category.brands]);

  const [sort, setSort] = useState<SortKey>("default");
  const [filterInStock, setFilterInStock] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [quick, setQuick] = useState<QuickFilter>("all");
  const productsRef = useRef<HTMLElement>(null);

  // Refresh to the first product whenever a filter/sort is chosen.
  function scrollToFirstProduct() {
    requestAnimationFrame(() => {
      productsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // Brand chips: registry brands for this category + any brandId present in
  // products but not registered yet. Counts come from real products only.
  const brandChips = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      if (product.brandId) counts.set(product.brandId, (counts.get(product.brandId) ?? 0) + 1);
    }
    const chips = brands.map((brand) => ({
      id: brand.id,
      name: brand.name[isAr ? "ar" : "en"] ?? brand.name.ar,
      count: counts.get(brand.id) ?? 0,
    }));
    for (const [id, count] of counts) {
      if (!chips.some((chip) => chip.id === id)) chips.push({ id, name: id, count });
    }
    return chips;
  }, [brands, products, isAr]);

  const visibleProducts = useMemo(() => {
    let list = products.filter((product) =>
      selectedBrand === "all" || product.brandId === selectedBrand
    );
    if (filterInStock) list = list.filter((product) => product.inStock);
    if (quick === "under-500") list = list.filter((product) => product.price < 500);
    if (quick === "lowest-price") list = [...list].sort((a, b) => a.price - b.price);
    if (quick === "best-sellers") {
      // No sales field yet on most products: rank by real salesCount when
      // present, then featured, then newest. Nothing is invented.
      list = [...list].sort((a, b) =>
        (b.salesCount ?? 0) - (a.salesCount ?? 0) ||
        Number(b.featured ?? false) - Number(a.featured ?? false) ||
        b.addedAt.localeCompare(a.addedAt)
      );
    }
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, selectedBrand, filterInStock, sort, quick]);

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: "default", label: isAr ? "الافتراضي" : "Default" },
    { key: "price-asc", label: isAr ? "السعر: الأقل" : "Price: Low" },
    { key: "price-desc", label: isAr ? "السعر: الأعلى" : "Price: High" },
  ];
  const hasFilters = selectedBrand !== "all" || filterInStock || sort !== "default" || quick !== "all";

  function resetFilters() {
    setSelectedBrand("all");
    setFilterInStock(false);
    setSort("default");
    setQuick("all");
  }

  const quickOptions: { key: QuickFilter; label: string }[] = [
    { key: "all", label: isAr ? "الكل" : "All" },
    { key: "best-sellers", label: isAr ? "الأكثر مبيعًا 🔥" : "Best sellers 🔥" },
    { key: "under-500", label: isAr ? "تحت 500 ج" : "Under 500 EGP" },
    { key: "lowest-price", label: isAr ? "الأقل سعرًا" : "Lowest price" },
  ];

  const isComingSoon = Boolean(category.comingSoon);

  return (
    <div className="relative min-h-[70vh] bg-canvas pb-32 md:pb-16">
      <div className={cn(isComingSoon && "pointer-events-none select-none blur-md opacity-55 transition-all")}>
      {/* Static image-only category banner */}
      <figure className="px-4 pt-4 sm:px-6">
        <div className="relative mx-auto aspect-video w-full max-w-[var(--max-width-content)] overflow-hidden rounded-2xl border border-card-border bg-[#0b111a] shadow-[var(--shadow-card)]">
          <Image
            src={category.bannerImage ?? category.image}
            alt={catName}
            fill
            priority
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 96vw, 1280px"
            className="object-cover object-center"
          />
        </div>
      </figure>

      {/* Category identity and brand choices */}
      <section aria-labelledby="category-title" className="px-4 pt-5 sm:px-6">
        <div className="mx-auto max-w-[var(--max-width-content)]">
          <div className="min-w-0">
            {brands.length > 0 && (
              <p className="text-label-sm font-semibold text-accent">
                {isAr ? "تصفح حسب العلامة" : "BROWSE BY BRAND"}
              </p>
            )}
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 id="category-title" className="text-heading-4 text-ink-primary sm:text-heading-3">
                {catName}
              </h1>
              <span className="text-body-sm text-ink-muted">
                {products.length} {isAr ? "منتج" : "products"}
              </span>
            </div>
            <p className="text-body-sm mt-1 max-w-2xl text-ink-secondary">{catDesc}</p>
          </div>

          {brandChips.length > 0 && (
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label={isAr ? "براندات الفئة" : "Category brands"}>
              {brandChips.map((chip) => {
                const selected = selectedBrand === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedBrand(selected ? "all" : chip.id)}
                    className={cn(
                      "flex min-h-14 shrink-0 flex-col items-center justify-center rounded-2xl border px-5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                      selected
                        ? "border-accent bg-accent text-white"
                        : "border-card-border bg-card text-ink-primary hover:border-accent"
                    )}
                  >
                    <span className="text-sm font-bold" dir="auto">{chip.name}</span>
                    <span className={cn("text-xs", selected ? "text-white/85" : "text-ink-muted")}>{chip.count}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label={isAr ? "فلاتر سريعة" : "Quick filters"}>
            {quickOptions.map((option) => {
              const selected = quick === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => { setQuick(option.key); if (option.key === "all") setSelectedBrand("all"); scrollToFirstProduct(); }}
                  className={cn(
                    "min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    selected
                      ? "border-ink-primary bg-ink-primary text-canvas"
                      : "border-card-border bg-card text-ink-secondary hover:border-accent"
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Catalog controls and products */}
      <section ref={productsRef} aria-labelledby="products-title" className="mx-auto max-w-[var(--max-width-content)] scroll-mt-24 px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-card-border pb-3">
          <h2 id="products-title" className="text-heading-5 text-ink-primary">
            {isAr ? "منتجات الفئة" : "Category Products"}
            <span className="text-body-sm ms-2 font-normal text-ink-muted" dir="ltr">
              ({visibleProducts.length})
            </span>
          </h2>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-11 rounded-xl px-3 text-sm font-medium text-accent hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {isAr ? "مسح الفلاتر" : "Clear filters"}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          <button
            type="button"
            aria-pressed={filterInStock}
            onClick={() => setFilterInStock((current) => !current)}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              filterInStock
                ? "border-accent bg-accent/10 text-accent"
                : "border-card-border bg-card text-ink-secondary hover:border-accent"
            )}
          >
            <Funnel size={16} aria-hidden="true" />
            {isAr ? "تصفية: المتوفر فقط" : "Filter: In stock only"}
          </button>

          <label className="inline-flex min-h-11 items-center gap-2 text-sm text-ink-secondary">
            <ArrowsDownUp size={16} aria-hidden="true" />
            <span>{isAr ? "ترتيب حسب" : "Sort by"}</span>
            <select
              value={sort}
              onChange={(event) => { setSort(event.target.value as SortKey); scrollToFirstProduct(); }}
              className="min-h-11 rounded-xl border border-border-interactive bg-card px-3 text-sm text-ink-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {sortOptions.map((option) => (
                <option key={option.key} value={option.key}>{option.label}</option>
              ))}
            </select>
          </label>
        </div>

        {visibleProducts.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-base font-semibold text-ink-primary">
              {category.comingSoon
                ? isAr ? "الفئة ستتوفر قريباً" : "This category is coming soon"
                : products.length === 0
                  ? isAr ? "لا توجد منتجات في هذه الفئة حالياً" : "No products in this category yet"
                  : isAr ? "لا توجد منتجات مطابقة للفلاتر" : "No products match these filters"}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-11 rounded-xl border border-border-interactive bg-card px-4 text-sm font-medium text-ink-primary hover:border-accent"
              >
                {isAr ? "إعادة ضبط الفلاتر" : "Reset filters"}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 pb-8 sm:grid-cols-3 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                href={localeHref(locale, `/product/${product.slug}`)}
              />
            ))}
          </div>
        )}
      </section>
      </div>

      {isComingSoon && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-canvas/35 px-4 backdrop-blur-md">
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-card-border/80 bg-card/90 p-7 text-center shadow-[0_24px_60px_-15px_rgba(13,148,136,0.3)] backdrop-blur-xl sm:p-9">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 start-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl"
            />
            <span className="relative mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent shadow-sm">
              <Sparkle size={28} weight="fill" aria-hidden="true" />
            </span>
            <p className="relative mt-4 text-xs font-bold tracking-wider text-accent uppercase">
              {catName}
            </p>
            <h1 className="relative mt-2 text-3xl font-extrabold tracking-tight text-ink-primary sm:text-4xl">
              {isAr ? "قريباً" : "Coming Soon"}
            </h1>
            <p className="relative mt-3 text-sm leading-relaxed text-ink-secondary">
              {isAr
                ? "نجهّز حالياً تشكيلة مميزة لهذه الفئة بأفضل الأسعار والضمان. ترقبوا الإطلاق قريباً!"
                : "We are curating an exclusive lineup for this category. Stay tuned!"}
            </p>
            <Link
              href="/"
              className="relative mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-6 text-sm font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
            >
              {isAr ? "العودة للرئيسية" : "Back to home"}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
