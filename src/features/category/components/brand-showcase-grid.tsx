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
            className="group relative flex min-w-0 flex-col items-center justify-between gap-3 overflow-hidden rounded-2xl border border-card-border bg-card p-2.5 shadow-[var(--shadow-card)] transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-accent hover:shadow-[0_18px_38px_-12px_rgba(13,148,136,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98] sm:gap-4 sm:p-4"
          >
            {/* Subtle radial glow & light sweep on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-accent/[0.06] via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -start-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:start-[130%] group-hover:opacity-100 motion-reduce:hidden"
            />

            {/* Brand Logo filling card width */}
            <div className="relative flex h-20 w-full items-center justify-center sm:h-28 md:h-32">
              {brand.logoPath ? (
                <Image
                  src={brand.logoPath}
                  alt={brand.logoAlt?.[isAr ? "ar" : "en"] ?? name}
                  fill
                  sizes="(max-width: 640px) 140px, 320px"
                  className="object-contain p-1 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 sm:p-2"
                />
              ) : (
                <span
                  className="font-mono text-base font-bold text-ink-primary sm:text-xl"
                  dir="ltr"
                >
                  {brand.monogram ?? name}
                </span>
              )}
            </div>

            {/* Larger, high-craft pill CTA */}
            <span className="relative inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-accent/10 px-3 py-2 text-xs font-bold text-accent transition-all duration-300 group-hover:bg-accent group-hover:text-white group-hover:shadow-[0_8px_20px_-4px_rgba(13,148,136,0.45)] sm:min-h-11 sm:w-auto sm:rounded-full sm:px-5 sm:py-2.5 sm:text-sm">
              <span className="truncate sm:hidden">
                {isAr ? "تصفح" : "Explore"}
              </span>
              <span className="hidden truncate sm:inline">
                {isAr ? `تصفح ${name}` : `Explore ${name}`}
              </span>
              <ArrowRight
                size={14}
                weight="bold"
                aria-hidden="true"
                className="shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
              />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
