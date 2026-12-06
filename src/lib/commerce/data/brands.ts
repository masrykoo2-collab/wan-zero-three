/**
 * Manufacturers / Brands registry — Phase 1 typed local adapter.
 *
 * Dashboard-ready structure:
 * - Each brand has a unique `id`, `slug`, `categorySlugs[]`, `isActive`, and `sortOrder`.
 * - Adding or editing a manufacturer from a future admin dashboard maps 1:1
 *   to this `CategoryBrand` schema without changing any UI route or component.
 */

import type { CategoryBrand } from "@/types/commerce";

export const BRANDS: CategoryBrand[] = [
  {
    id: "oraimo",
    slug: "oraimo",
    categorySlugs: ["airpods-earbuds"],
    name: { ar: "أوريمو", en: "oraimo" },
    tagline: {
      ar: "صوت نقي وبطارية تدوم طويلاً",
      en: "Pure sound & long-lasting battery",
    },
    description: {
      ar: "تشكيلة إيربودز وسماعات أوريمو الأصلية بتقنيات عزل الضوضاء والشحن السريع، قريباً في One Zero Three بأفضل سعر في مصر.",
      en: "Original oraimo earbuds and audio gear with noise cancellation and fast charging — coming soon to One Zero Three.",
    },
    monogram: "OR",
    logoPath: "/images/brands/oraimo.svg",
    logoAlt: { ar: "شعار أوريمو", en: "oraimo logo" },
    accentColor: "#84CC16",
    bannerImage: "/images/earbuds-pro.jpg",
    theme: "dark",
    comingSoon: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "anker",
    slug: "anker",
    categorySlugs: ["airpods-earbuds"],
    name: { ar: "أنكر", en: "Anker" },
    tagline: {
      ar: "هندسة صوتية احترافية وعزل ANC",
      en: "Pro acoustic engineering & ANC",
    },
    description: {
      ar: "سماعات أنكر Soundcore المعروفة بجودة الصوت العالية وعزل الضوضاء النشط — قريباً سيتم إضافة الموديلات المختارة.",
      en: "Anker Soundcore earbuds engineered for studio-grade clarity and active noise cancellation — models arriving soon.",
    },
    monogram: "AK",
    logoPath: "/images/brands/anker.svg",
    logoAlt: { ar: "شعار أنكر", en: "Anker logo" },
    accentColor: "#00A9E0",
    bannerImage: "/images/earbuds-pro.jpg",
    theme: "dark",
    comingSoon: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "inkax",
    slug: "inkax",
    categorySlugs: ["airpods-earbuds"],
    name: { ar: "إنكاكس", en: "Inkax" },
    tagline: {
      ar: "أداء يومي موثوق بأفضل قيمة",
      en: "Reliable everyday audio at great value",
    },
    description: {
      ar: "سماعات وإيربودز Inkax العملية للاستخدام اليومي والمكالمات بوضوح عالٍ — قريباً سيتم إضافة التشكيلة الكاملة.",
      en: "Practical Inkax wireless earbuds built for daily listening and crisp calls — full lineup coming soon.",
    },
    monogram: "IX",
    logoPath: "/images/brands/inkax.svg",
    logoAlt: { ar: "شعار إنكاكس", en: "Inkax logo" },
    accentColor: "#F43F5E",
    bannerImage: "/images/earbuds-pro.jpg",
    theme: "dark",
    comingSoon: true,
    isActive: true,
    sortOrder: 3,
  },
];

/** Return all active brands for a given category slug, sorted by `sortOrder`. */
export function getBrandsByCategory(categorySlug: string): CategoryBrand[] {
  return BRANDS.filter(
    (brand) =>
      brand.isActive !== false &&
      brand.categorySlugs.includes(categorySlug)
  ).sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
}

/** Resolve a single active brand within a category by its slug. */
export function getBrandBySlug(
  categorySlug: string,
  brandSlug: string
): CategoryBrand | null {
  return (
    BRANDS.find(
      (brand) =>
        brand.isActive !== false &&
        brand.slug === brandSlug &&
        brand.categorySlugs.includes(categorySlug)
    ) ?? null
  );
}

/** Return all active brands across the catalog (used for static params & dashboard). */
export function getAllBrands(): CategoryBrand[] {
  return BRANDS.filter((brand) => brand.isActive !== false).sort(
    (a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)
  );
}
