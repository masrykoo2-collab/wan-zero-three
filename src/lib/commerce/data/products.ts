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
      ar: "شاشة كبيرة 2.01 بوصة عالية الوضوح بزجاج مضاد للخدش، ومكالمات بلوتوث من معصمك بالسماعة والمايك المدمجين، وتتبع شامل لصحتك ورياضتك: نبض القلب والأكسجين في الدم والنوم وأكثر من 120 وضعًا رياضيًا، مع إشعارات ذكية ووجوه ساعة قابلة للتخصيص والتحكم في الموسيقى عبر تطبيق oraimo Health — وبطارية 300mAh تدوم 7 أيام وتتشحن بالكامل في 3 ساعات، ومقاومة ماء 1ATM.",
      en: "A large 2.01-inch HD display with anti-scratch glass, Bluetooth calls from your wrist through the built-in speaker and microphone, and complete health and sports tracking: heart rate, blood oxygen, sleep and over 120 sport modes, with smart notifications, customizable watch faces and music control via the oraimo Health app — a 300mAh battery that lasts 7 days and fully charges in 3 hours, with 1ATM water resistance.",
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
      { id: "sw-004-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9010 },
    ],
    price: 9010,
    inStock: true,
    sku: "OSW-805",
    reviewCoverImage: "/images/reviews/oraimo-watch-5-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/CvE3KeNcLBE",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      display: { ar: "شاشة 2.01 بوصة TFT بدقة 240×296 — زجاج مضاد للخدش", en: "2.01″ TFT display, 240×296 — anti-scratch glass" },
      battery: { ar: "300mAh — حتى 7 أيام", en: "300mAh — up to 7 days" },
      charging: { ar: "DC 5V 100mA — الشحن الكامل في 3 ساعات", en: "DC 5V 100mA — full charge in 3 hours" },
      connectivity: { ar: "مكالمات بلوتوث 5.3", en: "Bluetooth 5.3 calls" },
      sensors: { ar: "نبض القلب + الأكسجين + النوم + أكثر من 120 وضعًا رياضيًا", en: "Heart rate + SpO2 + sleep + 120+ sport modes" },
      technology: { ar: "تطبيق oraimo Health + إشعارات ذكية + وجوه ساعة قابلة للتخصيص", en: "oraimo Health app + smart notifications + customizable watch faces" },
      compatibility: { ar: "iOS / Android", en: "iOS / Android" },
      "water-resistance": { ar: "1ATM", en: "1ATM" },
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
      ar: "شاشة AMOLED مقاس 1.82 بوصة بدقة 480×408 وكثافة 347 نقطة في البوصة مع شاشة تعمل دائمًا، في جسم ألومنيوم نحيف 9.9 مم ووزن 26 جرامًا فقط — مكالمات بلوتوث، وتتبع صحي متقدم بتقنيتي TruSleep 4.0 وTruSeen 5.5 لنبض القلب والأكسجين والنوم والتوتر، وأكثر من 100 وضع تمرين مع GPS بخمسة أنظمة، وتطبيق Stay Fit لإدارة السعرات — وبطارية تدوم حتى 10 أيام كحد أقصى (7 أيام عادي و4 أيام مع الشاشة الدائمة)، وتشحن عبر قاعدة مغناطيسية: 10 دقائق شحن تكفي يوم استخدام، ومقاومة ماء 5ATM.",
      en: "A 1.82-inch AMOLED display at 480×408 and 347 PPI with an always-on display, in a slim 9.9mm aluminium body weighing just 26 grams — Bluetooth calls, advanced health tracking with TruSleep 4.0 and TruSeen 5.5 for heart rate, blood oxygen, sleep and stress, over 100 workout modes with five-system GPS, and the Stay Fit app for calorie management — a battery that lasts up to 10 days at most (7 days typical, 4 days with always-on display), charging via a magnetic cradle: 10 minutes of charging covers a day of use, and 5ATM water resistance.",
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
      { id: "sw-005-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9012 },
    ],
    price: 9012,
    inStock: true,
    sku: "WATCH-FIT-3",
    reviewCoverImage: "/images/reviews/huawei-watch-fit-3-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/cKAJW1WahdY",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      display: { ar: "AMOLED 1.82 بوصة 480×408 — شاشة تعمل دائمًا", en: "1.82″ AMOLED 480×408 — always-on display" },
      battery: { ar: "حتى 10 أيام كحد أقصى / 7 أيام عادي / 4 أيام مع الشاشة الدائمة", en: "Up to 10 days max / 7 days typical / 4 days with AOD" },
      charging: { ar: "شحن مغناطيسي — 10 دقائق = يوم استخدام", en: "Magnetic charging — 10 min = 1 day of use" },
      connectivity: { ar: "مكالمات بلوتوث 5.2", en: "Bluetooth 5.2 calls" },
      sensors: { ar: "TruSleep 4.0 + TruSeen 5.5 + GPS بخمسة أنظمة + أكثر من 100 وضع تمرين", en: "TruSleep 4.0 + TruSeen 5.5 + 5-system GPS + 100+ workout modes" },
      compatibility: { ar: "iOS / Android", en: "iOS / Android" },
      "water-resistance": { ar: "5ATM", en: "5ATM" },
      quantity: { ar: "ساعة + قاعدة شحن مغناطيسية بالكابل + أدلة", en: "Watch + magnetic charging cradle with cable + manuals" },
    },
  },
  {

    id: "sw-006",
    slug: "infinix-xwatch-3-we",
    name: { ar: "ساعة إنفينكس XWatch 3 WE الذكية", en: "Infinix XWatch 3 WE Smart Watch" },
    shortDescription: {
      ar: "شاشة 2.01 بوصة ساطعة، مكالمات بلوتوث ورسائل، وبطارية حتى 7 أيام",
      en: "Bright 2.01-inch display, Bluetooth calls and texts, up to 7-day battery",
    },
    longDescription: {
      ar: "شاشة ساطعة 2.01 بوصة بدقة 240×296 وسطوع 600 شمعة، ومكالمات بلوتوث ورسائل نصية من معصمك، وتتبع لنبض القلب والأكسجين في الدم والنوم مع 23 وضعًا رياضيًا، ومساعد صوتي بالذكاء الاصطناعي وأكثر من 200 وجه ساعة (8 مدمجة) — بطارية 300mAh تدوم حتى 7 أيام في الاستخدام العادي (10 أيام في وضع الاستعداد) وتتشحن بالكامل في 3 ساعات، ومقاومة ماء وغبار IP68، عبر تطبيق My Health.",
      en: "A bright 2.01-inch display at 240×296 and 600 nits, Bluetooth calls and text messages from your wrist, heart-rate, blood-oxygen and sleep tracking with 23 sport modes, an AI voice assistant and over 200 watch faces (8 built-in) — a 300mAh battery lasting up to 7 days in typical use (10 days on standby) and fully charging in 3 hours, IP68 water and dust resistance, via the My Health app.",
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
      { id: "sw-006-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9014 },
    ],
    price: 9014,
    inStock: true,
    sku: "XWATCH-3-WE",
    reviewCoverImage: "/images/reviews/infinix-xwatch-3-we-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/TAsgbssGx0s",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      display: { ar: "شاشة 2.01 بوصة TFT بدقة 240×296 — سطوع 600 شمعة", en: "2.01″ TFT display, 240×296 — 600 nits brightness" },
      battery: { ar: "300mAh — حتى 7 أيام (10 أيام استعداد)", en: "300mAh — up to 7 days (10 days standby)" },
      charging: { ar: "الشحن الكامل في 3 ساعات", en: "Full charge in 3 hours" },
      connectivity: { ar: "مكالمات ورسائل بلوتوث 5.2", en: "Bluetooth 5.2 calls and texts" },
      sensors: { ar: "نبض القلب + الأكسجين + النوم + 23 وضعًا رياضيًا", en: "Heart rate + SpO2 + sleep + 23 sport modes" },
      technology: { ar: "مساعد صوتي بالذكاء الاصطناعي + أكثر من 200 وجه ساعة", en: "AI voice assistant + 200+ watch faces" },
      compatibility: { ar: "iOS / Android", en: "iOS / Android" },
      "water-resistance": { ar: "IP68", en: "IP68" },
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
      ar: "شاشة AMOLED كبيرة 1.96 بوصة بدقة 410×502 وسطوع 600 شمعة مع شاشة تعمل دائمًا، ومكالمات بلوتوث بمايك مزدوج مع إلغاء الضوضاء واتصال بجهازين، ونظام تحديد مواقع بخمسة أنظمة (GPS وBeiDou وGLONASS وGalileo وQZSS) مع أكثر من 150 وضعًا رياضيًا وتعرّف تلقائي على 6 أنشطة — بطارية 470mAh تدوم حتى 18 يومًا في الاستخدام العادي (12 يومًا مكثفًا و7 أيام مع الشاشة الدائمة) وتشحن مغناطيسيًا، ومقاومة ماء 5ATM، وتتبع شامل للصحة والنوم والتوتر مع مساعد صوتي ودعم Alexa وأكثر من 200 وجه ساعة.",
      en: "A large 1.96-inch AMOLED display at 410×502 and 600 nits with an always-on display, Bluetooth calls with a dual microphone and noise cancellation plus dual-device connection, five-system positioning (GPS, BeiDou, GLONASS, Galileo, QZSS) with over 150 sport modes and automatic detection of 6 activities — a 470mAh battery lasting up to 18 days in typical use (12 days heavy use, 7 days with always-on display) with magnetic charging, 5ATM water resistance, and complete health, sleep and stress tracking with a voice assistant, Alexa support and over 200 watch faces.",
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
      { id: "sw-007-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9016 },
    ],
    price: 9016,
    inStock: true,
    sku: "M2352W1",
    reviewCoverImage: "/images/reviews/redmi-watch-5-lite-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/fdAXgCUjEjc",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      display: { ar: "AMOLED 1.96 بوصة 410×502 — شاشة تعمل دائمًا", en: "1.96″ AMOLED 410×502 — always-on display" },
      battery: { ar: "470mAh — حتى 18 يوم (12 يوم مكثف / 7 أيام مع الشاشة الدائمة)", en: "470mAh — up to 18 days (12 days heavy / 7 days with AOD)" },
      charging: { ar: "شحن مغناطيسي", en: "Magnetic charging" },
      connectivity: { ar: "مكالمات بلوتوث 5.3 — اتصال بجهازين", en: "Bluetooth 5.3 calls — dual-device" },
      sensors: { ar: "GPS بخمسة أنظمة + أكثر من 150 وضعًا رياضيًا + تعرّف تلقائي على 6 أنشطة", en: "5-system GPS + 150+ sport modes + auto-detects 6 activities" },
      "water-resistance": { ar: "5ATM", en: "5ATM" },
      quantity: { ar: "ساعة + حزام + دليل + كابل شحن", en: "Watch + strap + manual + charging cable" },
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
      ar: "عزل ضوضاء تكيفي قوي لحد 42dB بمستويات يدوية تقدر تظبطها، ووضع شفافية تسمع بيه اللي حواليك من غير ما تقلع السماعة — مشغّل 10mm مع تقنية BassUp لباس عميق وقوي، وعلبة شحن 2 في 1 بتشتغل كمان حامل للموبايل. بطارية تدوم 10 ساعات للسماعات (7 ساعات مع العزل) وحتى 45 ساعة مع العلبة (30 ساعة مع العزل)، وشحن سريع: 10 دقائق = ساعتان، والسماعات بتتشحن في ساعة والعلبة في ساعتين ونصف عبر منفذ USB-C — بلوتوث 5.4 مع اتصال بجهازين، ومقاومة ماء IPX5، وتحكم كامل من تطبيق soundcore (عزل تكيفي، والبحث عن السماعات، وتحديثات البرنامج، واختبار ملاءمة الأذن)، واستخدام سماعة واحدة لوحدها.",
      en: "Strong adaptive noise cancelling up to 42dB with manual levels you can adjust, plus a transparency mode that lets you hear the world around you without removing the earbuds — 10mm drivers with BassUp for deep, powerful bass, and a 2-in-1 charging case that also works as a phone stand. The battery lasts 10 hours per charge (7 hours with ANC on) and up to 45 hours with the case (30 hours with ANC on), with fast charging: 10 minutes = 2 hours; the earbuds charge in 1 hour and the case in 2.5 hours over USB-C — Bluetooth 5.4 with dual-device connection, IPX5 water resistance, and full control from the soundcore app (adaptive ANC, Find Earbuds, firmware updates, ear-fit test), plus single-earbud use.",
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
      { id: "ea-004-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9018 },
    ],
    price: 9018,
    inStock: true,
    sku: "R50I-NC",
    reviewCoverImage: "/images/reviews/anker-soundcore-r50i-nc-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/QNs-onvzc1I",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      anc: { ar: "عزل ضوضاء تكيفي حتى 42dB + وضع الشفافية", en: "Adaptive ANC up to 42dB + transparency mode" },
      battery: { ar: "10 ساعات (ANC مغلق) / 7 ساعات (ANC مفتوح) — حتى 45 ساعة مع العلبة", en: "10h (ANC off) / 7h (ANC on) — up to 45h with case" },
      driver: { ar: "مشغّل 10mm + BassUp", en: "10mm driver + BassUp" },
      connectivity: { ar: "بلوتوث 5.4 + اتصال مزدوج", en: "Bluetooth 5.4 + dual-device" },
      charging: { ar: "شحن سريع 10 دقائق = ساعتان — منفذ USB-C", en: "Fast charge 10 min = 2h — USB-C port" },
      "water-resistance": { ar: "IPX5", en: "IPX5" },
      quantity: { ar: "سماعتان + علبة شحن + كابل USB-C + 3 أطقم أطراف أذن + أدلة", en: "2 earbuds + charging case + USB-C cable + 3 ear-tip sets + guides" },
    },
  },
  {

    id: "ea-005",
    slug: "oraimo-freepods-neo",
    name: { ar: "سماعات أورايمو FreePods Neo OTW-330S اللاسلكية", en: "Oraimo FreePods Neo OTW-330S Wireless Earbuds" },
    shortDescription: {
      ar: "مكالمات واضحة بتقنية ENC وبطارية حتى 50 ساعة ومقاومة للماء IPX4",
      en: "Clear ENC calls, up to 50-hour battery, IPX4 water resistance",
    },
    longDescription: {
      ar: "سماعات خفيفة بتصميم نصف داخل الأذن مريح ومثبت بإحكام، بمشغّل كبير 12.4mm للباس وصوت محيطي Sound360 يخليك في قلب المشهد، ومكالمات واضحة حتى في الزحمة بتقنية إلغاء ضوضاء المكالمات بستة مايكات (3 في كل سماعة) — بطارية تدوم 7 ساعات للسماعات وحتى 50 ساعة مع علبة الشحن، وشحن سريع AniFast: 10 دقائق = 120 دقيقة تشغيل، والشحن الكامل في حوالي ساعتين عبر كابل Type-C، ووضع ألعاب منخفض زمن الاستجابة مع معادل صوت EQ عبر تطبيق oraimo sound، ومقاومة ماء IPX4 للسماعات (مش للعلبة).",
      en: "Lightweight half-in-ear earbuds with a comfortable, secure fit, a large 12.4mm driver for bass and Sound360 spatial sound that puts you at the centre of the scene, and clear calls even in crowds thanks to call-noise cancellation with six microphones (3 per earbud) — a battery that lasts 7 hours per charge and up to 50 hours with the case, AniFast fast charging: 10 minutes = 120 minutes of playtime, a full charge in about 2 hours over a Type-C cable, a low-latency game mode with EQ via the oraimo sound app, and IPX4 water resistance for the earbuds (not the case).",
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
      { id: "ea-005-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9020 },
    ],
    price: 9020,
    inStock: true,
    sku: "OTW-330S",
    reviewCoverImage: "/images/reviews/oraimo-freepods-neo-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/9LL6GvtuesE",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      microphone: { ar: "مكالمات ENC — 6 مايكات (3 لكل سماعة)", en: "ENC calls — 6 mics (3 per earbud)" },
      battery: { ar: "50 ساعة إجمالًا (7 ساعات للسماعات)", en: "50h total (7h per charge)" },
      driver: { ar: "مشغّل 12.4mm + صوت محيطي Sound360", en: "12.4mm driver + Sound360 spatial sound" },
      connectivity: { ar: "بلوتوث 5.3 — مدى 10 متر", en: "Bluetooth 5.3 — 10m range" },
      charging: { ar: "شحن AniFast — 10 دقائق = 120 دقيقة، الشحن الكامل ~ساعتان", en: "AniFast charging — 10 min = 120 min, full charge ~2h" },
      "water-resistance": { ar: "IPX4 (للسماعات فقط)", en: "IPX4 (earbuds only)" },
      technology: { ar: "وضع ألعاب منخفض الاستجابة + EQ عبر التطبيق", en: "Low-latency game mode + EQ via app" },
      quantity: { ar: "سماعتان + علبة شحن + كابل Type-C + دليل", en: "2 earbuds + charging case + Type-C cable + guide" },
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
      ar: "سماعات لاسلكية خفيفة بتصميم مريح داخل الأذن وصوت نقي مع خفض للضوضاء، تحكم كامل باللمس واقتران فوري من نافذة منبثقة أول ما تفتح العلبة، ودعم للمساعد الصوتي Siri — علبة شحن 300mAh وسماعة 30mAh، ووقت مكالمات لحد 4.5 ساعة ووقت استعداد 24 ساعة، ومتوافقة مع آيفون وأندرويد.",
      en: "Lightweight wireless earbuds with a comfortable in-ear design and clear sound with noise reduction, full touch control and instant pop-up pairing the moment you open the case, plus Siri voice-assistant support — a 300mAh charging case and 30mAh earbuds, up to 4.5 hours of talk time and 24 hours of standby, and compatibility with iPhone and Android.",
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
      { id: "ea-006-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9022 },
    ],
    price: 9022,
    inStock: true,
    sku: "INKAX-TWS",
    reviewCoverImage: "/images/reviews/inkax-tws-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/VwYRIe-Ee-8",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      connectivity: { ar: "بلوتوث", en: "Bluetooth" },
      microphone: { ar: "تقليل الضوضاء", en: "Noise reduction" },
      technology: { ar: "تحكم باللمس + اقتران منبثق + دعم Siri", en: "Touch control + pop-up pairing + Siri support" },
      battery: { ar: "علبة 300mAh + سماعة 30mAh — مكالمات 4.5 ساعة، استعداد 24 ساعة", en: "300mAh case + 30mAh earbud — 4.5h talk time, 24h standby" },
      compatibility: { ar: "iOS / Android", en: "iOS / Android" },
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
      ar: "عزل ضوضاء هجين Hybrid ANC بمايكين داخليين ومايكين خارجيين بيقللوا الضوضاء لحد 90%، ومشغّلات ديناميكية 40mm لصوت مفصّل معتمد Hi-Res عبر AUX وباس قوي بتقنية BassUp — بطارية تدوم 60 ساعة من غير العزل و40 ساعة معاه، وشحن سريع: 5 دقائق = 4 ساعات تشغيل، والشحن الكامل في حوالي ساعتين عبر منفذ USB-C. اتصال بجهازين في نفس الوقت عبر بلوتوث 5.0، ووضع شفافية تسمع بيه اللي حواليك، وتخصيص الصوت بمعادل EQ مع 22 إعدادًا مسبقًا من تطبيق soundcore، ومكالمات واضحة، وشهادة TCO للاستدامة.",
      en: "Hybrid ANC with two inner and two outer microphones that cut noise by up to 90%, and 40mm dynamic drivers for detailed Hi-Res certified audio via AUX with powerful BassUp bass — a battery that lasts 60 hours with ANC off and 40 hours with it on, fast charging: 5 minutes = 4 hours of playtime, and a full charge in about 2 hours over USB-C. Dual-device connection over Bluetooth 5.0, a transparency mode to hear your surroundings, custom sound with an EQ offering 22 presets in the soundcore app, crystal-clear calls, and TCO certification for sustainability.",
    },
    categorySlug: "headphones",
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
      { id: "ea-007-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9024 },
    ],
    price: 9024,
    inStock: true,
    sku: "Q20I",
    reviewCoverImage: "/images/reviews/anker-soundcore-q20i-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/BOmJXMwqQwc",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      anc: { ar: "عزل ضوضاء هجين — تقليل حتى 90% + وضع الشفافية", en: "Hybrid ANC — up to 90% reduction + transparency mode" },
      driver: { ar: "مشغّل 40mm + BassUp — صوت Hi-Res عبر AUX", en: "40mm driver + BassUp — Hi-Res audio via AUX" },
      battery: { ar: "60 ساعة بدون ANC / 40 ساعة مع ANC", en: "60h without ANC / 40h with ANC" },
      connectivity: { ar: "اتصال مزدوج — بلوتوث 5.0 + AUX", en: "Dual-device — Bluetooth 5.0 + AUX" },
      charging: { ar: "شحن سريع 5 دقائق = 4 ساعات — الشحن الكامل ~ساعتان (USB-C)", en: "Fast charge 5 min = 4h — full charge ~2h (USB-C)" },
      technology: { ar: "معادل EQ مع 22 إعدادًا مسبقًا + شهادة TCO", en: "EQ with 22 presets + TCO Certified" },
    },
  },
  {

    id: "ea-008",
    slug: "oraimo-boompop-2",
    name: { ar: "هيدفون أورايمو BoomPop 2 اللاسلكي (OHP-610)", en: "Oraimo BoomPop 2 Wireless Headphones (OHP-610)" },
    shortDescription: {
      ar: "باس عميق قوي وبطارية 60 ساعة وتصميم قابل للطي",
      en: "Powerful deep bass, 60-hour battery, foldable design",
    },
    longDescription: {
      ar: "باس عميق وقوي بمشغّل 40mm بغشاء PET ومغناطيس NdFeB، وبطارية 500mAh تدوم 60 ساعة تشغيل، ومكالمات واضحة بخاصية ENC لعزل ضوضاء المكالمات، ووضع ألعاب بزمن استجابة منخفض وضبط EQ عبر تطبيق oraimo sound — شحن سريع AniFast: 15 دقيقة = 10 ساعات تشغيل، والشحن الكامل في 1.5 ساعة عبر منفذ Type-C، وتصميم مريح قابل للطي مع دعم Aux in والمايكروفون، وبلوتوث 5.2 بمدى 10 متر.",
      en: "Deep, powerful bass from a 40mm driver with a PET diaphragm and NdFeB magnet, a 500mAh battery with 60 hours of playtime, clear calls with ENC call-noise cancellation, a low-latency game mode and EQ tuning via the oraimo sound app — AniFast fast charging: 15 minutes = 10 hours of playtime, a full charge in 1.5 hours over Type-C, a comfortable foldable design with Aux-in and microphone support, and Bluetooth 5.2 with a 10-metre range.",
    },
    categorySlug: "headphones",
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
      { id: "ea-008-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9026 },
    ],
    price: 9026,
    inStock: true,
    sku: "OHP-610",
    reviewCoverImage: "/images/reviews/oraimo-boompop-2-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/Izmj8tarQGE",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      driver: { ar: "مشغّل 40mm بغشاء PET + مغناطيس NdFeB — باس عميق", en: "40mm driver with PET diaphragm + NdFeB magnet — deep bass" },
      battery: { ar: "60 ساعة تشغيل — بطارية 500mAh", en: "60h playtime — 500mAh battery" },
      microphone: { ar: "مكالمات ENC", en: "ENC calls" },
      connectivity: { ar: "بلوتوث 5.2 + AUX + Type-C", en: "Bluetooth 5.2 + AUX + Type-C" },
      charging: { ar: "شحن AniFast — 15 دقيقة = 10 ساعات، الشحن الكامل 1.5 ساعة", en: "AniFast charging — 15 min = 10h, full charge 1.5h" },
      foldable: { ar: "قابل للطي", en: "Foldable" },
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
      ar: "افصل عن الدوشة واستمتع بصوت نقي: عزل ضوضاء هجين Hybrid ANC، وصوت غامر بباس قوي من مشغّل 40mm، وبطارية لحد 65 ساعة تشغيل (44 ساعة مع العزل)، ومكالمات واضحة بمايكات متعددة وتقنية الذكاء الاصطناعي، واتصال بجهازين في نفس الوقت، ووضع شفافية تسمع بيه اللي حواليك من غير ما تقلع السماعة، وتحكم باللمس ووسائد أذن ناعمة وتصميم قابل للطي مثالي للسفر — بلوتوث 5.4 بمدى 10 متر أو كابل AUX 3.5mm، وشحن سريع Type-C: 10 دقائق = 10 ساعات تشغيل، والشحن الكامل في حوالي ساعتين.",
      en: "Shut out the noise and enjoy pure sound: hybrid ANC, immersive sound with powerful bass from 40mm drivers, up to 65 hours of playtime (44 hours with ANC on), clear calls with multiple microphones and AI technology, dual-device connection, a transparency mode to hear your surroundings without removing the headphones, touch controls, soft ear cushions and a foldable travel-friendly design — Bluetooth 5.4 with a 10-metre range or a 3.5mm AUX cable, and fast Type-C charging: 10 minutes = 10 hours of playtime, with a full charge in about 2 hours.",
    },
    categorySlug: "headphones",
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
      { id: "ea-009-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9028 },
    ],
    price: 9028,
    inStock: true,
    sku: "OHP-915N",
    reviewCoverImage: "/images/reviews/oraimo-boompop-n-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/Age9oNV4fyw",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      anc: { ar: "عزل ضوضاء هجين Hybrid ANC + وضع الشفافية", en: "Hybrid ANC + transparency mode" },
      driver: { ar: "مشغّل 40 ملم", en: "40mm drivers" },
      battery: { ar: "حتى 65 ساعة (ANC مغلق) / 44 ساعة (ANC مفتوح)", en: "Up to 65h (ANC off) / 44h (ANC on)" },
      connectivity: { ar: "بلوتوث 5.4 + AUX 3.5mm + اتصال مزدوج", en: "Bluetooth 5.4 + AUX 3.5mm + dual-device" },
      microphone: { ar: "مايكات متعددة + ذكاء اصطناعي لمكالمات واضحة", en: "Multiple mics + AI for clear calls" },
      charging: { ar: "شحن سريع — 10 دقائق = 10 ساعات، الشحن الكامل ~ساعتان", en: "Fast charging — 10 min = 10h, full charge ~2h" },
      foldable: { ar: "قابل للطي", en: "Foldable" },
      quantity: { ar: "هيدفون + كابل AUX + كابل Type-C + دليل", en: "Headphones + AUX cable + Type-C cable + guide" },
    },
  },
  {

    id: "ea-010",
    slug: "jnuobi-h10",
    name: { ar: "هيدفون جينوبي JNUOBI H10 اللاسلكي", en: "JNUOBI H10 Wireless Headphones" },
    shortDescription: {
      ar: "صوت ستيريو HiFi بباس قوي وإضاءة LED ملونة RGB",
      en: "HiFi stereo sound with powerful bass and colourful RGB LED lighting",
    },
    longDescription: {
      ar: "تجربة صوتية غامرة بتصميم أنيق ومتقن: تقنية نقل صوت بلا فقدان (Lossless) لصوت نقي عالي الجودة من غير تأخير أثناء اللعب، وصوت HiFi عالي الدقة وباس قوي يخلي المزيكا حية، وإضاءة LED ملونة RGB بشكل مميز — متوافق مع كل الموبايلات ومشغلات المزيكا المحمولة وأجهزة الألعاب والكمبيوتر، للمزيكا والألعاب في أي مكان.",
      en: "An immersive audio experience with a sleek, meticulously crafted design: lossless transmission technology for crystal-clear, high-quality sound with no lag during gameplay, high-resolution HiFi sound and powerful extra bass that brings your music to life, plus colourful RGB LED lighting in a distinctive look — compatible with all mobile phones, portable music players, gaming consoles and computers, for music and gaming anywhere.",
    },
    categorySlug: "headphones",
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
      { id: "ea-010-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9030 },
    ],
    price: 9030,
    inStock: true,
    sku: "H10",
    reviewCoverImage: "/images/reviews/jnuobi-h10-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/VOGenuJDR8w",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      technology: { ar: "صوت ستيريو HiFi + باس قوي + إضاءة LED ملونة RGB", en: "HiFi stereo sound + extra bass + colourful RGB LED lighting" },
      connectivity: { ar: "بلوتوث", en: "Bluetooth" },
      compatibility: { ar: "موبايل + كمبيوتر + أجهزة ألعاب", en: "Phones + PCs + consoles" },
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
      ar: "سعة 10000mAh بتصميم فائق النحافة (14.6 مم) ووزن 225 جرامًا، وشحن سريع 22.5 واط ببروتوكولَي PD وQC 3.0 — 3 منافذ إخراج (منفذا USB-A ومنفذ Type-C) تشحن 3 أجهزة في نفس الوقت، وشاشة LED رقمية بتوضح نسبة البطارية بدقة، ووضع تيار منخفض (بضغطتين) مخصص للسماعات والساعات الذكية، وحماية AniFast من الشحن الزائد والتفريغ الزائد والدوائر القصيرة، وجسم قوي مقاوم للسقوط — وبيشحن نفسه أثناء شحن أجهزتك، ومعاه كابل شحن سريع من USB-A إلى Type-C.",
      en: "10000mAh in an ultra-slim body (14.6mm) weighing 225 grams, with 22.5W fast charging via PD and QC 3.0 protocols — 3 outputs (two USB-A ports and one Type-C port) to charge 3 devices at once, a digital LED display showing the battery level precisely, a low-current mode (double-press) made for earbuds and smartwatches, AniFast protection against overcharging, over-discharging and short circuits, and a tough drop-resistant body — it charges itself while charging your devices, and it comes with a fast USB-A to Type-C charging cable.",
    },
    categorySlug: "power-bank",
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
      { id: "pw-003-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9032 },
    ],
    price: 9032,
    inStock: true,
    sku: "OPB-7100Q",
    reviewCoverImage: "/images/reviews/oraimo-toast-22-5-byte-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/z1kiCJUXGos",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      capacity: { ar: "10000mAh", en: "10000mAh" },
      power: { ar: "شحن سريع 22.5 واط", en: "22.5W fast charging" },
      ports: { ar: "Type-C + 2× USB-A — شحن 3 أجهزة معًا", en: "Type-C + 2× USB-A — charge 3 devices at once" },
      display: { ar: "شاشة LED لنسبة البطارية", en: "LED battery % display" },
      charging: { ar: "دخل Type-C مع PD — يشحن نفسه أثناء شحن الأجهزة", en: "Type-C input with PD — charges itself while charging devices" },
      technology: { ar: "AniFast + PD + QC 3.0 + وضع تيار منخفض", en: "AniFast + PD + QC 3.0 + low-current mode" },
      quantity: { ar: "باور بانك + كابل USB-A إلى Type-C", en: "Power bank + USB-A to Type-C cable" },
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
      ar: "وحش الشحن المحمول: سعة ضخمة 26,250mAh (99.75Wh) — مسموح بحملها على الطيارة — وقوة إجمالية 300 واط بتشحن 3 أجهزة في نفس الوقت — لابتوب وموبايل وتابلت — بمنفذين Type-C لحد 140 واط للمنفذ الواحد ومنفذ USB-A بقوة 22.5 واط، وبيتشحن هو نفسه بسرعة خيالية بإدخال مزدوج 250 واط يوصل 50% في 13 دقيقة و80% في 40 دقيقة (وإدخال أحادي لحد 140 واط، أو 150 واط ببروتوكول Anker) — وشاشة ذكية بتعرض البطارية المتبقية والوقت المتبقي وقدرة الإخراج لحظة بلحظة، وتحكم كامل من تطبيق أنكر بالبلوتوث، وتقنية PowerIQ 4.0 بتوزع الطاقة بذكاء على أجهزتك وحماية ActiveShield 4.0 بأكتر من 10 ملايين فحص حرارة يوميًا، ودعم الشحن السريع 2.0 من سامسونج ولحد 40 واط لسلسلة iPhone 17 — ويقدر يشحن لابتوبين MacBook Pro بالسرعة الكاملة في نفس الوقت (حوالي 1.1 شحنة لـ MacBook Pro M5)، وبيشحن نفسه أثناء شحن أجهزتك.",
      en: "The portable charging beast: a huge 26,250mAh (99.75Wh) capacity — flight-approved — and 300W total output charging 3 devices at once — laptop, phone and tablet — through two USB-C ports at up to 140W each plus a 22.5W USB-A port. It recharges itself at blazing speed with 250W dual input reaching 50% in 13 minutes and 80% in 40 minutes (single-port input up to 140W, or 150W with the Anker Protocol) — a smart display showing remaining battery, time left and output power live, full control from the Anker app over Bluetooth, PowerIQ 4.0 distributing power intelligently across your devices, ActiveShield 4.0 protection with over 10 million temperature checks a day, Samsung Fast Charging 2.0 support and up to 40W for the iPhone 17 series — it can charge two MacBook Pros at full speed at the same time (about 1.1 charges for a MacBook Pro M5), and it recharges itself while charging your devices.",
    },
    categorySlug: "power-bank",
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
      { id: "pw-004-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9034 },
    ],
    price: 9034,
    inStock: true,
    sku: "A110A",
    reviewCoverImage: "/images/reviews/anker-prime-a110a-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/VjujSE_Zx5o",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      capacity: { ar: "26,250mAh (99.75Wh) — مسموح بحملها على الطيارة", en: "26,250mAh (99.75Wh) — flight-approved" },
      power: { ar: "إجمالي 300 واط — 140 واط لكل منفذ USB-C", en: "300W total — 140W per USB-C" },
      ports: { ar: "2× USB-C + 1× USB-A", en: "2× USB-C + 1× USB-A" },
      charging: { ar: "دخل مزدوج 250 واط — 50% في 13 دقيقة و80% في 40 دقيقة", en: "Dual-input 250W — 50% in 13 min, 80% in 40 min" },
      display: { ar: "شاشة ذكية تعرض البطارية المتبقية والوقت المتبقي وقدرة الإخراج", en: "Smart display: remaining battery, time left, output power" },
      technology: { ar: "PowerIQ 4.0 + ActiveShield 4.0 + AnkerSense + تحكم عبر التطبيق", en: "PowerIQ 4.0 + ActiveShield 4.0 + AnkerSense + app control" },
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
      ar: "قوة كبيرة في حجم صغير: تقنية GaN لشحن أسرع وحجم أصغر وتيار مستقر يحمي البطارية ويطوّل عمرها، وقدرة 45 واط بمنفذ Type-C واحد (5V⎓3A و9V⎓3A و12V⎓3A و15V⎓3A و20V⎓2.25A)، ودعم بروتوكولَي PD 3.0 وQC 4.0+ لشحن آيفون وسامسونج وشاومي وهواوي وTECNO وإنفينكس وكل أجهزتك، وتقنية AniFast الذكية اللي بتظبط التيار حسب جهازك لأسرع وأأمن شحن، و9 طبقات حماية متكاملة لشحن آمن وموثوق — ومعاه كابل Type-C to Type-C بطول متر.",
      en: "Big power in a small body: GaN technology for faster charging in a smaller size with a stable current that protects your battery and extends its life, 45W through a single Type-C port (5V⎓3A, 9V⎓3A, 12V⎓3A, 15V⎓3A, 20V⎓2.25A), PD 3.0 and QC 4.0+ support for iPhone, Samsung, Xiaomi, HUAWEI, TECNO, Infinix and all your devices, smart AniFast technology that adapts the current to your device for the fastest and safest charge, and 9 layers of protection for safe, reliable charging — with a 1-metre Type-C to Type-C cable.",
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
      { id: "pw-005-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9036 },
    ],
    price: 9036,
    inStock: true,
    sku: "OCW-5451E",
    reviewCoverImage: "/images/reviews/oraimo-powergan-451-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/zs_G0i5hbzg",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      technology: { ar: "GaN + AniFast", en: "GaN + AniFast" },
      power: { ar: "45 واط", en: "45W" },
      ports: { ar: "منفذ Type-C واحد", en: "Single Type-C port" },
      charging: { ar: "شحن حتى 20V⎓2.25A", en: "Up to 20V⎓2.25A" },
      compatibility: { ar: "PD 3.0 + QC 4.0+ — آيفون وسامسونج وشاومي وهواوي وTECNO وإنفينكس", en: "PD 3.0 + QC 4.0+ — iPhone, Samsung, Xiaomi, HUAWEI, TECNO, Infinix" },
      quantity: { ar: "شاحن + كابل Type-C إلى Type-C بطول 1 متر", en: "Charger + 1m Type-C to Type-C cable" },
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
      ar: "شاحن صغير بذكاء كبير: قوة 45 واط بمنفذ USB-C واحد، وشاشة ذكية بتعرض اسم جهازك ونسبة بطاريته والقدرة الفورية بالواط ودرجة الحرارة وأوضاع الشحن لحظة بلحظة، بأكتر من 20 واجهة ورسوم متحركة مرحة — بتتعرف على iPhone 15 و16 و17 وiPad الجيل العاشر والأحدث، وبتتحدث عبر تطبيق Anker (OTA) عشان تتعرف على iPhone 18 والموديلات الجديدة. بروتوكولات PD حتى 45 واط وPPS بقدرة 3A و5A وAVS مع وضع عناية Care Mode المعتمد من TÜV بيحافظ على عمر البطارية أثناء شحن الليل، وحماية ActiveShield 5.0 بأكتر من 10 ملايين فحص لدرجة الحرارة يوميًا — الشاحن أبرد لحد 36°F من حدود السلامة وبطارية جهازك أبرد لحد 9°F — وقاعدة مزدوجة قابلة للطي (90° للاستخدام العادي و180° مسطحة للأماكن الضيقة) بحجم أصغر 47% وأخف 36% من شاحن 30 واط العادي، ووزن 75 جرامًا فقط، ومتوفر بخمسة ألوان — والعلبة فيها الشاحن فقط من غير كابل.",
      en: "A small charger with big brains: 45W through a single USB-C port, and a smart display showing your device name, its battery level, real-time charging power in watts, temperature and charging mode live, with over 20 interfaces and playful animations — it recognises iPhone 15, 16 and 17 and iPad 10th generation and later, and updates via the Anker app (OTA) to recognise iPhone 18 and future models. PD up to 45W, PPS at 3A and 5A, and AVS with TÜV-certified Care Mode that protects battery health during overnight charging, plus ActiveShield 5.0 protection with over 10 million temperature checks a day — the charger stays up to 36°F cooler than safety limits and your device battery up to 9°F cooler — dual foldable prongs (90° for standard use, 180° flat for tight spaces) in a body 47% smaller and 36% lighter than a standard 30W charger, weighing just 75 grams, available in five colours — the box contains the charger only, no cable.",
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
      { id: "pw-006-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9038 },
    ],
    price: 9038,
    inStock: true,
    sku: "A121D",
    reviewCoverImage: "/images/reviews/anker-nano-a121d-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/hAjiMfLBptE",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      power: { ar: "45 واط", en: "45W" },
      ports: { ar: "منفذ USB-C واحد", en: "Single USB-C port" },
      display: { ar: "شاشة ذكية تعرض الواط والحرارة ونسبة البطارية — تدور 180° وتطفي بعد دقيقة", en: "Smart display: watts, temperature, battery % — rotates 180°, off after 1 min" },
      technology: { ar: "ActiveShield 5.0 + وضع العناية Care Mode المعتمد من TÜV", en: "ActiveShield 5.0 + TÜV-certified Care Mode" },
      charging: { ar: "PD حتى 45 واط + PPS 3A/5A + AVS", en: "PD up to 45W + PPS 3A/5A + AVS" },
      compatibility: { ar: "يتعرف على iPhone 15/16/17 وiPad الجيل العاشر+ — تحديث OTA لـ iPhone 18", en: "Recognises iPhone 15/16/17 and iPad 10th gen+ — OTA update for iPhone 18" },
      quantity: { ar: "الشاحن فقط — بدون كابل", en: "Charger only — no cable included" },
    },
  },

  // ── Creator Gear (real) ───────────────────────────────────────────────────
  {

    id: "cg-002",
    slug: "general-gm39",
    name: { ar: "مايك جينرال GM39 اللاسلكي المزدوج للآيفون", en: "General GM39 Dual Wireless Microphone for iPhone" },
    shortDescription: {
      ar: "مايكين لاسلكيين بمستقبِل Lightning ووضع صدى وكتم صوت",
      en: "Two wireless mics with a Lightning receiver, reverb mode and mute",
    },
    longDescription: {
      ar: "مايكين لاسلكيين في علبة شحن واحدة مصممين خصوصًا للآيفون بمنفذ Lightning — وصّل المستقبِل وسجّل فورًا من غير أي إعدادات أو تطبيقات، صوت نقي بخاصية خفض الضوضاء والتقاط شامل من كل الاتجاهات (20Hz–20kHz)، ووضع صدى (Reverb) لإضافة تأثير صوتي مميز، وكتم صوت بضغطة زر، ومؤشرات LED واضحة لحالة التشغيل والاتصال والشحن، وتنبيه انخفاض البطارية بوميض أحمر كل 10 ثواني — والمستقبِل نفسه فيه منفذ Type-C تقدر تشحن بيه آيفونك وانت بتسجل، والشحن عبر منفذ Type-C في المايك وعلبة الشحن — الحل المثالي لصنّاع المحتوى والبودكاست والمقابلات والبث المباشر.",
      en: "Two wireless microphones in one charging case, designed specifically for iPhone with a Lightning receiver — plug in the receiver and record instantly with no setup or apps, pure sound with noise reduction and omnidirectional pickup (20Hz–20kHz), a Reverb mode for a distinctive sound effect, one-press mute, clear LED indicators for power, connection and charging, and a low-battery alert that flashes red every 10 seconds — the receiver itself has a Type-C port so you can charge your iPhone while recording, and charging is via a Type-C port on the mic and the case — the ideal solution for content creators, podcasts, interviews and live streaming.",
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
      { id: "cg-002-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9040 },
    ],
    price: 9040,
    inStock: true,
    sku: "GM39",
    reviewCoverImage: "/images/reviews/general-gm39-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/fsvYMUU9c2g",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      technology: { ar: "مايك لاسلكي مزدوج للآيفون — 2.4GHz", en: "Dual wireless mic for iPhone — 2.4GHz" },
      microphone: { ar: "التقاط شامل 360° (20Hz–20kHz) + تقليل ضوضاء + وضع صدى", en: "Omni 360° pickup (20Hz–20kHz) + noise reduction + reverb mode" },
      connectivity: { ar: "لاسلكي 2.4GHz — اقتران تلقائي بعد التوصيل", en: "2.4GHz wireless — auto-pairing after plug-in" },
      charging: { ar: "شحن Type-C (المايك وعلبة الشحن) + شحن الهاتف أثناء الاستخدام", en: "Type-C charging (mic and case) + charge phone while recording" },
      quantity: { ar: "مايكان + مستقبِل Lightning + علبة شحن + شبكة عزل هواء", en: "2 mics + Lightning receiver + charging case + windscreen" },
    },
  },
  {

    id: "cg-003",
    slug: "plokama-vm-10",
    name: { ar: "مايك بلوكاما VM-10 اللاسلكي بمستقبِل Type-C", en: "PLOKAMA VM-10 Wireless Microphone with Type-C Receiver" },
    shortDescription: {
      ar: "مايك كليب لاسلكي بمستقبِل Type-C ومدى 25 متر والتقاط 360°",
      en: "Wireless clip mic with a Type-C receiver, 25m range and 360° pickup",
    },
    longDescription: {
      ar: "مايك كليب لاسلكي خفيف بيتثبت على الهدوم ويلقط الصوت من كل الاتجاهات 360° بتقنية 2.4G ومدى لحد 25 متر، معاه غطاء فروي ضد الرياح لتسجيل نقي بره البيت، ومستقبِل Type-C — وتظهر في صور القائمة محول Lightning إضافي — رفيقك المثالي في اللايف والفلوقات والمقابلات والبودكاست وتسجيل الفيديو.",
      en: "A lightweight wireless clip microphone that clips onto your clothes and picks up sound from every direction (360°) over 2.4G with up to 25 metres of range, with a furry windscreen for clean outdoor recording and a Type-C receiver — the listing photos also show an additional Lightning adapter — your ideal companion for live streams, vlogs, interviews, podcasts and video recording.",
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
      { id: "cg-003-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9042 },
    ],
    price: 9042,
    inStock: true,
    sku: "VM-10",
    reviewCoverImage: "/images/reviews/plokama-vm-10-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/pNb1zWj876M",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      technology: { ar: "مايك لاسلكي بمستقبِل Type-C — 2.4G", en: "Wireless mic with Type-C receiver — 2.4G" },
      microphone: { ar: "التقاط 360° فائق الوضوح", en: "360° ultra-clear pickup" },
      connectivity: { ar: "مدى حتى 25 متر", en: "Range up to 25m" },
      quantity: { ar: "مايك + مستقبِل Type-C + واقي رياح فرو + محول صغير", en: "Mic + Type-C receiver + furry windscreen + small adapter" },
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
      ar: "الاحترافية بسعر ذكي: صوت Hi-Fi بجودة 48kHz/24-bit وتحمل صوت عالي لحد 120dB من غير تشويه، ومدى لاسلكي لحد 200 متر بتقنية 2.4GHz، وخفض ضوضاء ذكي بـ3 مستويات (ضعيف/متوسط/قوي) وحماية تلقائية من تشويه الصوت العالي، مع إعدادات EQ جاهزة (متوازن/منخفض/ساطع) وصدى قابل للظبط (صغير/متوسط/كبير) وضبط كسب على 6 مستويات من تطبيق HollyAudio. المرسل وزنه 8 جرام بس وسمكه 0.9 سم وبيتثبت مغناطيسيًا، وبطاريته 65mAh لحد 9 ساعات (6.5 ساعات مع العزل) و54 ساعة مع علبة الشحن (460mAh) — والشحن في أقل من 1.5 ساعة — وتقدر تشحن موبايلك من منفذ المستقبِل وانت بتسجل (معتمد MFi من آبل). طقم الكومبو: مرسلين + مستقبِل Type-C + مستقبِل Lightning + علبة شحن وشنطة حمل ومغناطيسين وواقيات رياح فروية وكابل USB-A إلى USB-C — جاهز لأي موبايل وأي محتوى.",
      en: "Professional quality at a smart price: 48kHz/24-bit Hi-Fi audio handling loud sounds up to 120dB without distortion, up to 200 metres of wireless range on 2.4GHz, 3-level intelligent noise cancellation (Weak/Medium/Strong) and automatic clip protection, with ready EQ presets (Balance/Low/Bright), adjustable reverb (Small/Medium/Large) and 6-level gain control from the HollyAudio app. The transmitter weighs just 8 grams, is 0.9cm thick and attaches magnetically, with a 65mAh battery for up to 9 hours (6.5 hours with noise cancelling) and 54 hours with the 460mAh charging case — charging in under 1.5 hours — and you can charge your phone from the receiver's port while recording (Apple MFi certified). The combo kit includes 2 transmitters, a Type-C receiver, a Lightning receiver, the charging case, a carrying bag, 2 magnets, furry windshields and a USB-A to USB-C cable — ready for any phone and any content.",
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
      { id: "cg-004-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9044 },
    ],
    price: 9044,
    inStock: true,
    sku: "LARK-A1-COMBO",
    reviewCoverImage: "/images/reviews/hollyland-lark-a1-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/dw2ifGByaks",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      technology: { ar: "صوت Hi-Fi 48kHz/24-bit + إلغاء ضوضاء ذكي 3 مستويات + EQ وصدى", en: "48kHz/24-bit Hi-Fi audio + 3-level intelligent noise cancelling + EQ & reverb" },
      microphone: { ar: "التقاط شامل 20Hz–20kHz، حد أقصى 120dB، حساسية -37dBV", en: "Omni 20Hz–20kHz, 120dB max SPL, -37dBV sensitivity" },
      connectivity: { ar: "مدى حتى 200 متر", en: "Range up to 200m" },
      battery: { ar: "مايك 65mAh — 9 ساعات (6.5 مع العزل) / 54 ساعة مع العلبة (460mAh)", en: "65mAh mic — 9h (6.5h with NC) / 54h with case (460mAh)" },
      charging: { ar: "شحن المايك والعلبة في أقل من 1.5 ساعة + شحن الهاتف أثناء الاستخدام", en: "Mic and case charge in under 1.5h + charge phone while recording" },
      quantity: { ar: "مايكان + مستقبِل USB-C + مستقبِل Lightning + علبة شحن + حقيبة + واقيات رياح", en: "2 TX + USB-C RX + Lightning RX + charging case + bag + windshields" },
    },
  },
  {

    id: "cg-005",
    slug: "general-led20",
    name: { ar: "إضاءة جينرال LED20 RGB لتصوير الفيديو", en: "General LED20 RGB Video Light" },
    shortDescription: {
      ar: "لوحة 20 واط، حرارة لون 2500-8500K وألوان RGB كاملة",
      en: "20W panel, 2500-8500K colour temperature and full RGB",
    },
    longDescription: {
      ar: "لوحة إضاءة محمولة 20 واط بتديك تحكم كامل: حرارة لون من 2500K لحد 8500K وألوان RGB كاملة، ودقة ألوان عالية CRI 96+ وسطوع لحد 1000 لكس على مسافة نصف متر — ألوان حقيقية وشكل احترافي في أي فيديو. بتتشحن عبر منفذ USB-C وبتتركب على الكاميرا أو الترايبود، وبتتحكم فيها عن بُعد من تطبيق الموبايل — مناسبة للاستوديو والتصوير بره.",
      en: "A portable 20W light panel with full control: colour temperature from 2500K to 8500K and full RGB colours, high CRI 96+ colour accuracy and up to 1000 lux of brightness at half a metre — true colours and a professional look in any video. It charges over a USB-C port, mounts on cameras or tripods, and is controlled remotely from a phone app — at home in the studio or on outdoor shoots.",
    },
    categorySlug: "pro-lighting",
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
      { id: "cg-005-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9046 },
    ],
    price: 9046,
    inStock: true,
    sku: "LED20",
    reviewCoverImage: "/images/reviews/general-led20-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/BDi1MbCkr5M",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      power: { ar: "20 واط", en: "20W" },
      technology: { ar: "RGB + Bi-Color — حرارة لون 2500K–8500K + CRI 96+ + سطوع 1000 لكس", en: "RGB + Bi-Color — 2500K–8500K + CRI 96+ + 1000 lux" },
      charging: { ar: "شحن USB-C + تحكم عن بُعد عبر التطبيق", en: "USB-C charging + remote control via app" },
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
    categorySlug: "tripod",
    brandId: "plokama",
    image: "/images/products/plokama-live-p19-pro-1.png",
    gallery: [
      "/images/products/plokama-live-p19-pro-1.png",
      "/images/products/plokama-live-p19-pro-2.webp",
      "/images/products/plokama-live-p19-pro-3.webp",
    ],
    compatibility: ["Universal"],
    variants: [
      { id: "cg-006-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9048 },
    ],
    price: 9048,
    inStock: true,
    sku: "LIVE-P19-PRO",
    reviewCoverImage: "/images/reviews/plokama-live-p19-pro-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/uMcmyoVeozY",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      power: { ar: "80 واط", en: "80W" },
      technology: { ar: "لوحة 19 بوصة RGB + ريموت لاسلكي + حرارة لون 3200K–6500K", en: "19-inch RGB panel + wireless remote + 3200K–6500K" },
      quantity: { ar: "لوحة + حامل + ريموت + بطاريات AAA", en: "Panel + mount + remote + AAA batteries" },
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
      ar: "صوت حفلات بجد: قوة 80 واط بنظام صوتي 2.1 (ووفر 4 بوصة وتويتران 2 بوصة ومشعّان سلبيان 3 بوصة) وباس عميق بتقنية HavyBass مع وضع Bass Mode، وإضاءة إيقاعية لا نهائية بتتحرك مع المزيكا وتتخصص من تطبيق Oraimo Sound، وتأثيرات كاريوكي قابلة للتخصيص (صدى ونغمة وسرعة) — بطارية 10000mAh/36Wh تدوم 6 ساعات بأعلى صوت و10 ساعات بصوت متوسط (وحتى 20 ساعة بصوت 50%)، وبتتشحن بالكامل في ساعتين عبر منفذ Type-C، ومقاومة ماء IPX5، وبلوتوث 5.4 مع AUX وبطاقة TF وUSB، وإمكانية اقتران سماعتين معًا بصوت ستيريو حقيقي — ومعاه حزام كتف هدية ومقبض مدمج.",
      en: "Real party sound: 80W of power from a 2.1 sound system (4-inch woofer, two 2-inch tweeters and two 3-inch passive radiators) with deep HavyBass bass and Bass Mode, infinity rhythm lights that move with the music and can be customised from the Oraimo Sound app, and customisable karaoke effects (echo, tone and tempo) — a 10000mAh/36Wh battery lasting 6 hours at maximum volume and 10 hours at medium volume (up to 20 hours at 50% volume), fully charging in two hours over Type-C, IPX5 water resistance, Bluetooth 5.4 with AUX, TF card and USB inputs, and the option to pair two speakers together for true stereo sound — with a shoulder strap included and a built-in handle.",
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
      { id: "sp-001-default", label: { ar: "قياسي", en: "Standard" }, inStock: true, price: 9050 },
    ],
    price: 9050,
    inStock: true,
    sku: "OBS-682",
    reviewCoverImage: "/images/reviews/oraimo-spacebox-pro-cover.png",
    youtubeVideoUrl: "https://youtube.com/shorts/IG3apkMTJnE",
    isNew: true,
    addedAt: "2026-12-06T00:00:00Z",
    specs: {
      power: { ar: "80 واط — 2.1 قناة", en: "80W — 2.1 channel" },
      driver: { ar: "ووفر 4 بوصة + 2 تويتر 2 بوصة + 2 مشعّ سلبي 3 بوصة + HavyBass", en: "4″ woofer + 2× 2″ tweeters + 2× 3″ passive radiators + HavyBass" },
      battery: { ar: "10000mAh — 6 ساعات بأعلى صوت / 10 ساعات متوسط / حتى 20 ساعة", en: "10000mAh — 6h max volume / 10h medium / up to 20h" },
      charging: { ar: "شحن كامل في ساعتين — منفذ Type-C", en: "Full charge in 2 hours — Type-C port" },
      connectivity: { ar: "بلوتوث 5.4 + AUX + TF + USB + اقتران TWS", en: "Bluetooth 5.4 + AUX + TF + USB + TWS pairing" },
      technology: { ar: "أضواء إيقاعية Infinity + تأثيرات كاريوكي قابلة للتخصيص", en: "Infinity rhythm lights + customisable karaoke effects" },
      "water-resistance": { ar: "IPX5", en: "IPX5" },
      quantity: { ar: "سبيكر + حزام كتف + كابل شحن + دليل سريع + دليل ترحيب", en: "Speaker + shoulder strap + charging cable + quick guide + welcome guide" },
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
