"use client";

import { Link } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/routing";
import { CategoryIcon } from "./category-icon";
import type { HomeCategoryItem } from "./types";

export function CategoryTile({
  category,
  locale,
}: {
  category: HomeCategoryItem;
  locale: Locale;
}) {
  const label = category.label[locale];

  return (
    <Link
      href={`/category/${category.categorySlug}`}
      aria-label={locale === "ar" ? `تصفح ${label}` : `Browse ${label}`}
      className="group flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl p-2 text-center transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98] sm:min-h-24 sm:gap-2.5"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-card-border bg-canvas text-ink-primary transition-colors group-hover:border-accent group-hover:bg-accent/10 group-hover:text-accent sm:h-12 sm:w-12">
        <CategoryIcon iconKey={category.icon} />
      </span>
      <span className="text-caption min-h-8 max-w-full text-pretty font-medium leading-4 text-ink-primary group-hover:text-accent sm:text-label-sm sm:leading-5">
        {label}
      </span>
    </Link>
  );
}
