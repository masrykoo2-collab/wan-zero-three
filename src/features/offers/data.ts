export type OfferSlug = "smart-watches" | "earbuds" | "creator-gear" | "phone-cases";

export interface OfferCampaign {
  slug: OfferSlug;
  categorySlug: string;
  title: { ar: string; en: string };
  description: { ar: string; en: string };
  image: string;
  imageAlt: { ar: string; en: string };
  discountPercent: number;
}

/** Update this date when the business confirms the actual campaign end time. */
export const OFFER_ENDS_AT = "2026-12-03T19:50:00+02:00";

export const OFFER_CAMPAIGNS: Record<OfferSlug, OfferCampaign> = {
  "smart-watches": {
    slug: "smart-watches",
    categorySlug: "smart-watches",
    title: { ar: "عرض الساعات الذكية", en: "Smart watch offer" },
    description: { ar: "خصم 30% على الساعات الذكية المختارة.", en: "30% off selected smart watches." },
    image: "/images/smartwatch-pro.jpg",
    imageAlt: { ar: "ساعة ذكية", en: "Smart watch" },
    discountPercent: 30,
  },
  earbuds: {
    slug: "earbuds",
    categorySlug: "airpods-earbuds",
    title: { ar: "عرض الإيربودز", en: "Earbuds offer" },
    description: { ar: "خصم 50% على منتجات الصوت المختارة.", en: "50% off selected audio products." },
    image: "/images/earbuds-pro.jpg",
    imageAlt: { ar: "إيربودز لاسلكية", en: "Wireless earbuds" },
    discountPercent: 50,
  },
  "creator-gear": {
    slug: "creator-gear",
    categorySlug: "creator-gear",
    title: { ar: "عرض معدات صنّاع المحتوى", en: "Creator gear offer" },
    description: { ar: "خصم 50% على معدات صناعة المحتوى المختارة.", en: "50% off selected creator gear." },
    image: "/images/creator-rig.jpg",
    imageAlt: { ar: "طقم معدات لصناعة المحتوى", en: "Creator gear kit" },
    discountPercent: 50,
  },
  "phone-cases": {
    slug: "phone-cases",
    categorySlug: "phone-cases",
    title: { ar: "عروض الآيفونات كسر زيرو", en: "Used iPhone offers" },
    description: { ar: "آيفونات مستعملة كسر زيرو بالضمان، كل جهاز قطعة واحدة فقط.", en: "Used iPhones in like-new condition with warranty, one device each." },
    image: "/images/phone-case-banner.svg",
    imageAlt: { ar: "آيفونات كسر زيرو", en: "Used iPhones" },
    discountPercent: 80,
  },
};
