"use client";

import { MagnifyingGlass, X, ArrowUpRight } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { PRODUCTS } from "@/lib/commerce/data/products";
import { formatMoney } from "@/lib/commerce/format";
import type { Locale } from "@/lib/i18n/routing";
import type { HomeCategoryItem } from "../category-section";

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

  if (!open) return null;

  const trimmed = query.trim().toLowerCase();
  const filteredCategories = trimmed
    ? categories.filter(
        (cat) =>
          Boolean(cat.categorySlug) &&
          (cat.label.ar.toLowerCase().includes(trimmed) ||
            cat.label.en.toLowerCase().includes(trimmed))
      )
    : categories.slice(0, 8);
  const filteredProducts = trimmed
    ? PRODUCTS.filter((product) => {
        const localized = [
          product.name.ar,
          product.name.en,
          product.shortDescription.ar,
          product.shortDescription.en,
          product.sku,
          ...product.compatibility,
          ...Object.values(product.specs ?? {}).flatMap((spec) => [spec.ar, spec.en]),
        ].filter((value): value is string => typeof value === "string");
        return localized.some((value) => value.toLowerCase().includes(trimmed));
      }).slice(0, 6)
    : [];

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
      <div className="glass relative w-full max-w-lg rounded-2xl p-4 shadow-[var(--shadow-overlay)] sm:p-5">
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
                <span className="min-w-0 truncate text-sm font-medium text-ink-primary">
                  {product.name[locale] ?? product.name.ar}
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
