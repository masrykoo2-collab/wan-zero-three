import type { BrowseCategory, Category } from "@/types/commerce";
import { getBrandsByCategory } from "./brands";

export const CATEGORIES: Category[] = [
  {
    slug: "smart-watches",
    name: { ar: "الساعات الذكية", en: "Smart Watches" },
    description: { ar: "أفضل الساعات الذكية بأحدث المواصفات وأقل الأسعار", en: "Best smart watches with latest specs and best prices" },
    image: "/images/cat-03-smartwatches-ad-1280x720.png",
    sortOrder: 1,
  },
  {
    slug: "airpods-earbuds",
    name: { ar: "الإيربودز والسماعات", en: "AirPods & Earbuds" },
    description: { ar: "سماعات لاسلكية بجودة صوت احترافية", en: "Wireless earbuds with professional sound quality" },
    image: "/images/cat-02-earbuds-ad-1280x720.png",
    sortOrder: 2,
  },
  {
    slug: "phone-cases",
    name: { ar: "جرابات الموبايل", en: "Phone Cases" },
    description: { ar: "جرابات حماية مع دعم MagSafe لآيفون وأندرويد", en: "Protective cases with MagSafe support for iPhone and Android" },
    image: "/images/hero-setup.jpg",
    sortOrder: 3,
  },
  {
    slug: "power-charging",
    name: { ar: "الطاقة والشحن", en: "Power & Charging" },
    description: { ar: "باور بانك وشواحن سريعة لجميع الأجهزة", en: "Power banks and fast chargers for all devices" },
    image: "/images/cat-01-chargers-ad-1280x720.png",
    sortOrder: 4,
  },
  {
    slug: "creator-gear",
    name: { ar: "معدات صُنّاع المحتوى", en: "Creator Gear" },
    description: { ar: "معدات احترافية لصناعة المحتوى الرقمي", en: "Professional equipment for digital content creation" },
    image: "/images/cat-06-microphones-ad-1280x720.png",
    sortOrder: 5,
  },
  {
    slug: "screen-protectors",
    name: { ar: "واقيات الشاشة", en: "Screen Protectors" },
    description: { ar: "زجاج مقوى وواقيات ميزون للشاشات", en: "Tempered glass and matte screen protectors" },
    image: "/images/hero-setup.jpg",
    sortOrder: 6,
  },
  {
    slug: "cables-accessories",
    name: { ar: "كابلات وإكسسوارات", en: "Cables & Accessories" },
    description: { ar: "كابلات USB-C وإكسسوارات متنوعة", en: "USB-C cables and various accessories" },
    image: "/images/hero-setup.jpg",
    sortOrder: 7,
  },
  {
    slug: "projectors",
    name: { ar: "البروجيكتور المحمول", en: "Mini Projectors" },
    description: { ar: "أجهزة عرض محمولة للترفيه والعمل", en: "Portable projectors for entertainment and work" },
    image: "/images/cat-15-projector-ad-1280x720.png",
    sortOrder: 8,
  },
  {
    slug: "speakers",
    name: { ar: "السبيكر", en: "Speakers" },
    description: { ar: "سبيكرات لاسلكية قوية للحفلات والاستخدام اليومي", en: "Powerful wireless speakers for parties and everyday use" },
    image: "/images/cat-05-speakers-ad-1280x720.png",
    sortOrder: 9,
  },
];

