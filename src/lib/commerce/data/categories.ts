import type { BrowseCategory, Category } from "@/types/commerce";
import { getBrandsByCategory } from "./brands";

/** Vontex-matching categories only (2026-12-15). Products are uploaded into these. */
export const CATEGORIES: Category[] = [
  { slug: "computer", name: { ar: "كمبيوتر", en: "Computer" }, description: { ar: "ماوس وكيبورد وشاشات وإكسسوارات كمبيوتر", en: "Mouse, keyboard, monitors and computer accessories" }, image: "/images/hero-setup.jpg", sortOrder: 1 },
  { slug: "speakers", name: { ar: "سبيكر", en: "Speakers" }, description: { ar: "سبيكرات بلوتوث محمولة", en: "Portable Bluetooth speakers" }, image: "/images/cat-05-speakers-ad-1280x720.png", sortOrder: 2 },
  { slug: "chargers", name: { ar: "شواحن", en: "Chargers" }, description: { ar: "شواحن سريعة وسيارة ولاسلكي", en: "Fast, car and wireless chargers" }, image: "/images/cat-01-chargers-ad-1280x720.png", sortOrder: 3 },
  { slug: "cables", name: { ar: "كابلات", en: "Cables" }, description: { ar: "كابلات شحن ونقل بيانات", en: "Charging and data cables" }, image: "/images/cat-01-chargers-ad-1280x720.png", sortOrder: 4 },
  { slug: "smart-watches", name: { ar: "ساعات ذكية", en: "Smart Watches" }, description: { ar: "أفضل الساعات الذكية بأحدث المواصفات", en: "Best smart watches with latest specs" }, image: "/images/cat-03-smartwatches-ad-1280x720.png", sortOrder: 5 },
  { slug: "power-bank", name: { ar: "باور بنك", en: "Power Bank" }, description: { ar: "باور بانك لجميع الأجهزة", en: "Power banks for all devices" }, image: "/images/cat-10-powerbank-ad-1280x720.png", sortOrder: 6 },
  { slug: "airpods-earbuds", name: { ar: "ايربودز", en: "AirPods & Earbuds" }, description: { ar: "سماعات لاسلكية بجودة صوت احترافية", en: "Wireless earbuds with professional sound quality" }, image: "/images/cat-02-earbuds-ad-1280x720.png", sortOrder: 7 },
  { slug: "headphones", name: { ar: "سماعات هيدفون", en: "Headphones" }, description: { ar: "سماعات هيدفون وجيمنج", en: "Headphones and gaming headsets" }, image: "/images/cat-04-headphones-ad-1280x720.png", sortOrder: 8 },
  { slug: "lighting-photography", name: { ar: "إضاءة وتصوير", en: "Lighting & Photography" }, description: { ar: "رينج لايت وترايبود وإضاءة محتوى", en: "Ring lights, tripods and content lighting" }, image: "/images/cat-08-pro-lighting-ad-1280x720.png", sortOrder: 9 },
  { slug: "holders", name: { ar: "هولدر وحامل", en: "Holders & Mounts" }, description: { ar: "حوامل موبايل وسيارة ومغناطيسي", en: "Phone, car and magnetic holders" }, image: "/images/hero-setup.jpg", sortOrder: 10 },
  { slug: "phone-cases", name: { ar: "جرابات", en: "Phone Cases" }, description: { ar: "جرابات وكفرات حماية", en: "Protective cases and covers" }, image: "/images/hero-setup.jpg", sortOrder: 11 },
  { slug: "gaming", name: { ar: "جيمنج", en: "Gaming" }, description: { ar: "إكسسوارات جيمنج", en: "Gaming accessories" }, image: "/images/cat-12-game-stick-ad-1280x720.png", sortOrder: 12 },
  { slug: "other", name: { ar: "أخرى", en: "Other" }, description: { ar: "منتجات متنوعة", en: "Miscellaneous products" }, image: "/images/hero-setup.jpg", sortOrder: 13 },
];

