/**
 * Local typed product catalog — Phase 1 source of truth.
 * All prices in EGP. All text bilingual (ar + en).
 * Never hardcode prices in UI components — always read from here via the adapter.
 */

import type { Product } from "@/types/commerce";

export const PRODUCTS: Product[] = [
  {
    id: "sw-004",
    slug: "oraimo-watch-5",
    name: { ar: "ساعة أورايمو Watch 5 الذكية (OSW-805)", en: "Oraimo Watch 5 Smart Watch (OSW-805)" },
    shortDescription: {
      ar: "شاشة كبيرة 2.01 بوصة، مكالمات بلوتوث، وتتبع كامل للصحة والرياضة",
      en: "Large 2.01-inch display, Bluetooth calls, and full health and sports tracking",
    },
    longDescription: {
      ar: "شاشة كبيرة 2.01 بوصة عالية الوضوح، مكالمات بلوتوث من معصمك، وتتبع كامل لصحتك ورياضتك: نبض القلب، الأكسجين، النوم، وأكتر من 100 وضع رياضي — كل ده ببطارية قوية وتصميم خفيف.",
      en: "A large 2.01-inch HD display, Bluetooth calling from your wrist, and complete health and sports tracking: heart rate, blood oxygen, sleep, and over 100 sport modes — all with a strong battery and a lightweight design.",
    },
    categorySlug: "smart-watches",
    brandId: "oraimo",
    image: "/images/products/oraimo-watch-5-1.webp",
    gallery: [
      "/images/products/oraimo-watch-5-1.webp",
      "/images/products/oraimo-watch-5-2.webp",
      "/images/products/oraimo-watch-5-3.webp",
      "/images/products/oraimo-watch-5-4.webp",
    ],
    compatibility: ["iOS", "Android", "Wireless"],
    variants: [
      { id: "sw-004-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "OSW-805",
    reviewCoverImage: "/images/reviews/oraimo-watch-5-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      display: { ar: "2.01 بوصة HD", en: "2.01-inch HD" },
      calls: { ar: "مكالمات بلوتوث", en: "Bluetooth calling" },
      sports: { ar: "أكثر من 100 وضع رياضي", en: "100+ sport modes" },
      sensors: { ar: "نبض القلب، أكسجين الدم، النوم", en: "Heart rate, SpO2, sleep" },
    },
  },
  {
    id: "sw-005",
    slug: "huawei-watch-fit-3",
    name: { ar: "ساعة هواوي Watch Fit 3 الذكية", en: "Huawei Watch Fit 3 Smart Watch" },
    shortDescription: {
      ar: "شاشة AMOLED مقاس 1.82 بوصة وجسم ألومنيوم خفيف وبطارية حتى 10 أيام",
      en: "1.82-inch AMOLED display, lightweight aluminium body, up to 10-day battery",
    },
    longDescription: {
      ar: "شاشة AMOLED مقاس 1.82 بوصة بسطوع عالي وجسم ألومنيوم خفيف، تتبع احترافي للرياضة والصحة والنوم، وبطارية تدوم حتى 10 أيام — ساعة أنيقة بأداء رائد من هواوي.",
      en: "A bright 1.82-inch AMOLED display in a lightweight aluminium body, professional sports, health and sleep tracking, and a battery that lasts up to 10 days — an elegant watch with flagship performance from Huawei.",
    },
    categorySlug: "smart-watches",
    brandId: "huawei",
    image: "/images/products/huawei-watch-fit-3-1.webp",
    gallery: [
      "/images/products/huawei-watch-fit-3-1.webp",
      "/images/products/huawei-watch-fit-3-2.webp",
      "/images/products/huawei-watch-fit-3-3.webp",
      "/images/products/huawei-watch-fit-3-4.webp",
    ],
    compatibility: ["iOS", "Android", "Wireless"],
    variants: [
      { id: "sw-005-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "WATCH-FIT-3",
    reviewCoverImage: "/images/reviews/huawei-watch-fit-3-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      display: { ar: "AMOLED 1.82 بوصة", en: "1.82-inch AMOLED" },
      "case-material": { ar: "ألومنيوم خفيف", en: "Lightweight aluminium" },
      battery: { ar: "حتى 10 أيام", en: "Up to 10 days" },
      sensors: { ar: "تتبع رياضة وصحة ونوم", en: "Sports, health and sleep tracking" },
    },
  },
  {
    id: "sw-006",
    slug: "infinix-xwatch-3-we",
    name: { ar: "ساعة إنفينكس XWatch 3 WE الذكية", en: "Infinix XWatch 3 WE Smart Watch" },
    shortDescription: {
      ar: "واجهة دائرية أنيقة وكراون دوّار ومكالمات بلوتوث",
      en: "Elegant round face, rotating crown, and Bluetooth calls",
    },
    longDescription: {
      ar: "واجهة دائرية أنيقة بإطار معدني وكراون دوّار، مكالمات بلوتوث، وتتبع للخطوات والنبض والسعرات على مدار اليوم — ستايل كلاسيكي بذكاء عصري وسعر منافس.",
      en: "An elegant round face with a metal frame and rotating crown, Bluetooth calls, and all-day tracking of steps, heart rate and calories — classic style with modern smarts at a competitive price.",
    },
    categorySlug: "smart-watches",
    brandId: "infinix",
    image: "/images/products/infinix-xwatch-3-we-1.webp",
    gallery: [
      "/images/products/infinix-xwatch-3-we-1.webp",
      "/images/products/infinix-xwatch-3-we-2.webp",
      "/images/products/infinix-xwatch-3-we-3.webp",
      "/images/products/infinix-xwatch-3-we-4.webp",
    ],
    compatibility: ["iOS", "Android", "Wireless"],
    variants: [
      { id: "sw-006-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "XWATCH-3-WE",
    reviewCoverImage: "/images/reviews/infinix-xwatch-3-we-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      display: { ar: "واجهة دائرية بإطار معدني", en: "Round face, metal frame" },
      calls: { ar: "مكالمات بلوتوث", en: "Bluetooth calling" },
      sensors: { ar: "خطوات، نبض، سعرات", en: "Steps, heart rate, calories" },
    },
  },
  {
    id: "sw-007",
    slug: "redmi-watch-5-lite",
    name: { ar: "ساعة شاومي ريدمي Watch 5 Lite الذكية", en: "Xiaomi Redmi Watch 5 Lite Smart Watch" },
    shortDescription: {
      ar: "شاشة AMOLED 1.96 بوصة، GPS مدمج، وبطارية حتى 18 يوم",
      en: "1.96-inch AMOLED display, built-in GPS, up to 18-day battery",
    },
    longDescription: {
      ar: "شاشة AMOLED كبيرة 1.96 بوصة، مكالمات بلوتوث من معصمك، وGPS مدمج لتتبع رياضتك من غير ما تحتاج الموبايل، وبطارية تدوم حتى 18 يوم ومقاومة للماء 5ATM — كل اللي محتاجه في ساعة خفيفة بسعر اقتصادي من شاومي.",
      en: "A large 1.96-inch AMOLED display, Bluetooth calls from your wrist, built-in GPS to track your workouts without your phone, up to 18 days of battery and 5ATM water resistance — everything you need in a light, budget-friendly watch from Xiaomi.",
    },
    categorySlug: "smart-watches",
    brandId: "xiaomi",
    image: "/images/products/redmi-watch-5-lite-1.webp",
    gallery: [
      "/images/products/redmi-watch-5-lite-1.webp",
      "/images/products/redmi-watch-5-lite-2.webp",
      "/images/products/redmi-watch-5-lite-3.webp",
      "/images/products/redmi-watch-5-lite-4.webp",
    ],
    compatibility: ["iOS", "Android", "Wireless"],
    variants: [
      { id: "sw-007-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "M2352W1",
    reviewCoverImage: "/images/reviews/redmi-watch-5-lite-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      display: { ar: "AMOLED 1.96 بوصة", en: "1.96-inch AMOLED" },
      gps: { ar: "GPS مدمج", en: "Built-in GPS" },
      battery: { ar: "حتى 18 يوم", en: "Up to 18 days" },
      "water-resistance": { ar: "مقاومة ماء 5ATM", en: "5ATM water resistant" },
      calls: { ar: "مكالمات بلوتوث", en: "Bluetooth calling" },
    },
  },

  // ── Earbuds & Headphones (real) ───────────────────────────────────────────
  {
    id: "ea-004",
    slug: "anker-soundcore-r50i-nc",
    name: { ar: "سماعات أنكر ساوندكور R50i NC اللاسلكية بعزل الضوضاء", en: "Anker Soundcore R50i NC Wireless Noise-Cancelling Earbuds" },
    shortDescription: {
      ar: "عزل ضوضاء نشط ANC وباس عميق وبطارية حتى 45 ساعة مع العلبة",
      en: "Active noise cancellation, deep bass, up to 45 hours with the case",
    },
    longDescription: {
      ar: "استمتع بصوت نقي وباس عميق مع عزل ضوضاء نشط ANC، وبلوتوث سريع الاقتران، وبطارية تدوم حتى 45 ساعة مع علبة الشحن — رفيقك المثالي للمكالمات والمزيكا طول اليوم.",
      en: "Enjoy pure sound and deep bass with active noise cancellation (ANC), fast-pairing Bluetooth, and a battery that lasts up to 45 hours with the charging case — your perfect companion for calls and music all day.",
    },
    categorySlug: "airpods-earbuds",
    brandId: "anker",
    image: "/images/products/anker-soundcore-r50i-1.webp",
    gallery: [
      "/images/products/anker-soundcore-r50i-1.webp",
      "/images/products/anker-soundcore-r50i-2.webp",
      "/images/products/anker-soundcore-r50i-3.webp",
      "/images/products/anker-soundcore-r50i-4.webp",
    ],
    compatibility: ["iOS", "Android", "ANC", "Wireless", "USB-C"],
    variants: [
      { id: "ea-004-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "R50I-NC",
    reviewCoverImage: "/images/reviews/anker-soundcore-r50i-nc-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      anc: { ar: "عزل ضوضاء نشط ANC", en: "Active Noise Cancellation" },
      battery: { ar: "حتى 45 ساعة مع العلبة", en: "Up to 45h with case" },
      connectivity: { ar: "بلوتوث سريع الاقتران", en: "Fast-pairing Bluetooth" },
    },
  },
  {
    id: "ea-005",
    slug: "oraimo-freepods-neo",
    name: { ar: "سماعات أورايمو FreePods Neo OTW-330S اللاسلكية", en: "Oraimo FreePods Neo OTW-330S Wireless Earbuds" },
    shortDescription: {
      ar: "مكالمات واضحة بتقنية ENC وبطارية 35 ساعة ومقاومة للماء IPX4",
      en: "Clear ENC calls, 35-hour battery, IPX4 water resistance",
    },
    longDescription: {
      ar: "سماعات خفيفة بتصميم مريح داخل الأذن، مكالمات واضحة بتقنية ENC لعزل ضوضاء المكالمات، وصوت متوازن وبطارية قوية بسعر اقتصادي — اختيار عملي لكل يوم.",
      en: "Lightweight earbuds with a comfortable semi-in-ear design, clear calls with ENC call-noise cancellation, balanced sound and a strong battery at a budget price — a practical everyday choice.",
    },
    categorySlug: "airpods-earbuds",
    brandId: "oraimo",
    image: "/images/products/oraimo-freepods-neo-1.webp",
    gallery: [
      "/images/products/oraimo-freepods-neo-1.webp",
      "/images/products/oraimo-freepods-neo-2.webp",
      "/images/products/oraimo-freepods-neo-3.webp",
      "/images/products/oraimo-freepods-neo-4.webp",
    ],
    compatibility: ["iOS", "Android", "Wireless", "USB-C"],
    variants: [
      { id: "ea-005-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "OTW-330S",
    reviewCoverImage: "/images/reviews/oraimo-freepods-neo-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      calls: { ar: "مكالمات واضحة ENC", en: "ENC clear calls" },
      battery: { ar: "35 ساعة تشغيل", en: "35h playtime" },
      connectivity: { ar: "بلوتوث 5.3", en: "Bluetooth 5.3" },
      "water-resistance": { ar: "IPX4", en: "IPX4" },
    },
  },
  {
    id: "ea-006",
    slug: "inkax-tws",
    name: { ar: "سماعات إنكاكس TWS اللاسلكية", en: "INKAX TWS Wireless Earbuds" },
    shortDescription: {
      ar: "تحكم باللمس واقتران فوري وعلبة شحن 300mAh",
      en: "Touch control, instant pop-up pairing, 300mAh charging case",
    },
    longDescription: {
      ar: "سماعات لاسلكية خفيفة بتصميم مريح داخل الأذن وصوت نقي مع خفض للضوضاء، تحكم كامل باللمس واقتران فوري من نافذة منبثقة أول ما تفتح العلبة، ودعم للمساعد الصوتي Siri — علبة شحن 300mAh ووقت مكالمات لحد 4.5 ساعة، ومتوافقة مع آيفون وأندرويد.",
      en: "Lightweight wireless earbuds with a comfortable in-ear design and clear sound with noise reduction, full touch control and instant pop-up pairing the moment you open the case, plus Siri voice-assistant support — a 300mAh charging case, up to 4.5 hours of talk time, and compatibility with iPhone and Android.",
    },
    categorySlug: "airpods-earbuds",
    brandId: "inkax",
    image: "/images/products/inkax-tws-90-1.webp",
    gallery: [
      "/images/products/inkax-tws-90-1.webp",
      "/images/products/inkax-tws-90-2.webp",
      "/images/products/inkax-tws-90-3.webp",
      "/images/products/inkax-tws-90-4.webp",
    ],
    compatibility: ["iOS", "Android", "Wireless"],
    variants: [
      { id: "ea-006-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "INKAX-TWS",
    reviewCoverImage: "/images/reviews/inkax-tws-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      "case-battery": { ar: "علبة شحن 300mAh", en: "300mAh charging case" },
      "talk-time": { ar: "مكالمات حتى 4.5 ساعة", en: "Up to 4.5h talk time" },
      controls: { ar: "تحكم باللمس + دعم Siri", en: "Touch control + Siri support" },
      compatibility: { ar: "آيفون وأندرويد", en: "iOS and Android" },
    },
  },
  {
    id: "ea-007",
    slug: "anker-soundcore-q20i",
    name: { ar: "هيدفون أنكر ساوندكور Q20i اللاسلكي بعزل الضوضاء", en: "Anker Soundcore Q20i Wireless Noise-Cancelling Headphones" },
    shortDescription: {
      ar: "عزل ضوضاء هجين وباس BassUp وبطارية 40 ساعة مع العزل",
      en: "Hybrid ANC, BassUp bass, 40-hour battery with ANC on",
    },
    longDescription: {
      ar: "عزل ضوضاء هجين Hybrid ANC يفصلك عن الدوشة، وباس قوي بتقنية BassUp وصوت نقي بجودة Hi-Res، وبطارية تدوم 40 ساعة مع العزل (و60 ساعة من غيره) مع إمكانية الاتصال بجهازين في نفس الوقت — راحة وصوت نقي طول اليوم.",
      en: "Hybrid ANC shuts out the noise, powerful BassUp bass and pure Hi-Res sound, a battery that lasts 40 hours with ANC on (60 hours without) and dual-device connection — comfort and pure sound all day long.",
    },
    categorySlug: "airpods-earbuds",
    brandId: "anker",
    image: "/images/products/anker-soundcore-q20i-1.webp",
    gallery: [
      "/images/products/anker-soundcore-q20i-1.webp",
      "/images/products/anker-soundcore-q20i-2.webp",
      "/images/products/anker-soundcore-q20i-3.webp",
      "/images/products/anker-soundcore-q20i-4.webp",
    ],
    compatibility: ["iOS", "Android", "ANC", "Wireless", "USB-C", "Wired"],
    variants: [
      { id: "ea-007-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "Q20I",
    reviewCoverImage: "/images/reviews/anker-soundcore-q20i-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      anc: { ar: "عزل ضوضاء هجين Hybrid ANC", en: "Hybrid ANC" },
      sound: { ar: "BassUp + صوت Hi-Res", en: "BassUp + Hi-Res audio" },
      battery: { ar: "40 ساعة مع العزل / 60 بدونه", en: "40h with ANC / 60h without" },
      connectivity: { ar: "اتصال بجهازين", en: "Dual-device connection" },
    },
  },
  {
    id: "ea-008",
    slug: "oraimo-boompop-2",
    name: { ar: "هيدفون أورايمو BoomPop 2 اللاسلكي (OHP-610)", en: "Oraimo BoomPop 2 Wireless Headphones (OHP-610)" },
    shortDescription: {
      ar: "باس HavyBass قوي وبطارية 60 ساعة وتصميم قابل للطي",
      en: "Powerful HavyBass, 60-hour battery, foldable design",
    },
    longDescription: {
      ar: "باس عميق وقوي بتقنية HavyBass، وبطارية تدوم 60 ساعة تشغيل، ومكالمات واضحة بخاصية ENC لعزل ضوضاء المكالمات، وتصميم خفيف قابل للطي مع إمكانية الاتصال بجهازين في نفس الوقت — صوت قوي يدوم معاك طول اليوم.",
      en: "Deep, powerful bass with HavyBass technology, a 60-hour playtime battery, clear calls with ENC call-noise cancellation, and a light foldable design with dual-device connection — strong sound that stays with you all day.",
    },
    categorySlug: "airpods-earbuds",
    brandId: "oraimo",
    image: "/images/products/oraimo-boompop-2-1.webp",
    gallery: [
      "/images/products/oraimo-boompop-2-1.webp",
      "/images/products/oraimo-boompop-2-2.webp",
      "/images/products/oraimo-boompop-2-3.webp",
      "/images/products/oraimo-boompop-2-4.webp",
    ],
    compatibility: ["iOS", "Android", "Wireless", "USB-C", "Wired"],
    variants: [
      { id: "ea-008-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "OHP-610",
    reviewCoverImage: "/images/reviews/oraimo-boompop-2-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      sound: { ar: "باس HavyBass", en: "HavyBass" },
      battery: { ar: "60 ساعة تشغيل", en: "60h playtime" },
      calls: { ar: "مكالمات واضحة ENC", en: "ENC clear calls" },
      design: { ar: "قابل للطي + اتصال بجهازين", en: "Foldable + dual-device connection" },
    },
  },
  {
    id: "ea-009",
    slug: "oraimo-boompop-n",
    name: { ar: "هيدفون أورايمو BoomPop N اللاسلكي بعزل الضوضاء (OHP-915N)", en: "Oraimo BoomPop N Wireless Noise-Cancelling Headphones (OHP-915N)" },
    shortDescription: {
      ar: "عزل ضوضاء هجين وبطارية حتى 65 ساعة وبلوتوث 5.4",
      en: "Hybrid ANC, up to 65-hour battery, Bluetooth 5.4",
    },
    longDescription: {
      ar: "افصل عن الدوشة واستمتع بصوت نقي: عزل ضوضاء هجين Hybrid ANC، وباس معزز Bass Boost من سماعة 40 مم، وبطارية لحد 65 ساعة تشغيل (44 ساعة مع العزل)، ومكالمات واضحة بمايكين ENC، واتصال بجهازين في نفس الوقت، ووضع لعب بزمن استجابة منخفض، وتصميم قابل للطي مثالي للسفر — بلوتوث 5.4 أو كابل AUX، وشحن Type-C.",
      en: "Shut out the noise and enjoy pure sound: hybrid ANC, boosted bass from 40mm drivers, up to 65 hours of playtime (44 hours with ANC on), clear calls with dual ENC mics, dual-device connection, a low-latency game mode and a foldable travel-friendly design — Bluetooth 5.4 or AUX cable, with Type-C charging.",
    },
    categorySlug: "airpods-earbuds",
    brandId: "oraimo",
    image: "/images/products/oraimo-boompop-n-1.webp",
    gallery: [
      "/images/products/oraimo-boompop-n-1.webp",
      "/images/products/oraimo-boompop-n-2.webp",
      "/images/products/oraimo-boompop-n-3.webp",
      "/images/products/oraimo-boompop-n-4.webp",
    ],
    compatibility: ["iOS", "Android", "ANC", "Wireless", "USB-C", "Wired"],
    variants: [
      { id: "ea-009-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "OHP-915N",
    reviewCoverImage: "/images/reviews/oraimo-boompop-n-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      anc: { ar: "عزل ضوضاء هجين Hybrid ANC", en: "Hybrid ANC" },
      driver: { ar: "40 ملم + Bass Boost", en: "40mm + Bass Boost" },
      battery: { ar: "حتى 65 ساعة (44 مع العزل)", en: "Up to 65h (44h with ANC)" },
      connectivity: { ar: "بلوتوث 5.4 + AUX + اتصال بجهازين", en: "Bluetooth 5.4 + AUX + dual-device" },
    },
  },
  {
    id: "ea-010",
    slug: "jnuobi-h10",
    name: { ar: "هيدفون جينوبي JNUOBI H10 اللاسلكي", en: "JNUOBI H10 Wireless Headphones" },
    shortDescription: {
      ar: "أكواب لامعة بألوان متدرجة وهيكل معدني مزدوج خفيف",
      en: "Glossy gradient earcups and a light dual metal headband",
    },
    longDescription: {
      ar: "تصميم ملفت ما يتنسيش: أكواب دائرية لامعة بألوان متدرجة، وهيكل معدني مزدوج خفيف ومتين، ووسائد أذن مريحة لاستخدام طويل، وصوت ستيريو واضح عبر البلوتوث — ستايل وصوت حلو بسعر اقتصادي.",
      en: "An unforgettable design: glossy round earcups with a gradient finish, a light yet durable dual metal headband, comfortable ear cushions for long sessions, and clear Bluetooth stereo sound — style and great sound at a budget price.",
    },
    categorySlug: "airpods-earbuds",
    brandId: "jnuobi",
    image: "/images/products/jnubei-headphones-1.webp",
    gallery: [
      "/images/products/jnubei-headphones-1.webp",
      "/images/products/jnubei-headphones-2.webp",
      "/images/products/jnubei-headphones-3.webp",
      "/images/products/jnubei-headphones-4.webp",
    ],
    compatibility: ["iOS", "Android", "Wireless"],
    variants: [
      { id: "ea-010-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "H10",
    reviewCoverImage: "/images/reviews/jnuobi-h10-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      design: { ar: "أكواب دائرية بألوان متدرجة", en: "Round gradient-finish earcups" },
      build: { ar: "هيكل معدني مزدوج", en: "Dual metal headband" },
      sound: { ar: "صوت ستيريو بلوتوث", en: "Bluetooth stereo sound" },
    },
  },

  // ── Power & Charging (real) ───────────────────────────────────────────────
  {
    id: "pw-003",
    slug: "oraimo-toast-22-5-byte",
    name: { ar: "باور بانك أورايمو Toast 22.5 Byte سعة 10000mAh بشحن سريع 22.5 واط (OPB-7100Q)", en: "Oraimo Toast 22.5 Byte 10000mAh Power Bank, 22.5W Fast Charging (OPB-7100Q)" },
    shortDescription: {
      ar: "سعة 10000mAh وشحن سريع 22.5 واط و3 منافذ وشاشة رقمية",
      en: "10000mAh, 22.5W fast charging, 3 outputs and a digital display",
    },
    longDescription: {
      ar: "رفيقك اللي مش هيخليك تقع: سعة 10000mAh بتصميم فائق النحافة، وشحن سريع 22.5 واط بمنفذ Type-C (دخول وخروج) بيشحن موبايلك لحد 60% في نص ساعة، و3 منافذ إخراج تشحن 3 أجهزة في نفس الوقت، وشاشة عرض رقمية بتوضح نسبة البطارية، وإعادة شحن كاملة للباور بانك نفسه في 3 ساعات بس، ووضع تيار منخفض للسماعات والساعات الذكية، ونظام حماية متكامل بخامة مقاومة للحريق — ومعاه كابل شحن سريع.",
      en: "The companion that never lets you down: 10000mAh in an ultra-slim body, 22.5W fast charging via a Type-C port (in and out) that charges your phone to 60% in half an hour, 3 outputs to charge 3 devices at once, a digital battery-percentage display, a full self-recharge in just 3 hours, a low-current mode for earbuds and smartwatches, and a full protection system in a fire-retardant body — with a fast-charging cable included.",
    },
    categorySlug: "power-charging",
    brandId: "oraimo",
    image: "/images/products/oraimo-toast-22-5-byte-1.webp",
    gallery: [
      "/images/products/oraimo-toast-22-5-byte-1.webp",
      "/images/products/oraimo-toast-22-5-byte-2.webp",
      "/images/products/oraimo-toast-22-5-byte-3.webp",
      "/images/products/oraimo-toast-22-5-byte-4.webp",
    ],
    compatibility: ["USB-C", "iOS", "Android", "Universal"],
    variants: [
      { id: "pw-003-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "OPB-7100Q",
    reviewCoverImage: "/images/reviews/oraimo-toast-22-5-byte-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      capacity: { ar: "10000mAh", en: "10000mAh" },
      output: { ar: "شحن سريع 22.5 واط", en: "22.5W fast charging" },
      ports: { ar: "3 منافذ إخراج (Type-C + 2× USB-A)", en: "3 outputs (Type-C + 2x USB-A)" },
      display: { ar: "شاشة رقمية لنسبة البطارية", en: "Digital battery display" },
      recharge: { ar: "شحن كامل في 3 ساعات", en: "Full recharge in 3 hours" },
    },
  },
  {
    id: "pw-004",
    slug: "anker-prime-a110a",
    name: { ar: "باور بانك أنكر Prime سعة 26K بقوة 300 واط (A110A)", en: "Anker Prime 26K Power Bank, 300W (A110A)" },
    shortDescription: {
      ar: "سعة 26,250mAh وقوة 300 واط وشاشة ذكية وتحكم بالتطبيق",
      en: "26,250mAh, 300W total output, smart display and app control",
    },
    longDescription: {
      ar: "وحش الشحن المحمول: سعة ضخمة 26,250mAh وقوة إجمالية 300 واط بتشحن 3 أجهزة في نفس الوقت — لابتوب وموبايل وتابلت — بمنفذين Type-C لحد 140 واط للمنفذ الواحد ومنفذ USB-A، وبيتشحن هو نفسه بسرعة خيالية بإدخال مزدوج 250 واط يوصل 50% في 13 دقيقة بس، وشاشة ذكية بتعرض كل تفاصيل الشحن لحظة بلحظة وبتتحكم فيه من تطبيق أنكر بالبلوتوث، وتقنية PowerIQ 4.0 بتوزع الطاقة بذكاء على أجهزتك وحماية ActiveShield 4.0 بأكتر من 10 ملايين فحص حرارة يوميًا — ومعتمد للسفر بالطيارة.",
      en: "The portable charging beast: a huge 26,250mAh capacity and 300W total output charging 3 devices at once — laptop, phone and tablet — through two USB-C ports at up to 140W each plus a USB-A port. It recharges itself at blazing speed with 250W dual input reaching 50% in just 13 minutes, shows every charging detail live on its smart display with Bluetooth app control, distributes power intelligently with PowerIQ 4.0, and protects with ActiveShield 4.0 and over 10 million temperature checks a day — and it is flight-approved.",
    },
    categorySlug: "power-charging",
    brandId: "anker",
    image: "/images/products/anker-prime-a110a-1.webp",
    gallery: [
      "/images/products/anker-prime-a110a-1.webp",
      "/images/products/anker-prime-a110a-2.webp",
      "/images/products/anker-prime-a110a-3.webp",
      "/images/products/anker-prime-a110a-4.webp",
    ],
    compatibility: ["USB-C", "iOS", "Android", "Universal"],
    variants: [
      { id: "pw-004-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "A110A",
    reviewCoverImage: "/images/reviews/anker-prime-a110a-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      capacity: { ar: "26,250mAh", en: "26,250mAh" },
      output: { ar: "300 واط إجمالي / 140 واط للمنفذ", en: "300W total / 140W per USB-C port" },
      ports: { ar: "2× Type-C + 1× USB-A", en: "2x USB-C + 1x USB-A" },
      recharge: { ar: "إدخال مزدوج 250 واط — 50% في 13 دقيقة", en: "250W dual input — 50% in 13 min" },
      display: { ar: "شاشة ذكية + تحكم بالتطبيق", en: "Smart display + app control" },
    },
  },
  {
    id: "pw-005",
    slug: "oraimo-powergan-451",
    name: { ar: "شاحن أورايمو PowerGaN 451 فائق السرعة 45 واط (OCW-5451E)", en: "Oraimo PowerGaN 451 45W Ultra-Fast Charger (OCW-5451E)" },
    shortDescription: {
      ar: "تقنية GaN وقدرة 45 واط بمنفذ Type-C وكابل هدية",
      en: "GaN technology, 45W via a single Type-C port, cable included",
    },
    longDescription: {
      ar: "قوة كبيرة في حجم صغير: تقنية GaN لشحن أسرع وحجم أصغر، وقدرة 45 واط بمنفذ Type-C، ودعم بروتوكولات PD 3.0 و QC 4.0+ لشحن آيفون وسامسونج وشاومي وكل أجهزتك، وتقنية AniFast الذكية اللي بتظبط التيار حسب جهازك وتحافظ على بطاريته، و9 طبقات حماية متكاملة لشحن آمن — ومعاه كابل Type-C to Type-C بطول متر هدية.",
      en: "Big power in a small body: GaN technology for faster charging in a smaller size, 45W through a single Type-C port, PD 3.0 and QC 4.0+ support for iPhone, Samsung, Xiaomi and all your devices, smart AniFast technology that adapts the current to your device and protects its battery, and 9 layers of protection for safe charging — with a 1-metre Type-C to Type-C cable included.",
    },
    categorySlug: "power-charging",
    brandId: "oraimo",
    image: "/images/products/oraimo-powergan-451-1.webp",
    gallery: [
      "/images/products/oraimo-powergan-451-1.webp",
      "/images/products/oraimo-powergan-451-2.webp",
      "/images/products/oraimo-powergan-451-3.webp",
      "/images/products/oraimo-powergan-451-4.webp",
    ],
    compatibility: ["USB-C", "iOS", "Android", "Universal"],
    variants: [
      { id: "pw-005-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "OCW-5451E",
    reviewCoverImage: "/images/reviews/oraimo-powergan-451-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      technology: { ar: "GaN", en: "GaN" },
      power: { ar: "45 واط", en: "45W" },
      ports: { ar: "1× Type-C", en: "1x USB-C" },
      protocols: { ar: "PD 3.0 / QC 4.0+", en: "PD 3.0 / QC 4.0+" },
      contents: { ar: "كابل Type-C بطول 1 متر مرفق", en: "1m USB-C cable included" },
    },
  },
  {
    id: "pw-006",
    slug: "anker-nano-a121d",
    name: { ar: "شاحن أنكر نانو 45 واط بشاشة ذكية وقاعدة قابلة للطي (A121D)", en: "Anker Nano 45W Charger with Smart Display, Foldable (A121D)" },
    shortDescription: {
      ar: "قوة 45 واط وشاشة ذكية وقاعدة قابلة للطي 180°",
      en: "45W power, smart display, 180-degree foldable prongs",
    },
    longDescription: {
      ar: "شاحن صغير بذكاء كبير: قوة 45 واط بمنفذ Type-C واحد بيشحن آيفون 18 برو لحد 50% في 15 دقيقة بس، وشاشة ذكية بتعرض قدرة الشحن والحرارة واسم جهازك ونسبة بطاريته لحظة بلحظة وبتتعرف على موديله، ووضع عناية Care Mode بيحافظ على عمر البطارية أثناء شحن الليل، وحماية ActiveShield 5.0 بأكتر من 10 ملايين فحص لدرجة الحرارة يوميًا، وقاعدة مزدوجة قابلة للطي 180° بحجم أصغر 47% وأخف 36% من الشواحن العادية — ومتوفر بخمسة ألوان.",
      en: "A small charger with big brains: 45W through a single Type-C port that charges an iPhone 18 Pro to 50% in just 15 minutes, a smart display showing charging power, temperature, your device name and its battery level live while recognising its model, a Care Mode that protects battery health during overnight charging, ActiveShield 5.0 protection with over 10 million temperature checks a day, and dual foldable prongs (180°) in a body 47% smaller and 36% lighter than regular chargers — available in five colours.",
    },
    categorySlug: "power-charging",
    brandId: "anker",
    image: "/images/products/anker-nano-a121d-1.webp",
    gallery: [
      "/images/products/anker-nano-a121d-1.webp",
      "/images/products/anker-nano-a121d-2.webp",
      "/images/products/anker-nano-a121d-3.webp",
      "/images/products/anker-nano-a121d-4.webp",
    ],
    compatibility: ["USB-C", "iOS", "Android"],
    variants: [
      { id: "pw-006-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "A121D",
    reviewCoverImage: "/images/reviews/anker-nano-a121d-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      power: { ar: "45 واط", en: "45W" },
      ports: { ar: "1× Type-C", en: "1x USB-C" },
      display: { ar: "شاشة ذكية (واط، حرارة، نسبة البطارية)", en: "Smart display (watts, temperature, battery %)" },
      design: { ar: "قاعدة قابلة للطي 180° — 75 جرام", en: "180-degree foldable prongs — 75g" },
      contents: { ar: "الشاحن فقط — بدون كابل", en: "Charger only — no cable included" },
    },
  },

  // ── Creator Gear (real) ───────────────────────────────────────────────────
  {
    id: "cg-002",
    slug: "general-gm39",
    name: { ar: "مايك جينرال GM39 اللاسلكي المزدوج للآيفون", en: "General GM39 Dual Wireless Microphone for iPhone" },
    shortDescription: {
      ar: "مايكين لاسلكيين بمستقبِل Lightning ومدى 50 متر",
      en: "Two wireless mics with a Lightning receiver and 50m range",
    },
    longDescription: {
      ar: "مايكين لاسلكيين في علبة شحن واحدة مصممين خصوصًا للآيفون بمنفذ Lightning — وصّل المستقبِل وسجّل فورًا من غير أي إعدادات، صوت نقي بخاصية خفض الضوضاء والتقاط من كل الاتجاهات، ومدى لاسلكي لحد 50 متر وبطارية لحد 6 ساعات، والمستقبِل نفسه فيه منفذ شحن تقدر تشحن بيه آيفونك وانت بتسجل — الحل المثالي لصنّاع المحتوى والبودكاست والمقابلات والبث المباشر.",
      en: "Two wireless microphones in one charging case, designed specifically for iPhone with a Lightning receiver — plug in the receiver and record instantly with no setup, pure sound with noise reduction and omnidirectional pickup, up to 50 metres of wireless range and up to 6 hours of battery, and the receiver itself has a charging port so you can charge your iPhone while recording — the ideal solution for content creators, podcasts, interviews and live streaming.",
    },
    categorySlug: "creator-gear",
    brandId: "general",
    image: "/images/products/general-gm39-1.jpg",
    gallery: [
      "/images/products/general-gm39-1.jpg",
      "/images/products/general-gm39-2.jpg",
    ],
    compatibility: ["iOS", "Lightning", "Wireless"],
    variants: [
      { id: "cg-002-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "GM39",
    reviewCoverImage: "/images/reviews/general-gm39-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      type: { ar: "مايكين لاسلكيين + مستقبِل Lightning", en: "2 wireless mics + Lightning receiver" },
      range: { ar: "حتى 50 متر", en: "Up to 50m" },
      battery: { ar: "حتى 6 ساعات", en: "Up to 6 hours" },
      pickup: { ar: "التقاط من كل الاتجاهات + خفض ضوضاء", en: "Omnidirectional + noise reduction" },
    },
  },
  {
    id: "cg-003",
    slug: "plokama-vm-10",
    name: { ar: "مايك بلوكاما VM-10 اللاسلكي بمستقبِل Type-C", en: "PLOKAMA VM-10 Wireless Microphone with Type-C Receiver" },
    shortDescription: {
      ar: "مايك كليب 8 جرام فقط ومدى 25 متر وغطاء فروي ضد الرياح",
      en: "An 8g clip mic with 25m range and a furry windscreen",
    },
    longDescription: {
      ar: "مايك كليب لاسلكي خفيف جدًا — 8 جرام بس — بيتثبت على الهدوم ويلقط الصوت من كل الاتجاهات 360° بتقنية 2.4G ومدى لحد 25 متر، معاه غطاء فروي ضد الرياح لتسجيل نقي بره البيت ومحول Lightning للآيفون، والمستقبِل Type-C تقدر تشحن بيه موبايلك وانت بتسجل — رفيقك المثالي في اللايف والفلوقات والمقابلات.",
      en: "An ultra-light wireless clip microphone — just 8 grams — that clips onto your clothes and picks up sound from every direction (360°) over 2.4G with up to 25 metres of range. It comes with a furry windscreen for clean outdoor recording and a Lightning adapter for iPhone, and the Type-C receiver lets you charge your phone while you record — your ideal companion for live streams, vlogs and interviews.",
    },
    categorySlug: "creator-gear",
    brandId: "plokama",
    image: "/images/products/plokama-vm-10-1.jpg",
    gallery: [
      "/images/products/plokama-vm-10-1.jpg",
      "/images/products/plokama-vm-10-2.jpg",
    ],
    compatibility: ["Android", "USB-C", "Wireless"],
    variants: [
      { id: "cg-003-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "VM-10",
    reviewCoverImage: "/images/reviews/plokama-vm-10-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      type: { ar: "مايك كليب + مستقبِل Type-C", en: "Clip mic + Type-C receiver" },
      range: { ar: "حتى 25 متر", en: "Up to 25m" },
      weight: { ar: "8 جرام", en: "8g" },
      pickup: { ar: "التقاط 360°", en: "360-degree pickup" },
      contents: { ar: "غطاء فروي ضد الرياح مرفق", en: "Furry windscreen included" },
    },
  },
  {
    id: "cg-004",
    slug: "hollyland-lark-a1",
    name: { ar: "مايك هوليلاند Lark A1 اللاسلكي (طقم كومبو)", en: "Hollyland Lark A1 Wireless Microphone (Combo Kit)" },
    shortDescription: {
      ar: "صوت Hi-Fi 48kHz/24-bit ومدى 200 متر وطقم كومبو كامل",
      en: "48kHz/24-bit Hi-Fi audio, 200m range, full combo kit",
    },
    longDescription: {
      ar: "الاحترافية بسعر ذكي: صوت Hi-Fi بجودة 48kHz/24-bit ومدى لاسلكي لحد 200 متر، وخفض ضوضاء ذكي بـ3 مستويات وحماية تلقائية من تشويه الصوت العالي. المرسل وزنه 8 جرام بس وبيتثبت مغناطيسيًا، وبطاريته لحد 9 ساعات و54 ساعة مع علبة الشحن. طقم الكومبو: مرسلين + مستقبِل Type-C + مستقبِل Lightning + علبة شحن وشنطة حمل وواقيات رياح فروية — جاهز لأي موبايل وأي محتوى.",
      en: "Professional quality at a smart price: 48kHz/24-bit Hi-Fi audio with up to 200 metres of wireless range, 3-level intelligent noise cancellation and automatic clip protection. The transmitter weighs just 8 grams, attaches magnetically, and runs up to 9 hours — 54 hours with the charging case. The combo kit includes 2 transmitters, a Type-C receiver, a Lightning receiver, the charging case, a carrying bag and furry windshields — ready for any phone and any content.",
    },
    categorySlug: "creator-gear",
    brandId: "hollyland",
    image: "/images/products/hollyland-lark-a1-1.jpg",
    gallery: [
      "/images/products/hollyland-lark-a1-1.jpg",
      "/images/products/hollyland-lark-a1-2.jpg",
    ],
    compatibility: ["iOS", "Android", "USB-C", "Lightning", "Wireless"],
    variants: [
      { id: "cg-004-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "LARK-A1-COMBO",
    reviewCoverImage: "/images/reviews/hollyland-lark-a1-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      audio: { ar: "Hi-Fi 48kHz/24-bit", en: "48kHz/24-bit Hi-Fi" },
      range: { ar: "حتى 200 متر", en: "Up to 200m" },
      "noise-cancellation": { ar: "خفض ضوضاء ذكي 3 مستويات", en: "3-level intelligent noise cancellation" },
      battery: { ar: "9 ساعات / 54 ساعة مع العلبة", en: "9h / 54h with case" },
      contents: { ar: "مرسلين + مستقبِلين + علبة شحن", en: "2 TX + 2 RX + charging case" },
    },
  },
  {
    id: "cg-005",
    slug: "general-led20",
    name: { ar: "إضاءة جينرال LED20 RGB لتصوير الفيديو", en: "General LED20 RGB Video Light" },
    shortDescription: {
      ar: "لوحة 20 واط، حرارة لون 2500-9900K وألوان RGB كاملة",
      en: "20W panel, 2500-9900K colour temperature and full RGB",
    },
    longDescription: {
      ar: "لوحة إضاءة محمولة 20 واط بتديك تحكم كامل: حرارة لون من 2500K لحد 9900K وألوان RGB كاملة 360°، ودقة ألوان عالية CRI 96+ وسطوع لحد 1000 لكس — ألوان حقيقية وشكل احترافي في أي فيديو. بطاريتها 4500mAh بتتشحن Type-C وبتتركب على الكاميرا أو الترايبود، مناسبة للاستوديو والتصوير بره.",
      en: "A portable 20W light panel with full control: colour temperature from 2500K to 9900K and full 360-degree RGB colours, high CRI 96+ colour accuracy and up to 1000 lux of brightness — true colours and a professional look in any video. Its 4500mAh battery charges over Type-C and it mounts on cameras or tripods, at home in the studio or on outdoor shoots.",
    },
    categorySlug: "creator-gear",
    brandId: "general",
    image: "/images/products/general-led20-1.png",
    gallery: [
      "/images/products/general-led20-1.png",
      "/images/products/general-led20-2.png",
      "/images/products/general-led20-3.png",
      "/images/products/general-led20-4.png",
      "/images/products/general-led20-5.png",
      "/images/products/general-led20-6.png",
    ],
    compatibility: ["Universal", "USB-C"],
    variants: [
      { id: "cg-005-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "LED20",
    reviewCoverImage: "/images/reviews/general-led20-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      power: { ar: "20 واط", en: "20W" },
      "color-temperature": { ar: "2500K – 9900K + RGB كامل", en: "2500K-9900K + full RGB" },
      cri: { ar: "CRI 96+", en: "CRI 96+" },
      brightness: { ar: "حتى 1000 لكس", en: "Up to 1000 lux" },
      battery: { ar: "4500mAh — شحن Type-C", en: "4500mAh — Type-C charging" },
    },
  },
  {
    id: "cg-006",
    slug: "plokama-live-p19-pro",
    name: { ar: "إضاءة بلوكاما LIVE-P19 Pro RGB بقوة 80 واط", en: "PLOKAMA LIVE-P19 Pro RGB 80W Light" },
    shortDescription: {
      ar: "لوحة 19 بوصة بقوة 80 واط وريموت لاسلكي وإمالة 270°",
      en: "19-inch 80W panel with wireless remote and 270-degree tilt",
    },
    longDescription: {
      ar: "لوحة إضاءة كبيرة 19 بوصة (28×40 سم) بقوة 80 واط لإضاءة ملء احترافية في اللايف والتصوير، حرارة لون 3200K-6500K من الدافئ للبارد وألوان RGB كاملة، تحكم كامل بالريموت اللاسلكي وقاعدة إمالة لحد 270° وظهر مخرّم لتبديد الحرارة — ومعاها الحامل والريموت وبطاريات AAA جاهزة على الشغل.",
      en: "A large 19-inch (28x40cm) 80W light panel for professional fill lighting in live streams and shoots, 3200K-6500K colour temperature from warm to cool plus full RGB colours, full control from the wireless remote, a tilt mount up to 270 degrees and a perforated back for heat dissipation — with the mount, remote and AAA batteries included, ready to work.",
    },
    categorySlug: "creator-gear",
    brandId: "plokama",
    image: "/images/products/plokama-live-p19-pro-1.png",
    gallery: [
      "/images/products/plokama-live-p19-pro-1.png",
      "/images/products/plokama-live-p19-pro-2.webp",
      "/images/products/plokama-live-p19-pro-3.webp",
    ],
    compatibility: ["Universal"],
    variants: [
      { id: "cg-006-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "LIVE-P19-PRO",
    reviewCoverImage: "/images/reviews/plokama-live-p19-pro-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      power: { ar: "80 واط", en: "80W" },
      size: { ar: "19 بوصة (28×40 سم)", en: "19-inch (28x40cm)" },
      "color-temperature": { ar: "3200K – 6500K + RGB كامل", en: "3200K-6500K + full RGB" },
      control: { ar: "ريموت لاسلكي + إمالة 270°", en: "Wireless remote + 270-degree tilt" },
    },
  },

  // ── Speakers (real) ───────────────────────────────────────────────────────
  {
    id: "sp-001",
    slug: "oraimo-spacebox-pro",
    name: { ar: "سبيكر أورايمو SpaceBox Pro اللاسلكي 80 واط (OBS-682)", en: "Oraimo SpaceBox Pro Wireless Speaker 80W (OBS-682)" },
    shortDescription: {
      ar: "قوة 80 واط بنظام 2.1 وإضاءة إيقاعية ووضع كاريوكي",
      en: "80W 2.1 sound system, rhythm lights and karaoke mode",
    },
    longDescription: {
      ar: "صوت حفلات بجد: قوة 80 واط بنظام صوتي 2.1 (ووفر 4 بوصة وتويتران ومشعّان سلبيان) وباس عميق بتقنية HavyBass، وإضاءة إيقاعية لا نهائية بتتحرك مع المزيكا، ووضع كاريوكي للتوصيل بمايك، وبطارية تدوم حتى 27 ساعة مع وضع تعزيز التشغيل، وبيتشحن بالكامل في ساعتين وبيشتغل باور بانك 10 واط لأجهزتك — ومعاه حزام كتف هدية وبلوتوث 5.4.",
      en: "Real party sound: 80W of power from a 2.1 sound system (4-inch woofer, two tweeters and two passive radiators) with deep HavyBass bass, infinity rhythm lights that move with the music, a karaoke mode for connecting a microphone, up to 27 hours of battery with Playtime Boost mode, a full charge in two hours, and it even works as a 10W power bank for your devices — with a shoulder strap included and Bluetooth 5.4.",
    },
    categorySlug: "speakers",
    brandId: "oraimo",
    image: "/images/products/oraimo-spacebox-pro-1.webp",
    gallery: [
      "/images/products/oraimo-spacebox-pro-1.webp",
      "/images/products/oraimo-spacebox-pro-2.webp",
      "/images/products/oraimo-spacebox-pro-3.webp",
      "/images/products/oraimo-spacebox-pro-4.webp",
    ],
    compatibility: ["iOS", "Android", "Wireless", "USB-C", "Universal"],
    variants: [
      { id: "sp-001-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9999 },
    ],
    price: 9999,
    _samplePrice: true,
    inStock: true,
    sku: "OBS-682",
    reviewCoverImage: "/images/reviews/oraimo-spacebox-pro-cover.png",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      power: { ar: "80 واط — نظام صوتي 2.1", en: "80W — 2.1 sound system" },
      sound: { ar: "باس HavyBass", en: "HavyBass" },
      battery: { ar: "حتى 27 ساعة (وضع تعزيز التشغيل)", en: "Up to 27h (Playtime Boost mode)" },
      connectivity: { ar: "بلوتوث 5.4 + AUX + TF + USB", en: "Bluetooth 5.4 + AUX + TF + USB" },
      extras: { ar: "وضع كاريوكي + باور بانك 10 واط + حزام كتف", en: "Karaoke mode + 10W power bank + shoulder strap" },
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
