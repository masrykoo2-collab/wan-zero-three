/**
 * Local typed product catalog — Phase 1 source of truth.
 * All prices in EGP. All text bilingual (ar + en).
 * Never hardcode prices in UI components — always read from here via the adapter.
 */

import type { Product } from "@/types/commerce";

export const PRODUCTS: Product[] = [
  // ── Smart Watches ──────────────────────────────────────────────────────────
  {
    id: "sw-001",
    slug: "titanium-pro-watch",
    name: { ar: "ساعة ذكية تجريبية 01", en: "Test Smart Watch 01" },
    shortDescription: {
      ar: "أناقة التيتانيوم وتوافق كامل مع iOS وأندرويد",
      en: "Titanium elegance with full iOS and Android compatibility",
    },
    longDescription: {
      ar: "ساعة ذكية بإطار من التيتانيوم المصقول، شاشة AMOLED دائمة التشغيل، ومقاومة للماء حتى 5ATM. تتميز بتوافق كامل مع iPhone وأندرويد وميزات صحية متقدمة لمتابعة اللياقة.",
      en: "Smart watch with polished titanium frame, always-on AMOLED display, and 5ATM water resistance. Full compatibility with iPhone and Android, plus advanced health metrics for fitness tracking.",
    },
    categorySlug: "smart-watches",
    brandId: "test-brand-01",
    image: "/images/smartwatch-pro.jpg",
    gallery: [
      "/images/smartwatch-pro.jpg",
      "/images/smartwatch-pro.jpg",
      "/images/smartwatch-pro.jpg",
      "/images/smartwatch-pro.jpg",
    ],
    compatibility: ["iOS", "Android", "Wireless"],
    variants: [
      {
        id: "sw-001-silver",
        label: { ar: "فضي تيتانيوم", en: "Titanium Silver" },
        colorHex: "#C0C0C0",
        inStock: true,
        price: 3890,
      },
      {
        id: "sw-001-black",
        label: { ar: "أسود سبيس", en: "Space Black" },
        colorHex: "#1C1C1E",
        inStock: true,
        price: 3890,
      },
      {
        id: "sw-001-gold",
        label: { ar: "ذهبي شمباني", en: "Champagne Gold" },
        colorHex: "#D4AF7A",
        inStock: false,
        price: 4190,
      },
    ],
    price: 3890,
    inStock: true,
    sku: "TW-PRO-49-TI",
    featured: true,
    isNew: true,
    addedAt: "2024-11-01T00:00:00Z",
    specs: {
      display: { ar: "AMOLED 1.99 بوصة دائم التشغيل", en: "1.99″ Always-On AMOLED" },
      "case-size": { ar: "49 ملم", en: "49mm" },
      "case-material": { ar: "تيتانيوم", en: "Titanium" },
      "water-resistance": { ar: "مقاومة ماء 5ATM", en: "5ATM Water Resistant" },
      battery: { ar: "بطارية 500 مللي أمبير / 7 أيام", en: "500mAh / 7-day battery" },
      connectivity: { ar: "بلوتوث 5.3", en: "Bluetooth 5.3" },
      sensors: { ar: "قلب، أكسجين دم، GPS مدمج", en: "Heart rate, SpO2, Built-in GPS" },
      compatibility: { ar: "iOS 16+ / Android 8+", en: "iOS 16+ / Android 8+" },
    },
  },
  {
    id: "sw-002",
    slug: "pulse-active-44mm",
    name: { ar: "ساعة ذكية تجريبية 02", en: "Test Smart Watch 02" },
    shortDescription: {
      ar: "ساعة رياضية خفيفة بمتابعة صحية متقدمة وبطارية تدوم أسبوعاً",
      en: "Lightweight sport watch with advanced health tracking and week-long battery",
    },
    longDescription: {
      ar: "ساعة رياضية مصممة للاستخدام اليومي المكثف. شاشة TFT 1.8 بوصة، مقاومة للماء IP68، وأوضاع رياضية متعددة. تعمل مع iOS وأندرويد.",
      en: "Sport watch designed for daily intensive use. 1.8″ TFT display, IP68 water resistance, and multiple sports modes. Works with iOS and Android.",
    },
    categorySlug: "smart-watches",
    brandId: "test-brand-02",
    image: "/images/smartwatch-pro.jpg",
    gallery: [
      "/images/smartwatch-pro.jpg",
      "/images/smartwatch-pro.jpg",
      "/images/smartwatch-pro.jpg",
    ],
    compatibility: ["iOS", "Android"],
    variants: [
      {
        id: "sw-002-black",
        label: { ar: "أسود", en: "Black" },
        colorHex: "#1C1C1E",
        inStock: true,
        price: 2650,
      },
      {
        id: "sw-002-green",
        label: { ar: "أخضر مسافر", en: "Forest Green" },
        colorHex: "#2D5A27",
        inStock: true,
        price: 2650,
      },
      {
        id: "sw-002-pink",
        label: { ar: "وردي فاتح", en: "Blush Pink" },
        colorHex: "#F4A7B9",
        inStock: true,
        price: 2650,
      },
    ],
    price: 2650,
    inStock: true,
    sku: "PA-44-BLK",
    featured: false,
    addedAt: "2024-10-15T00:00:00Z",
    specs: {
      display: { ar: "TFT 1.8 بوصة", en: "1.8″ TFT Display" },
      "case-size": { ar: "44 ملم", en: "44mm" },
      "water-resistance": { ar: "IP68", en: "IP68" },
      battery: { ar: "7 أيام استخدام عادي", en: "7-day normal use" },
      connectivity: { ar: "بلوتوث 5.0", en: "Bluetooth 5.0" },
      sensors: { ar: "قلب، SpO2، 20 وضع رياضي", en: "Heart rate, SpO2, 20 sport modes" },
    },
  },
  {
    id: "sw-003",
    slug: "sport-band-kit",
    name: { ar: "إكسسوار ساعة تجريبي 01", en: "Test Smart Watch Accessory 01" },
    shortDescription: {
      ar: "طقم أساور سيليكون وجلد عالي الجودة لمعظم ماركات الساعات",
      en: "Premium silicone and leather band kit for most watch brands",
    },
    longDescription: {
      ar: "طقم أساور رياضية وجلدية متعددة الألوان تتناسب مع 95% من ماركات الساعات الذكية. مواد عالية الجودة ومريحة للاستخدام اليومي.",
      en: "Multi-color sport and leather band kit compatible with 95% of smart watch brands. Premium materials, comfortable for daily wear.",
    },
    categorySlug: "smart-watches",
    brandId: "test-brand-02",
    image: "/images/smartwatch-pro.jpg",
    gallery: ["/images/smartwatch-pro.jpg"],
    compatibility: ["Universal"],
    variants: [
      {
        id: "sw-003-multicolor",
        label: { ar: "متعدد الألوان (3 أساور)", en: "Multicolor (3 bands)" },
        inStock: true,
        price: 790,
      },
    ],
    price: 790,
    inStock: true,
    sku: "SBK-MULTI",
    addedAt: "2024-09-01T00:00:00Z",
    specs: {
      material: { ar: "سيليكون + جلد صناعي", en: "Silicone + Faux Leather" },
      compatibility: { ar: "20 ملم / 22 ملم", en: "20mm / 22mm" },
      quantity: { ar: "3 أساور في الطقم", en: "3 bands per kit" },
    },
  },

  // ── Earbuds & Audio ────────────────────────────────────────────────────────
  {
    id: "ea-001",
    slug: "apex-anc-pro",
    name: { ar: "إيربودز تجريبية 01", en: "Test Earbuds 01" },
    shortDescription: {
      ar: "عزل ضوضاء نشط وبطارية تدوم طوال اليوم",
      en: "Active Noise Cancellation with all-day battery life",
    },
    longDescription: {
      ar: "إيربودز لاسلكية بتقنية عزل الضوضاء النشط (ANC)، جودة صوت Hi-Fi، وحتى 36 ساعة استخدام إجمالي مع العلبة. توافق كامل مع iPhone وأندرويد عبر بلوتوث 5.3.",
      en: "Wireless earbuds with Active Noise Cancellation, Hi-Fi audio quality, and up to 36 total hours with case. Full iPhone and Android compatibility via Bluetooth 5.3.",
    },
    categorySlug: "airpods-earbuds",
    brandId: "test-brand-01",
    image: "/images/earbuds-pro.jpg",
    gallery: [
      "/images/earbuds-pro.jpg",
      "/images/earbuds-pro.jpg",
      "/images/earbuds-pro.jpg",
      "/images/earbuds-pro.jpg",
    ],
    compatibility: ["iOS", "Android", "ANC", "Wireless"],
    variants: [
      {
        id: "ea-001-black",
        label: { ar: "أسود غامق", en: "Midnight Black" },
        colorHex: "#1C1C1E",
        inStock: true,
        price: 2190,
      },
      {
        id: "ea-001-white",
        label: { ar: "أبيض ناصع", en: "Arctic White" },
        colorHex: "#F5F5F7",
        inStock: true,
        price: 2190,
      },
    ],
    price: 2190,
    inStock: true,
    sku: "ANC-PRO-BLK",
    youtubeVideoUrl: "https://www.youtube.com/watch?v=sMRQRVTfCYw",
    featured: true,
    isNew: true,
    addedAt: "2024-11-05T00:00:00Z",
    specs: {
      driver: { ar: "10 ملم ديناميكي", en: "10mm Dynamic Driver" },
      anc: { ar: "عزل ضوضاء نشط -35 ديسيبل", en: "Active Noise Cancellation -35dB" },
      battery: { ar: "8 ساعات + 28 من العلبة", en: "8h + 28h with case" },
      connectivity: { ar: "بلوتوث 5.3 / Multipoint", en: "Bluetooth 5.3 / Multipoint" },
      charging: { ar: "USB-C + شحن لاسلكي", en: "USB-C + Wireless Charging" },
      "water-resistance": { ar: "IPX5", en: "IPX5" },
    },
  },
  {
    id: "ea-002",
    slug: "flow-airfit",
    name: { ar: "إيربودز تجريبية 02", en: "Test Earbuds 02" },
    shortDescription: {
      ar: "إيربودز رياضية خفيفة بصوت نقي وثبات ممتاز",
      en: "Lightweight sport earbuds with pure sound and excellent stability",
    },
    longDescription: {
      ar: "إيربودز رياضية مصممة للحركة المستمرة. أذان سيليكون بزوايا متعددة، مقاومة للعرق IPX7، وتوصيل فوري مع iPhone وأندرويد.",
      en: "Sport earbuds designed for constant movement. Multi-angle silicone wings, IPX7 sweat resistance, and instant pairing with iPhone and Android.",
    },
    categorySlug: "airpods-earbuds",
    brandId: "test-brand-02",
    image: "/images/earbuds-pro.jpg",
    gallery: ["/images/earbuds-pro.jpg", "/images/earbuds-pro.jpg"],
    compatibility: ["iOS", "Android", "Wireless"],
    variants: [
      {
        id: "ea-002-teal",
        label: { ar: "فيروزي", en: "Teal" },
        colorHex: "#0F766E",
        inStock: true,
        price: 1490,
      },
      {
        id: "ea-002-black",
        label: { ar: "أسود", en: "Black" },
        colorHex: "#1C1C1E",
        inStock: true,
        price: 1490,
      },
      {
        id: "ea-002-white",
        label: { ar: "أبيض", en: "White" },
        colorHex: "#F5F5F7",
        inStock: false,
        price: 1490,
      },
    ],
    price: 1490,
    inStock: true,
    sku: "FLOW-AF-TL",
    addedAt: "2024-10-20T00:00:00Z",
    specs: {
      driver: { ar: "8 ملم ديناميكي", en: "8mm Dynamic Driver" },
      "water-resistance": { ar: "IPX7", en: "IPX7" },
      battery: { ar: "6 ساعات + 18 من العلبة", en: "6h + 18h with case" },
      connectivity: { ar: "بلوتوث 5.2", en: "Bluetooth 5.2" },
      charging: { ar: "USB-C", en: "USB-C" },
    },
  },
  {
    id: "ea-003",
    slug: "studio-one-headphones",
    name: { ar: "هيدفون تجريبي 01", en: "Test Headphones 01" },
    shortDescription: {
      ar: "صوت ستوديو مع عزل ضوضاء نشط لصُنّاع المحتوى",
      en: "Studio-grade sound with ANC for content creators",
    },
    longDescription: {
      ar: "سماعات Over-Ear بجودة ستوديو، عزل ضوضاء نشط، ومايكروفون مدمج عالي الوضوح. مثالية لصُنّاع المحتوى والاستخدام الاحترافي.",
      en: "Over-Ear headphones with studio quality, active noise cancellation, and a built-in high-clarity microphone. Perfect for content creators and professional use.",
    },
    categorySlug: "airpods-earbuds",
    brandId: "test-brand-02",
    image: "/images/headphones-studio.jpg",
    gallery: [
      "/images/headphones-studio.jpg",
      "/images/headphones-studio.jpg",
      "/images/headphones-studio.jpg",
    ],
    compatibility: ["iOS", "Android", "ANC", "Wireless", "Wired", "USB-C"],
    variants: [
      {
        id: "ea-003-black",
        label: { ar: "أسود غامق", en: "Midnight Black" },
        colorHex: "#1C1C1E",
        inStock: true,
        price: 3450,
      },
      {
        id: "ea-003-cream",
        label: { ar: "كريمي", en: "Cream White" },
        colorHex: "#F5F0E8",
        inStock: false,
        price: 3450,
      },
    ],
    price: 3450,
    inStock: true,
    sku: "STUDIO-1-BLK",
    featured: false,
    addedAt: "2024-11-10T00:00:00Z",
    specs: {
      driver: { ar: "40 ملم بلاتينيوم", en: "40mm Platinum Driver" },
      anc: { ar: "عزل ضوضاء نشط ومرور صوت بيئي", en: "ANC + Ambient Passthrough" },
      battery: { ar: "30 ساعة مع ANC / 40 بدونه", en: "30h with ANC / 40h without" },
      connectivity: { ar: "بلوتوث 5.2 + كابل 3.5 ملم", en: "Bluetooth 5.2 + 3.5mm cable" },
      charging: { ar: "USB-C (سريع)", en: "USB-C (Fast Charge)" },
      foldable: { ar: "قابل للطي", en: "Foldable" },
    },
  },

  // ── Power & Charging ───────────────────────────────────────────────────────
  {
    id: "pw-001",
    slug: "magsafe-powerbank-10k",
    name: { ar: "باور بانك تجريبي 01", en: "Test Power Bank 01" },
    shortDescription: {
      ar: "بطارية محمولة مغناطيسية بشحن سريع منظم",
      en: "Magnetic portable battery with regulated fast charging",
    },
    longDescription: {
      ar: "باور بانك مغناطيسي MagSafe بسعة 10,000 مللي أمبير. يلتصق بـ iPhone 12 وما أحدث مباشرة، مع خرج USB-C للأجهزة الأخرى. شحن سريع 20W.",
      en: "MagSafe magnetic power bank with 10,000mAh capacity. Attaches directly to iPhone 12 and later, with USB-C output for other devices. 20W fast charging.",
    },
    categorySlug: "power-charging",
    brandId: "test-brand-01",
    image: "/images/powerbank-magsafe.jpg",
    gallery: [
      "/images/powerbank-magsafe.jpg",
      "/images/powerbank-magsafe.jpg",
      "/images/powerbank-magsafe.jpg",
    ],
    compatibility: ["MagSafe", "USB-C", "iOS", "Android", "Wireless"],
    variants: [
      {
        id: "pw-001-black",
        label: { ar: "أسود", en: "Black" },
        colorHex: "#1C1C1E",
        inStock: true,
        price: 1650,
      },
      {
        id: "pw-001-white",
        label: { ar: "أبيض", en: "White" },
        colorHex: "#F5F5F7",
        inStock: true,
        price: 1650,
      },
    ],
    price: 1650,
    inStock: true,
    sku: "MS-PB-10K",
    featured: true,
    addedAt: "2024-10-01T00:00:00Z",
    specs: {
      capacity: { ar: "10,000 مللي أمبير", en: "10,000mAh" },
      "magsafe-output": { ar: "15W لاسلكي (MagSafe)", en: "15W Wireless (MagSafe)" },
      "usb-c-output": { ar: "20W USB-C سريع", en: "20W USB-C Fast Charge" },
      "usb-c-input": { ar: "18W شحن سريع", en: "18W Fast Input" },
      compatibility: { ar: "iPhone 12+ / أندرويد USB-C", en: "iPhone 12+ / Android USB-C" },
    },
  },
  {
    id: "pw-002",
    slug: "gan-65w-charger",
    name: { ar: "شاحن تجريبي 01", en: "Test Charger 01" },
    shortDescription: {
      ar: "شاحن GaN صغير الحجم بـ 3 منافذ وشحن سريع 65 واط",
      en: "Compact 3-port GaN charger with 65W fast charging",
    },
    longDescription: {
      ar: "شاحن GaN (نيتريد الغاليوم) بحجم أصغر 60% من الشواحن التقليدية. 3 منافذ (2× USB-C + USB-A)، شحن سريع PD 65W، متوافق مع جميع الأجهزة.",
      en: "GaN (Gallium Nitride) charger 60% smaller than traditional chargers. 3 ports (2× USB-C + USB-A), 65W PD fast charging, compatible with all devices.",
    },
    categorySlug: "power-charging",
    brandId: "test-brand-02",
    image: "/images/powerbank-magsafe.jpg",
    gallery: ["/images/powerbank-magsafe.jpg", "/images/powerbank-magsafe.jpg"],
    compatibility: ["USB-C", "iOS", "Android", "Universal"],
    variants: [
      {
        id: "pw-002-white",
        label: { ar: "أبيض", en: "White" },
        colorHex: "#F5F5F7",
        inStock: true,
        price: 1180,
      },
      {
        id: "pw-002-black",
        label: { ar: "أسود", en: "Black" },
        colorHex: "#1C1C1E",
        inStock: true,
        price: 1180,
      },
    ],
    price: 1180,
    inStock: true,
    sku: "GAN-65W-3P",
    addedAt: "2024-09-15T00:00:00Z",
    specs: {
      technology: { ar: "GaN (نيتريد الغاليوم)", en: "GaN (Gallium Nitride)" },
      power: { ar: "65 واط أقصى", en: "65W Max Output" },
      ports: { ar: "2× USB-C + 1× USB-A", en: "2× USB-C + 1× USB-A" },
      "fast-charge": { ar: "PD 3.0 / QC 4.0", en: "PD 3.0 / QC 4.0" },
      compatibility: { ar: "جميع الأجهزة", en: "Universal Compatibility" },
    },
  },

  // ── Creator Gear ───────────────────────────────────────────────────────────
  {
    id: "cg-001",
    slug: "creator-rig-kit",
    name: { ar: "طقم صناعة محتوى تجريبي 01", en: "Test Creator Kit 01" },
    shortDescription: {
      ar: "معدات صناعة محتوى متكاملة: ثلاثي، مايك، لايت، وحامل موبايل",
      en: "Complete content creation kit: tripod, mic, ring light, and phone holder",
    },
    longDescription: {
      ar: "طقم احترافي لصُنّاع المحتوى يشمل: حامل ثلاثي قابل للتعديل، مايكروفون كونديسر مدمج، رينج لايت LED 26 سم، وحامل موبايل 360°. كل ما تحتاجه في علبة واحدة.",
      en: "Professional kit for content creators including: adjustable tripod stand, built-in condenser microphone, 26cm LED ring light, and 360° phone holder. Everything you need in one box.",
    },
    categorySlug: "creator-gear",
    brandId: "test-brand-01",
    image: "/images/creator-rig.jpg",
    gallery: [
      "/images/creator-rig.jpg",
      "/images/creator-rig.jpg",
      "/images/creator-rig.jpg",
    ],
    compatibility: ["iOS", "Android", "Universal"],
    variants: [
      {
        id: "cg-001-standard",
        label: { ar: "طقم كامل", en: "Full Kit" },
        inStock: true,
        price: 3250,
      },
    ],
    price: 3250,
    inStock: true,
    sku: "CRK-FULL-KIT",
    featured: true,
    addedAt: "2024-11-01T00:00:00Z",
    specs: {
      "tripod-height": { ar: "حتى 170 سم", en: "Up to 170cm" },
      "ring-light": { ar: "LED 26 سم / 10 درجات ضوء", en: "26cm LED / 10 brightness levels" },
      microphone: { ar: "كونديسر 3.5 ملم", en: "3.5mm Condenser" },
      "phone-holder": { ar: "360° / حتى 11 سم عرض", en: "360° / up to 11cm width" },
    },
  },
];

/** Look up a product by its slug. Returns null if not found. */
export function getProductBySlug(slug: string): Product | null {
  return PRODUCTS.find((p) => p.slug === slug) ?? null;
}

/** Get products filtered by category slug. */
export function getProductsByCategory(categorySlug: string): Product[] {
  return PRODUCTS.filter((p) => p.categorySlug === categorySlug);
}

/** Get products filtered by category slug and manufacturer brand id. */
export function getProductsByCategoryAndBrand(
  categorySlug: string,
  brandId: string
): Product[] {
  return PRODUCTS.filter(
    (p) => p.categorySlug === categorySlug && p.brandId === brandId
  );
}

/** Get featured products (homepage showcase). */
export function getFeaturedProducts(): Product[] {
  return PRODUCTS.filter((p) => p.featured);
}

/** Related products: same category, excluding the given product. */
export function getRelatedProducts(product: Product, limit = 3): Product[] {
  return PRODUCTS.filter(
    (p) => p.categorySlug === product.categorySlug && p.id !== product.id
  ).slice(0, limit);
}