const CATEGORY_ITEMS: Array<{
  id: string;
  slug: string;
  icon: NonNullable<BrowseCategory["icon"]>;
  navigationName: BrowseCategory["name"];
  productCategorySlug?: string;
  bannerImage?: string;
}> = [
  { id: "cat-1", slug: "computer", icon: "computer", navigationName: { ar: "كمبيوتر", en: "Computer" }, productCategorySlug: "computer" },
  { id: "cat-2", slug: "speakers", icon: "speaker", navigationName: { ar: "سبيكر", en: "Speaker" }, productCategorySlug: "speakers" },
  { id: "cat-3", slug: "chargers", icon: "charger", navigationName: { ar: "شواحن", en: "Chargers" }, productCategorySlug: "chargers" },
  { id: "cat-4", slug: "cables", icon: "cables", navigationName: { ar: "كابلات", en: "Cables" }, productCategorySlug: "cables" },
  { id: "cat-5", slug: "smart-watches", icon: "smartwatch", navigationName: { ar: "ساعات ذكية", en: "Smart Watches" }, productCategorySlug: "smart-watches" },
  { id: "cat-6", slug: "power-bank", icon: "powerbank", navigationName: { ar: "باور بنك", en: "Power Bank" }, productCategorySlug: "power-bank" },
  { id: "cat-7", slug: "airpods-earbuds", icon: "earbuds", navigationName: { ar: "ايربودز", en: "Earbuds" }, productCategorySlug: "airpods-earbuds" },
  { id: "cat-8", slug: "headphones", icon: "headphones", navigationName: { ar: "هيدفون", en: "Headphones" }, productCategorySlug: "headphones" },
  { id: "cat-9", slug: "lighting-photography", icon: "lighting", navigationName: { ar: "إضاءة وتصوير", en: "Lighting" }, productCategorySlug: "lighting-photography" },
  { id: "cat-10", slug: "holders", icon: "holder", navigationName: { ar: "هولدر", en: "Holders" }, productCategorySlug: "holders" },
  { id: "cat-11", slug: "phone-cases", icon: "android-case", navigationName: { ar: "جرابات", en: "Cases" }, productCategorySlug: "phone-cases" },
  { id: "cat-12", slug: "gaming", icon: "gaming", navigationName: { ar: "جيمنج", en: "Gaming" }, productCategorySlug: "gaming" },
  { id: "cat-13", slug: "other", icon: "other", navigationName: { ar: "أخرى", en: "Other" }, productCategorySlug: "other" },
];

const COMING_SOON_COPY = {
  ar: "تتوفر المنتجات عند إطلاق هذه الفئة.",
  en: "Products will appear when this category launches.",
};

/** Vontex-matching shopper-facing categories. */
export const BROWSE_CATEGORIES: BrowseCategory[] = CATEGORY_ITEMS.map((item, index) => {
  const parent = item.productCategorySlug
    ? CATEGORIES.find((category) => category.slug === item.productCategorySlug)
    : undefined;
  const existing = CATEGORIES.find((category) => category.slug === item.slug);
  const name = existing?.name ?? item.navigationName;

  return {
    ...existing,
    id: item.id,
    slug: item.slug,
    name,
    navigationName: item.navigationName,
    description: parent?.description ?? COMING_SOON_COPY,
    image: item.bannerImage ?? parent?.image ?? "/images/hero-setup.jpg",
    bannerImage: item.bannerImage ?? parent?.image ?? "/images/hero-setup.jpg",
    icon: item.icon,
    productCategorySlug: item.productCategorySlug,
    brands: getBrandsByCategory(item.slug),
    comingSoon: false,
    sortOrder: index + 1,
  };
});

/** Resolves shopper-facing pages and legacy catalog-only category routes. */
export function getCategoryPage(slug: string): BrowseCategory | Category | undefined {
  return BROWSE_CATEGORIES.find((category) => category.slug === slug)
    ?? CATEGORIES.find((category) => category.slug === slug);
}
