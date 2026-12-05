import type { PromoTileItem } from "../types";

export const PROMO_TILES: PromoTileItem[] = [
  {
    id: "tile-smart-watches",
    href: "/offers/smart-watches",
    ctaLabel: { ar: "شوف العرض", en: "See offer" },
    image: "/images/homepage/offer1.webp",
    desktopImage: "/images/desktop/offer1-desktop.webp.webp",
    imageAlt: { ar: "ساعة ذكية ضمن عرض الجمعة البيضاء", en: "Smart watch offer" },
    variant: "light",
  },
  {
    id: "tile-earbuds",
    href: "/offers/earbuds",
    ctaLabel: { ar: "شوف العرض", en: "See offer" },
    image: "/images/homepage/offer2.webp",
    desktopImage: "/images/desktop/offer2-desktop.webp.webp",
    imageAlt: { ar: "إيربودز ضمن عرض الجمعة البيضاء", en: "Earbuds offer" },
    variant: "slate",
  },
  {
    id: "tile-creator",
    href: "/offers/creator-gear",
    ctaLabel: { ar: "شوف العرض", en: "See offer" },
    image: "/images/homepage/offer3.webp",
    desktopImage: "/images/desktop/offer3-desktop.webp.webp",
    imageAlt: { ar: "طقم صناعة محتوى ضمن عرض الجمعة البيضاء", en: "Creator kit offer" },
    variant: "dark",
  },
  {
    id: "tile-phone-cases",
    href: "/offers/phone-cases",
    ctaLabel: { ar: "شوف العرض", en: "See offer" },
    image: "/images/homepage/offer4.webp",
    desktopImage: "/images/desktop/offer4-desktop.webp.webp",
    imageAlt: { ar: "رسم توضيحي لجراب موبايل", en: "Illustrated phone case" },
    variant: "teal",
  },
];
