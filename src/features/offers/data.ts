export type OfferSlug = "smart-watches" | "earbuds" | "creator-gear" | "used-iphones";

export interface OfferCampaign {
  slug: OfferSlug;
  categorySlugs: string[];
  title: { ar: string; en: string };
  description: { ar: string; en: string };
  image: string;
  imageAlt: { ar: string; en: string };
}

export const OFFER_CAMPAIGNS: Record<OfferSlug, OfferCampaign> = {
  "smart-watches": {
    slug: "smart-watches",
    categorySlugs: ["smart-watches"],
    title: { ar: "ساعات ذكية مختارة", en: "Selected Smart Watches" },
    description: {
      ar: "تشكيلة ساعات ذكية حقيقية من كتالوج One Zero Three بأسعارها الحالية.",
      en: "A selection of real smart watches from the One Zero Three catalog at current prices.",
    },
    image: "/images/cat-03-smartwatches-ad-1280x720.png",
    imageAlt: { ar: "ساعات ذكية", en: "Smart watches" },
  },
  earbuds: {
    slug: "earbuds",
    categorySlugs: ["airpods-earbuds"],
    title: { ar: "إيربودز مختارة", en: "Selected Earbuds" },
    description: {
      ar: "تشكيلة إيربودز وسماعات أذن لاسلكية حقيقية من كتالوج One Zero Three بأسعارها الحالية.",
      en: "A selection of real wireless earbuds from the One Zero Three catalog at current prices.",
    },
    image: "/images/cat-02-earbuds-ad-1280x720.png",
    imageAlt: { ar: "إيربودز لاسلكية", en: "Wireless earbuds" },
  },
  "creator-gear": {
    slug: "creator-gear",
    categorySlugs: ["lighting-photography", "holders"],
    title: { ar: "معدات صنّاع محتوى مختارة", en: "Selected Creator Gear" },
    description: {
      ar: "إضاءة وترايبود ومايكات وحوامل تصوير حقيقية من كتالوج One Zero Three بأسعارها الحالية.",
      en: "Real lighting, tripods, microphones and filming mounts from the One Zero Three catalog at current prices.",
    },
    image: "/images/cat-08-pro-lighting-ad-1280x720.png",
    imageAlt: { ar: "معدات إضاءة وتصوير لصنّاع المحتوى", en: "Creator lighting and filming gear" },
  },
  "used-iphones": {
    slug: "used-iphones",
    categorySlugs: ["phone-cases"],
    title: { ar: "عروض الآيفونات كسر زيرو", en: "Used iPhone offers" },
    description: { ar: "آيفونات مستعملة كسر زيرو بالضمان.", en: "Used iPhones in like-new condition with warranty." },
    image: "/images/phone-case-banner.svg",
    imageAlt: { ar: "آيفونات كسر زيرو", en: "Used iPhones" },
  },
};
