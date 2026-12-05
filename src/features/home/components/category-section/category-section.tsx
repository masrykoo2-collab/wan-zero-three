"use client";

import { useTranslations } from "next-intl";
import type { Locale } from "@/lib/i18n/routing";
import { HOME_CATEGORIES } from "./data/categories";
import { CategoryTile } from "./category-tile";

interface CategorySectionProps {
  locale: Locale;
}

export function CategorySection({ locale }: CategorySectionProps) {
  const t = useTranslations("categories");

  return (
    <section id="categories" className="px-4 py-6 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-[var(--max-width-content)]">
        <div className="mb-4">
          <p className="text-label-sm font-semibold text-accent">{t("eyebrow")}</p>
          <h2 className="text-heading-4 mt-1 text-balance text-ink-primary sm:text-heading-3">
            {t("title")}
          </h2>
        </div>

        <div className="rounded-2xl border border-card-border bg-card p-2 shadow-[var(--shadow-card)] sm:p-4">
          <div className="grid grid-cols-4 gap-x-1 gap-y-2 sm:gap-x-3 sm:gap-y-3">
            {HOME_CATEGORIES.map((category) => (
              <CategoryTile
                key={category.id}
                category={category}
                locale={locale}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
