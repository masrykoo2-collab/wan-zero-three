"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowsDownUp, Funnel } from "@phosphor-icons/react";
import { cn } from "@/lib/utils/cn";
import { Link } from "@/lib/i18n/navigation";
import { localeHref } from "@/lib/i18n/locale-href";
import { ProductCard } from "@/shared/ui";
import { BrandCarousel } from "@/features/category/components/brand-carousel";
import type { Category, Product } from "@/types/commerce";

interface CategoryClientProps {
  category: Category;
  products: Product[];
  locale: string;
}

type SortKey = "default" | "price-asc" | "price-desc";

export function CategoryClient({ category, products, locale }: CategoryClientProps) {
  const isAr = locale === "ar";
  const catName = category.name[isAr ? "ar" : "en"] ?? category.name.ar;
  const catDesc = category.description[isAr ? "ar" : "en"] ?? category.description.ar;
  const brands = category.brands ?? [];

  const [sort, setSort] = useState<SortKey>("default");
  const [filterInStock, setFilterInStock] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState("all");

  const visibleProducts = useMemo(() => {
    let list = products.filter((product) =>
      selectedBrand === "all" || product.brandId === selectedBrand
    );
    if (filterInStock) list = list.filter((product) => product.inStock);
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, selectedBrand, filterInStock, sort]);

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: "default", label: isAr ? "الافتراضي" : "Default" },
    { key: "price-asc", label: isAr ? "السعر: الأقل" : "Price: Low" },
    { key: "price-desc", label: isAr ? "السعر: الأعلى" : "Price: High" },
  ];
  const hasFilters = selectedBrand !== "all" || filterInStock || sort !== "default";

  function resetFilters() {
    setSelectedBrand("all");
    setFilterInStock(false);
    setSort("default");
  }

  return (
    <div className="min-h-screen bg-canvas pb-32 md:pb-16">
      {/* Static image-only category banner */}
      <figure className="px-4 pt-4 sm:px-6">
        <div className="relative mx-auto h-52 max-w-[var(--max-width-content)] overflow-hidden rounded-2xl bg-card sm:h-64 lg:h-[320px]">
          <Image
            src={category.bannerImage ?? category.image}
            alt={catName}
            fill
            priority
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 96vw, 1280px"
            className="object-cover"
          />
        </div>
      </figure>

      {/* Category identity and brand choices */}
      <section aria-labelledby="category-title" className="px-4 pt-5 sm:px-6">
        <div className="mx-auto max-w-[var(--max-width-content)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-label-sm font-semibold text-accent">
                {isAr ? "تصفح حسب العلامة" : "BROWSE BY BRAND"}
              </p>
              <h1 id="category-title" className="text-heading-4 mt-1 text-ink-primary sm:text-heading-3">
                {catName}
              </h1>
              <p className="text-body-sm mt-1 max-w-2xl text-ink-secondary">{catDesc}</p>
            </div>
            <Link
              href="/categories"
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-card-border bg-card px-3 text-sm font-medium text-ink-secondary hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
              {isAr ? "كل الفئات" : "All Categories"}
            </Link>
          </div>

          {brands.length > 0 && (
            <BrandCarousel
              brands={brands}
              selectedBrand={selectedBrand}
              isAr={isAr}
              onSelect={setSelectedBrand}
            />
          )}
        </div>
      </section>

      {/* Catalog controls and products */}
      <section aria-labelledby="products-title" className="mx-auto max-w-[var(--max-width-content)] px-4 pt-6 sm:px-6">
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
            {isAr ? "المتوفر فقط" : "In stock only"}
          </button>

          <label className="inline-flex min-h-11 items-center gap-2 text-sm text-ink-secondary">
            <ArrowsDownUp size={16} aria-hidden="true" />
            <span>{isAr ? "ترتيب حسب" : "Sort by"}</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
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
  );
}
