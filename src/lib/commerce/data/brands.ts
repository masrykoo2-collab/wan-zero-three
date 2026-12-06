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
    categorySlugs: ["airpods-earbuds", "headphones", "smart-watches", "power-charging", "power-bank", "speakers"],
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
    comingSoon: false,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "anker",
    slug: "anker",
    categorySlugs: ["airpods-earbuds", "headphones", "power-charging", "power-bank"],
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
    comingSoon: false,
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
    comingSoon: false,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "huawei",
    slug: "huawei",
    categorySlugs: ["smart-watches"],
    name: { ar: "هواوي", en: "Huawei" },
    tagline: { ar: "شاشات أموليد وبطارية تدوم حتى 10 أيام", en: "AMOLED displays & up to 10-day battery" },
    description: { ar: "ساعات هواوي الذكية بشاشات أموليد فائقة السطوع وتتبع صحي ورياضي متكامل.", en: "Huawei smartwatches with bright AMOLED displays and full health and fitness tracking." },
    monogram: "HW",
    accentColor: "#CF0A2C",
    bannerImage: "/images/smartwatch-pro.jpg",
    theme: "dark",
    comingSoon: false,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "infinix",
    slug: "infinix",
    categorySlugs: ["smart-watches"],
    name: { ar: "إنفينكس", en: "Infinix" },
    tagline: { ar: "تصميم دائري أنيق ومكالمات بلوتوث", en: "Elegant round design & Bluetooth calls" },
    description: { ar: "ساعات إنفينكس الذكية بتصميم دائري كلاسيكي ومكالمات بلوتوث وتتبع رياضي يومي.", en: "Infinix smartwatches with a classic round design, Bluetooth calls and daily fitness tracking." },
    monogram: "IN",
    accentColor: "#00A651",
    bannerImage: "/images/smartwatch-pro.jpg",
    theme: "dark",
    comingSoon: false,
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "xiaomi",
    slug: "xiaomi",
    categorySlugs: ["smart-watches"],
    name: { ar: "شاومي", en: "Xiaomi" },
    tagline: { ar: "GPS مدمج وبطارية حتى 18 يوم", en: "Built-in GPS & up to 18-day battery" },
    description: { ar: "ساعات شاومي ريدمي بشاشة أموليد كبيرة وGPS مدمج ومقاومة للماء 5ATM.", en: "Xiaomi Redmi watches with a large AMOLED display, built-in GPS and 5ATM water resistance." },
    monogram: "MI",
    accentColor: "#FF6900",
    bannerImage: "/images/smartwatch-pro.jpg",
    theme: "dark",
    comingSoon: false,
    isActive: true,
    sortOrder: 6,
  },
  {
    id: "jnuobi",
    slug: "jnuobi",
    categorySlugs: ["headphones"],
    name: { ar: "جينوبي", en: "JNUOBI" },
    tagline: { ar: "تصميم متدرج لافت وراحة طوال اليوم", en: "Eye-catching gradient design & all-day comfort" },
    description: { ar: "هيدفون جينوبي بتصميم متدرج الألوان وهيكل معدني مزدوج وصوت ستيريو واضح.", en: "JNUOBI headphones with a gradient finish, dual metal headband and clear stereo sound." },
    monogram: "JN",
    accentColor: "#16A34A",
    bannerImage: "/images/headphones-studio.jpg",
    theme: "dark",
    comingSoon: false,
    isActive: true,
    sortOrder: 7,
  },
  {
    id: "general",
    slug: "general",
    categorySlugs: ["creator-gear", "pro-lighting"],
    name: { ar: "جينرال", en: "General" },
    tagline: { ar: "مايكات وإضاءات عملية لصناع المحتوى", en: "Practical mics & lights for creators" },
    description: { ar: "معدات جينرال لصناع المحتوى: مايكات لاسلكية وإضاءات RGB احترافية بأسعار مناسبة.", en: "General creator gear: wireless microphones and pro RGB lights at fair prices." },
    monogram: "GN",
    accentColor: "#F59E0B",
    bannerImage: "/images/creator-rig.jpg",
    theme: "dark",
    comingSoon: false,
    isActive: true,
    sortOrder: 8,
  },
  {
    id: "plokama",
    slug: "plokama",
    categorySlugs: ["creator-gear", "pro-lighting"],
    name: { ar: "بلوكاما", en: "PLOKAMA" },
    tagline: { ar: "إضاءة قوية ومايكات خفيفة للبث والتصوير", en: "Powerful lights & light mics for streaming" },
    description: { ar: "منتجات بلوكاما للبث والتصوير: إضاءات RGB قوية ومايكات لافالير خفيفة بصوت نقي.", en: "PLOKAMA streaming gear: powerful RGB lights and lightweight lavalier mics with clear sound." },
    monogram: "PL",
    accentColor: "#7C3AED",
    bannerImage: "/images/creator-rig.jpg",
    theme: "dark",
    comingSoon: false,
    isActive: true,
    sortOrder: 9,
  },
  {
    id: "hollyland",
    slug: "hollyland",
    categorySlugs: ["creator-gear"],
    name: { ar: "هوليلاند", en: "Hollyland" },
    tagline: { ar: "صوت احترافي نقي حتى 200 متر", en: "Pro Hi-Fi audio up to 200 m" },
    description: { ar: "مايكات هوليلاند اللاسلكية بصوت Hi-Fi احترافي وعزل ضوضاء ذكي ومدى يصل إلى 200 متر.", en: "Hollyland wireless microphones with pro Hi-Fi audio, smart noise cancellation and up to 200 m range." },
    monogram: "HL",
    accentColor: "#0EA5E9",
    bannerImage: "/images/creator-rig.jpg",
    theme: "dark",
    comingSoon: false,
    isActive: true,
    sortOrder: 10,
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
