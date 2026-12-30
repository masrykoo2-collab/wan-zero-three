import type { PromoTileItem } from "../types";

// All four pages contain real catalog products. The three selected-product
// tiles use category artwork without a discount claim; prices stay current.
export const PROMO_TILES: PromoTileItem[] = [
  {
    id: "tile-creator-gear",
    href: "/offers/creator-gear",
    desktopImage: "/images/cat-08-pro-lighting-ad-1280x720.png",
    imageAlt: { ar: "معدات إضاءة وتصوير لصنّاع المحتوى", en: "Creator lighting and filming gear" },
    variant: "dark",
  },
  {
    id: "tile-earbuds",
    href: "/offers/earbuds",
    desktopImage: "/images/cat-02-earbuds-ad-1280x720.png",
    imageAlt: { ar: "إيربودز لاسلكية", en: "Wireless earbuds" },
    variant: "light",
  },
  {
    id: "tile-used-iphones",
    href: "/offers/used-iphones",
    desktopImage: "/images/desktop/offer3-desktop.webp",
    imageAlt: { ar: "آيفونات كسر زيرو بالضمان", en: "Used iPhones with warranty" },
    variant: "teal",
  },
  {
    id: "tile-smart-watches",
    href: "/offers/smart-watches",
    desktopImage: "/images/cat-03-smartwatches-ad-1280x720.png",
    imageAlt: { ar: "ساعات ذكية", en: "Smart watches" },
    variant: "slate",
  },
];
