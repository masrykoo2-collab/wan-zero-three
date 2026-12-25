"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { MagnifyingGlass, X, ArrowUpRight } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { formatMoney } from "@/lib/commerce/format";
import type { Locale } from "@/lib/i18n/routing";
import type { HomeCategoryItem } from "../category-section";
import { CategoryIcon } from "../category-section/category-icon";

interface SearchResult {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
}

interface SearchModalProps {
  open: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onClose: () => void;
  categories: HomeCategoryItem[];
  locale: Locale;
}

export function SearchModal({
  open,
  query,
  onQueryChange,
  onClose,
  categories,
  locale,
}: SearchModalProps) {
  const t = useTranslations("header");
  const tA11y = useTranslations("a11y");
  // Tagged with its query so stale results never show for a new term.
  const [searchState, setSearchState] = useState<{
    forQuery: string;
    results: SearchResult[];
    failed: boolean;
  }>({ forQuery: "", results: [], failed: false });

  const trimmedQuery = query.trim();

  // Debounced server search (DB catalog when live, static otherwise);
  // the modal no longer bundles the whole PRODUCTS catalog.
  useEffect(() => {
    if (!open || !trimmedQuery) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(trimmedQuery)}&locale=${locale}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error(`search ${response.status}`);
        const data: unknown = await response.json();
        const raw =
          data && typeof data === "object" && "results" in data
            ? (data as { results: unknown }).results
            : [];
        const results = (Array.isArray(raw) ? raw : []).flatMap((item) => {
            if (!item || typeof item !== "object") return [];
            const r = item as Record<string, unknown>;
            // name is a string per locale; tolerate a localized object too.
            const name =
              typeof r.name === "string"
                ? r.name
                : r.name && typeof r.name === "object"
                  ? ((r.name as Record<string, unknown>)[locale] ??
                    (r.name as Record<string, unknown>).ar)
                  : undefined;
            if (typeof r.slug !== "string" || typeof name !== "string") return [];
            return [
              {
                id: typeof r.id === "string" ? r.id : r.slug,
                slug: r.slug,
                name,
                price: typeof r.price === "number" ? r.price : Number(r.price) || 0,
                image: typeof r.image === "string" ? r.image : "",
              },
            ];
        });
        setSearchState({ forQuery: trimmedQuery, results, failed: false });
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        setSearchState({ forQuery: trimmedQuery, results: [], failed: true });
      }
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, trimmedQuery, locale]);

  if (!open) return null;

  const trimmed = trimmedQuery.toLowerCase();
  const filteredCategories = trimmed
    ? categories.filter(
        (cat) =>
          Boolean(cat.categorySlug) &&
          (cat.label.ar.toLowerCase().includes(trimmed) ||
            cat.label.en.toLowerCase().includes(trimmed))
      )
    : categories;
  const filteredProducts =
    trimmed && searchState.forQuery === trimmedQuery ? searchState.results : [];
  const searchFailed =
    Boolean(trimmed) && searchState.forQuery === trimmedQuery && searchState.failed;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tA11y("searchOpen")}
      className="fixed inset-0 z-[var(--z-modal)] flex items-start justify-center px-4 pt-20"
    >
      <div
        className="absolute inset-0 bg-ink-primary/45 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="glass relative max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl p-4 shadow-[var(--shadow-overlay)] sm:p-5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <MagnifyingGlass
              size={18}
              className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="text-body-sm min-h-[44px] w-full rounded-xl border border-border-interactive bg-card ps-10 pe-3.5 text-ink-primary placeholder:text-ink-muted"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tA11y("searchClose")}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-card-border bg-card text-ink-primary active:scale-[0.98]"
          >
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <p className="text-caption mt-3 text-ink-muted">{t("searchHint")}</p>

        {searchFailed && (
          <p className="text-body-sm py-3 text-ink-secondary">{t("searchEmpty")}</p>
        )}

        {filteredProducts.length > 0 && (
          <div className="mt-4 flex flex-col gap-2">
            <p className="text-label-sm font-semibold text-ink-secondary">
              {locale === "ar" ? "المنتجات" : "Products"}
            </p>
            {filteredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.slug}`}
                onClick={onClose}
                className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-card-border bg-card px-3 py-2 text-start transition-colors hover:border-accent"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt=""
                      width={40}
                      height={40}
                      className="h-10 w-10 shrink-0 rounded-lg object-cover"
                    />
                  ) : null}
                  <span className="min-w-0 truncate text-sm font-medium text-ink-primary">
                    {product.name}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-accent" dir="ltr">
                  {formatMoney(product.price, locale)}
                </span>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {filteredCategories.length > 0 ? (
            filteredCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.categorySlug ?? ""}`}
                onClick={onClose}
                className="text-label-sm inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-card-border bg-card px-3.5 text-ink-primary transition-colors hover:border-accent hover:text-accent active:scale-[0.98]"
              >
                <CategoryIcon iconKey={cat.icon} />
                <span>{cat.label[locale]}</span>
                <ArrowUpRight size={14} className="rtl:-scale-x-100" aria-hidden="true" />
              </Link>
            ))
          ) : filteredProducts.length === 0 ? (
            <p className="text-body-sm py-3 text-ink-secondary">{t("searchEmpty")}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