const CATEGORY_ITEMS: Array<{
  id: string;
  slug: string;
  icon: NonNullable<BrowseCategory["icon"]>;
  navigationName: BrowseCategory["name"];
  productCategorySlug?: string;
  bannerImage?: string;
}> = [
  { id: "cat-1", slug: "airpods-earbuds", icon: "earbuds", navigationName: { ar: "إيربودز", en: "Earbuds" }, productCategorySlug: "airpods-earbuds" },
  { id: "cat-2", slug: "smart-watches", icon: "smartwatch", navigationName: { ar: "ساعة سمارت", en: "Smartwatch" }, productCategorySlug: "smart-watches" },
  { id: "cat-3", slug: "headphones", icon: "headphones", navigationName: { ar: "هيدفون", en: "Headphones" }, productCategorySlug: "headphones", bannerImage: "/images/cat-04-headphones-ad-1280x720.png" },
  { id: "cat-4", slug: "power-charging", icon: "charger", navigationName: { ar: "شاحن", en: "Charger" }, productCategorySlug: "power-charging" },
  { id: "cat-5", slug: "power-bank", icon: "powerbank", navigationName: { ar: "باور بانك", en: "Power Bank" }, productCategorySlug: "power-bank", bannerImage: "/images/cat-10-powerbank-ad-1280x720.png" },
  { id: "cat-6", slug: "phone-cases", icon: "android-case", navigationName: { ar: "جراب أندرويد", en: "Android Case" }, productCategorySlug: "phone-cases" },
  { id: "cat-7", slug: "iphone-case", icon: "iphone-case", navigationName: { ar: "جراب آيفون", en: "iPhone Case" }, productCategorySlug: "iphone-case" },
  { id: "cat-8", slug: "creator-gear", icon: "mic", navigationName: { ar: "مايك تسجيل احترافي", en: "Pro Mic" }, productCategorySlug: "creator-gear", bannerImage: "/images/cat-09-pro-mic-ad-1280x720.png" },
  { id: "cat-9", slug: "pro-lighting", icon: "lighting", navigationName: { ar: "إضاءة احترافية", en: "Pro Lighting" }, productCategorySlug: "pro-lighting", bannerImage: "/images/cat-08-pro-lighting-ad-1280x720.png" },
  { id: "cat-10", slug: "tripod", icon: "tripod", navigationName: { ar: "ترايبود", en: "Tripod" }, productCategorySlug: "tripod", bannerImage: "/images/cat-13-tripod-ad-1280x720.png" },
  { id: "cat-11", slug: "android-tv", icon: "android-tv", navigationName: { ar: "Android TV", en: "Android TV" }, bannerImage: "/images/cat-14-android-tv-ad-1280x720.png" },
  { id: "cat-12", slug: "projectors", icon: "projector", navigationName: { ar: "بروجيكتور", en: "Projector" }, productCategorySlug: "projectors" },
  { id: "cat-13", slug: "gaming-stick", icon: "gaming-stick", navigationName: { ar: "Gaming Stick", en: "Gaming Stick" }, bannerImage: "/images/cat-12-game-stick-ad-1280x720.png" },
  { id: "cat-14", slug: "led-strips", icon: "led-strip", navigationName: { ar: "شرائط إضاءة", en: "LED Strips" }, bannerImage: "/images/cat-07-lighting-ad-1280x720.png" },
  { id: "cat-15", slug: "airpods-case", icon: "airpods-case", navigationName: { ar: "جراب إيربودز", en: "AirPods Case" }, productCategorySlug: "airpods-case", bannerImage: "/images/cat-11-airpods-case-ad-1280x720.png" },
  { id: "cat-16", slug: "speakers", icon: "speaker", navigationName: { ar: "سبيكر", en: "Speaker" }, productCategorySlug: "speakers" },
];

const COMING_SOON_SLUGS = new Set(["led-strips", "phone-cases", "iphone-case"]);

const COMING_SOON_COPY = {
  ar: "تتوفر المنتجات عند إطلاق هذه الفئة.",
  en: "Products will appear when this category launches.",
};

/** All sixteen shopper-facing categories. Product relations stay tied to the existing catalog taxonomy. */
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
    comingSoon: COMING_SOON_SLUGS.has(item.slug),
    sortOrder: index + 1,
  };
});

/** Resolves shopper-facing pages and the two legacy catalog-only category routes. */
export function getCategoryPage(slug: string): BrowseCategory | Category | undefined {
  return BROWSE_CATEGORIES.find((category) => category.slug === slug)
    ?? CATEGORIES.find((category) => category.slug === slug);
}
