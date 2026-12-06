"use client";

import Image from "next/image";
import { ArrowRight } from "@phosphor-icons/react";
import { Link } from "@/lib/i18n/navigation";
import type { CategoryBrand } from "@/types/commerce";

interface BrandShowcaseGridProps {
  categorySlug: string;
  brands: CategoryBrand[];
  isAr: boolean;
}

export function BrandShowcaseGrid({
  categorySlug,
  brands,
  isAr,
}: BrandShowcaseGridProps) {
  return (
    <div
      className="mt-5 grid grid-cols-3 gap-2.5 sm:mt-6 sm:gap-4"
      style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}
      role="list"
      aria-label={isAr ? "الشركات المصنّعة" : "Manufacturers"}
    >
      {brands.map((brand) => {
        const name = brand.name[isAr ? "ar" : "en"] ?? brand.name.ar;

        return (
          <Link
            key={brand.id}
            role="listitem"
            href={`/category/${categorySlug}/${brand.slug}`}
            aria-label={isAr ? `تصفح ${name}` : `Explore ${name}`}
            className="group relative flex min-w-0 flex-col items-center justify-between gap-2.5 overflow-hidden rounded-2xl border border-card-border bg-card px-2.5 py-3.5 shadow-[var(--shadow-card)] transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-accent hover:shadow-[var(--shadow-elevated)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98] sm:gap-4 sm:px-5 sm:py-5"
          >
            {/* Brand Logo */}
            <div className="relative flex h-10 w-full items-center justify-center sm:h-16">
              {brand.logoPath ? (
                <Image
                  src={brand.logoPath}
                  alt={brand.logoAlt?.[isAr ? "ar" : "en"] ?? name}
                  fill
                  sizes="(max-width: 640px) 100px, 220px"
                  className="object-contain px-1 sm:px-4"
                />
              ) : (
                <span
                  className="font-mono text-sm font-bold text-ink-primary sm:text-base"
                  dir="ltr"
                >
                  {brand.monogram ?? name}
                </span>
              )}
            </div>

            {/* Clean centered pill action */}
            <span className="inline-flex max-w-full items-center justify-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-[11px] font-semibold text-accent transition-colors duration-300 group-hover:bg-accent group-hover:text-white sm:px-3.5 sm:py-1.5 sm:text-xs">
              <span className="truncate sm:hidden">
                {isAr ? "تصفح" : "Explore"}
              </span>
              <span className="hidden truncate sm:inline">
                {isAr ? `تصفح ${name}` : `Explore ${name}`}
              </span>
              <ArrowRight
                size={12}
                weight="bold"
                aria-hidden="true"
                className="shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
