"use client";

import Image from "next/image";
import { useRef } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { CategoryBrand } from "@/types/commerce";

interface BrandCarouselProps {
  brands: CategoryBrand[];
  selectedBrand: string;
  isAr: boolean;
  onSelect: (brandId: string) => void;
}

export function BrandCarousel({ brands, selectedBrand, isAr, onSelect }: BrandCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);

  function moveCarousel(direction: -1 | 1) {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const logicalDirection = isAr ? -direction : direction;
    carousel.scrollBy({
      left: logicalDirection * carousel.clientWidth * 0.8,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  return (
    <section className="mt-4" aria-label={isAr ? "تصفية حسب العلامة" : "Filter by brand"}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink-primary">
          {isAr ? "اختر العلامة" : "Choose a brand"}
        </p>
        <button
          type="button"
          aria-pressed={selectedBrand === "all"}
          onClick={() => onSelect("all")}
          className={`min-h-11 rounded-xl border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${selectedBrand === "all" ? "border-accent bg-accent text-white" : "border-card-border bg-card text-ink-secondary hover:border-accent"}`}
        >
          {isAr ? "كل العلامات" : "All Brands"}
        </button>
      </div>

      <div className="mx-auto flex max-w-[860px] items-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-label={isAr ? "العلامات السابقة" : "Previous brands"}
          onClick={() => moveCarousel(-1)}
          className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-card-border bg-card text-ink-secondary transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:inline-flex"
        >
          <CaretLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
        </button>

        <div
          ref={carouselRef}
          role="group"
          aria-label={isAr ? "العلامات التجارية" : "Brands"}
          dir={isAr ? "rtl" : "ltr"}
          className="brand-carousel-scrollbar flex min-w-0 flex-1 snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth py-1 sm:gap-3"
        >
          {brands.map((brand) => {
            const name = brand.name[isAr ? "ar" : "en"] ?? brand.name.ar;
            const selected = selectedBrand === brand.id;

            return (
              <button
                key={brand.id}
                type="button"
                aria-label={`${isAr ? "اختيار" : "Select"} ${name}`}
                aria-pressed={selected}
                onClick={() => onSelect(brand.id)}
                className={`group/brand flex w-24 shrink-0 snap-start flex-col items-center gap-1.5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-28 md:w-[112px] ${selected ? "text-accent" : "text-ink-secondary"}`}
              >
                <span
                  className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border bg-white p-3 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/brand:-translate-y-0.5 ${selected ? "border-accent ring-2 ring-accent/20 shadow-[var(--shadow-card)]" : "border-card-border group-hover/brand:border-accent/60"}`}
                >
                  {brand.logoPath ? (
                    <Image
                      src={brand.logoPath}
                      alt={brand.logoAlt?.[isAr ? "ar" : "en"] ?? name}
                      fill
                      sizes="112px"
                      className="object-contain p-3"
                    />
                  ) : (
                    <span className="text-center text-[10px] font-medium leading-tight text-ink-muted">
                      {isAr ? "الشعار الرسمي قيد الإضافة" : "Official logo pending"}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label={isAr ? "العلامات التالية" : "Next brands"}
          onClick={() => moveCarousel(1)}
          className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-card-border bg-card text-ink-secondary transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:inline-flex"
        >
          <CaretRight size={18} className="rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
