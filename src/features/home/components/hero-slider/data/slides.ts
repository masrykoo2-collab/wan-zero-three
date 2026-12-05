import type { HeroSlideItem } from "../types";

export const HERO_SLIDES: HeroSlideItem[] = [
  {
    id: "slide-audio-setup",
    eyebrow: { ar: "تشكيلة الصوت والطاقة", en: "AUDIO & POWER ESSENTIALS" },
    title: {
      ar: "صوت نقي، وشحن فائق السرعة في كل مكان.",
      en: "Pure ANC audio paired with compact fast power.",
    },
    subtitle: {
      ar: "سماعات لاسلكية بعزل ذكي وشواحن GaN مصممة لتكامل أجهزتك اليومية.",
      en: "Wireless ANC earbuds and GaN fast chargers engineered to work seamlessly together.",
    },
    ctaLabel: { ar: "تصفح الفئات", en: "Explore Categories" },
    ctaHref: "#categories",
    image: "/images/homepage/Slider1.webp",
    desktopImage: "/images/desktop/Slider1-desktop.webp",
    imageAlt: {
      ar: "سماعات لاسلكية وشاحن GaN وكابل مضفر من One Zero Three",
      en: "One Zero Three wireless earbuds, GaN charger, and braided cable",
    },
    theme: "light",
  },
  {
    id: "slide-magsafe-power",
    eyebrow: { ar: "باور بانك و MagSafe", en: "MAGSAFE & PORTABLE POWER" },
    title: {
      ar: "طاقة مغناطيسية ثابتة تتحرك معك بدون أسلاك.",
      en: "Magnetic power that snaps on and moves with you.",
    },
    subtitle: {
      ar: "بطاريات محمولة بتثبيت مغناطيسي قوي وشحن منظم يحافظ على بطارية هاتفك.",
      en: "Slim magnetic battery packs with regulated fast charging to protect battery health.",
    },
    ctaLabel: { ar: "اكتشف العروض", en: "View Highlights" },
    ctaHref: "#promo-tiles",
    image: "/images/homepage/Slider2.webp",
    desktopImage: "/images/desktop/Slider2-desktop.webp",
    imageAlt: {
      ar: "باور بانك MagSafe وكابل شحن سريع",
      en: "MagSafe magnetic power bank and fast charging cable",
    },
    theme: "slate",
  },
  {
    id: "slide-creator-studio",
    eyebrow: { ar: "استوديو صُنّاع المحتوى", en: "CREATOR STUDIO GEAR" },
    title: {
      ar: "صوت احترافي وإضاءة متزنة لكل لقطة.",
      en: "Studio sound and balanced lighting for every take.",
    },
    subtitle: {
      ar: "ميكروفونات لاسلكية، إضاءات LED جيبية، وترايبود ثابت لتصوير الموبايل.",
      en: "Wireless microphones, pocket RGB LED panels, and precision tripods built for mobile creators.",
    },
    ctaLabel: { ar: "شاهد عدة المحتوى", en: "See Creator Offers" },
    ctaHref: "#promo-tiles",
    image: "/images/homepage/Slider3.webp",
    desktopImage: "/images/desktop/Slider3-desktop.webp",
    imageAlt: {
      ar: "معدات تصوير للموبايل: مايك لاسلكي وإضاءة LED وترايبود",
      en: "Mobile creator gear: wireless microphone, pocket LED light, and tripod",
    },
    theme: "dark",
  },
];
