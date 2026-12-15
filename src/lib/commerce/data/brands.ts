/**
 * Manufacturers / Brands registry.
 * Brand-to-category links collected per Ahmed request (2026-12-15);
 * product counts are computed from real products in the UI (0 while empty).
 */

import type { CategoryBrand } from "@/types/commerce";

export const BRANDS: CategoryBrand[] = [
  { id: "fantech", slug: "fantech", categorySlugs: ["computer", "headphones", "lighting-photography", "holders"], categorySortOrders: {"computer": 1, "headphones": 1, "lighting-photography": 6, "holders": 6}, name: { ar: "Fantech", en: "Fantech" }, monogram: "F",  isActive: true, sortOrder: 1 },
  { id: "rapoo", slug: "rapoo", categorySlugs: ["computer", "speakers", "headphones", "gaming", "other"], categorySortOrders: {"computer": 2, "speakers": 10, "headphones": 8, "gaming": 1, "other": 8}, name: { ar: "Rapoo", en: "Rapoo" }, monogram: "R",  isActive: true, sortOrder: 2 },
  { id: "meetion", slug: "meetion", categorySlugs: ["computer", "speakers", "headphones", "holders"], categorySortOrders: {"computer": 3, "speakers": 16, "headphones": 7, "holders": 14}, name: { ar: "Meetion", en: "Meetion" }, monogram: "M",  isActive: true, sortOrder: 3 },
  { id: "hama", slug: "hama", categorySlugs: ["computer", "chargers", "cables", "other"], categorySortOrders: {"computer": 4, "chargers": 14, "cables": 5, "other": 9}, name: { ar: "Hama", en: "Hama" }, monogram: "H",  isActive: true, sortOrder: 4 },
  { id: "msi", slug: "msi", categorySlugs: ["computer"], categorySortOrders: {"computer": 5}, name: { ar: "MSI", en: "MSI" }, monogram: "M",  isActive: true, sortOrder: 5 },
  { id: "recci", slug: "recci", categorySlugs: ["computer", "speakers", "chargers", "cables", "smart-watches", "power-bank", "airpods-earbuds", "headphones", "lighting-photography", "holders", "phone-cases", "other"], categorySortOrders: {"computer": 6, "speakers": 12, "chargers": 1, "cables": 3, "smart-watches": 17, "power-bank": 2, "airpods-earbuds": 14, "headphones": 5, "lighting-photography": 4, "holders": 2, "phone-cases": 2, "other": 7}, name: { ar: "RECCI", en: "RECCI" }, monogram: "R",  isActive: true, sortOrder: 6 },
  { id: "point", slug: "point", categorySlugs: ["computer", "speakers"], categorySortOrders: {"computer": 7, "speakers": 4}, name: { ar: "Point", en: "Point" }, monogram: "P",  isActive: true, sortOrder: 7 },
  { id: "baseus", slug: "baseus", categorySlugs: ["computer", "chargers", "cables", "power-bank", "airpods-earbuds", "headphones", "holders", "other"], categorySortOrders: {"computer": 8, "chargers": 2, "cables": 1, "power-bank": 3, "airpods-earbuds": 4, "headphones": 6, "holders": 1, "other": 6}, name: { ar: "Baseus", en: "Baseus" }, monogram: "B",  isActive: true, sortOrder: 8 },
  { id: "philips", slug: "philips", categorySlugs: ["computer", "speakers", "chargers", "power-bank", "airpods-earbuds", "headphones"], categorySortOrders: {"computer": 9, "speakers": 7, "chargers": 19, "power-bank": 18, "airpods-earbuds": 10, "headphones": 10}, name: { ar: "Philips", en: "Philips" }, monogram: "P",  isActive: true, sortOrder: 9 },
  { id: "aoc", slug: "aoc", categorySlugs: ["computer"], categorySortOrders: {"computer": 10}, name: { ar: "AOC", en: "AOC" }, monogram: "A",  isActive: true, sortOrder: 10 },
  { id: "lenovo", slug: "lenovo", categorySlugs: ["computer"], categorySortOrders: {"computer": 11}, name: { ar: "Lenovo", en: "Lenovo" }, monogram: "L",  isActive: true, sortOrder: 11 },
  { id: "choetech", slug: "choetech", categorySlugs: ["computer", "chargers", "smart-watches", "airpods-earbuds"], categorySortOrders: {"computer": 12, "chargers": 22, "smart-watches": 12, "airpods-earbuds": 17}, name: { ar: "Choetech", en: "Choetech" }, monogram: "C",  isActive: true, sortOrder: 12 },
  { id: "green", slug: "green", categorySlugs: ["computer", "chargers", "power-bank", "airpods-earbuds", "holders"], categorySortOrders: {"computer": 13, "chargers": 23, "power-bank": 11, "airpods-earbuds": 24, "holders": 7}, name: { ar: "GREEN", en: "GREEN" }, monogram: "G",  isActive: true, sortOrder: 13 },
  { id: "gemax", slug: "gemax", categorySlugs: ["computer"], categorySortOrders: {"computer": 14}, name: { ar: "Gemax", en: "Gemax" }, monogram: "G",  isActive: true, sortOrder: 14 },
  { id: "jertech", slug: "jertech", categorySlugs: ["computer"], categorySortOrders: {"computer": 15}, name: { ar: "Jertech", en: "Jertech" }, monogram: "J",  isActive: true, sortOrder: 15 },
  { id: "pwrwave", slug: "pwrwave", categorySlugs: ["computer", "power-bank"], categorySortOrders: {"computer": 16, "power-bank": 19}, name: { ar: "PwrWave", en: "PwrWave" }, monogram: "P",  isActive: true, sortOrder: 16 },
  { id: "sing-e", slug: "sing-e", categorySlugs: ["speakers"], categorySortOrders: {"speakers": 1}, name: { ar: "SING-E", en: "SING-E" }, monogram: "SE",  isActive: true, sortOrder: 17 },
  { id: "kisonli", slug: "kisonli", categorySlugs: ["speakers"], categorySortOrders: {"speakers": 2}, name: { ar: "Kisonli", en: "Kisonli" }, monogram: "K",  isActive: true, sortOrder: 18 },
  { id: "jbl", slug: "jbl", categorySlugs: ["speakers", "headphones", "lighting-photography", "other"], categorySortOrders: {"speakers": 3, "headphones": 15, "lighting-photography": 2, "other": 15}, name: { ar: "JBL", en: "JBL" }, monogram: "J",  isActive: true, sortOrder: 19 },
  { id: "noteface", slug: "noteface", categorySlugs: ["speakers", "power-bank"], categorySortOrders: {"speakers": 5, "power-bank": 5}, name: { ar: "Noteface", en: "Noteface" }, monogram: "N",  isActive: true, sortOrder: 20 },
  { id: "marshall", slug: "marshall", categorySlugs: ["speakers"], categorySortOrders: {"speakers": 6}, name: { ar: "Marshall", en: "Marshall" }, monogram: "M",  isActive: true, sortOrder: 21 },
  { id: "bdt", slug: "bdt", categorySlugs: ["speakers"], categorySortOrders: {"speakers": 8}, name: { ar: "BDT", en: "BDT" }, monogram: "B",  isActive: true, sortOrder: 22 },
  { id: "party-box", slug: "party-box", categorySlugs: ["speakers"], categorySortOrders: {"speakers": 9}, name: { ar: "Party Box", en: "Party Box" }, monogram: "PB",  isActive: true, sortOrder: 23 },
  { id: "bugani", slug: "bugani", categorySlugs: ["speakers"], categorySortOrders: {"speakers": 11}, name: { ar: "BUGANI", en: "BUGANI" }, monogram: "B",  isActive: true, sortOrder: 24 },
  { id: "anker", slug: "anker", categorySlugs: ["speakers", "chargers", "cables", "power-bank", "airpods-earbuds", "headphones", "other"], categorySortOrders: {"speakers": 13, "chargers": 4, "cables": 8, "power-bank": 4, "airpods-earbuds": 2, "headphones": 17, "other": 11}, name: { ar: "أنكر", en: "Anker" }, monogram: "A", logoPath: "/images/brands/anker.svg", accentColor: "#00A9E0", isActive: true, sortOrder: 25 },
  { id: "e-train", slug: "e-train", categorySlugs: ["speakers", "cables", "airpods-earbuds"], categorySortOrders: {"speakers": 14, "cables": 10, "airpods-earbuds": 23}, name: { ar: "E-Train", en: "E-Train" }, monogram: "ET",  isActive: true, sortOrder: 26 },
  { id: "hurrylee", slug: "hurrylee", categorySlugs: ["speakers"], categorySortOrders: {"speakers": 15}, name: { ar: "Hurrylee", en: "Hurrylee" }, monogram: "H",  isActive: true, sortOrder: 27 },
  { id: "oraimo", slug: "oraimo", categorySlugs: ["speakers", "chargers", "cables", "smart-watches", "power-bank", "airpods-earbuds", "headphones", "holders", "other"], categorySortOrders: {"speakers": 17, "chargers": 6, "cables": 7, "smart-watches": 1, "power-bank": 17, "airpods-earbuds": 1, "headphones": 2, "holders": 8, "other": 10}, name: { ar: "أوريمو", en: "Oraimo" }, monogram: "O", logoPath: "/images/brands/oraimo.svg", accentColor: "#84CC16", isActive: true, sortOrder: 28 },
  { id: "qcy", slug: "qcy", categorySlugs: ["speakers", "smart-watches", "power-bank", "airpods-earbuds", "headphones"], categorySortOrders: {"speakers": 18, "smart-watches": 16, "power-bank": 9, "airpods-earbuds": 8, "headphones": 24}, name: { ar: "QCY", en: "QCY" }, monogram: "Q",  isActive: true, sortOrder: 29 },
  { id: "blisbond", slug: "blisbond", categorySlugs: ["speakers", "smart-watches"], categorySortOrders: {"speakers": 19, "smart-watches": 8}, name: { ar: "Blisbond", en: "Blisbond" }, monogram: "B",  isActive: true, sortOrder: 30 },
  { id: "generic", slug: "generic", categorySlugs: ["speakers", "cables", "smart-watches", "power-bank", "airpods-earbuds", "headphones", "phone-cases", "other"], categorySortOrders: {"speakers": 20, "cables": 18, "smart-watches": 7, "power-bank": 8, "airpods-earbuds": 5, "headphones": 20, "phone-cases": 1, "other": 4}, name: { ar: "بدون براند", en: "Generic" }, monogram: "G",  isActive: true, sortOrder: 31 },
  { id: "infinix", slug: "infinix", categorySlugs: ["speakers", "chargers", "cables", "smart-watches", "power-bank", "airpods-earbuds", "headphones"], categorySortOrders: {"speakers": 21, "chargers": 15, "cables": 11, "smart-watches": 10, "power-bank": 16, "airpods-earbuds": 3, "headphones": 14}, name: { ar: "إنفينكس", en: "Infinix" }, monogram: "I", accentColor: "#00A651", isActive: true, sortOrder: 32 },
  { id: "ldnio", slug: "ldnio", categorySlugs: ["chargers", "other"], categorySortOrders: {"chargers": 3, "other": 17}, name: { ar: "LDNIO", en: "LDNIO" }, monogram: "L",  isActive: true, sortOrder: 33 },
  { id: "joyroom", slug: "joyroom", categorySlugs: ["chargers", "cables", "smart-watches", "power-bank", "airpods-earbuds", "headphones", "holders", "phone-cases", "other"], categorySortOrders: {"chargers": 5, "cables": 2, "smart-watches": 13, "power-bank": 1, "airpods-earbuds": 7, "headphones": 4, "holders": 4, "phone-cases": 8, "other": 2}, name: { ar: "Joyroom", en: "Joyroom" }, monogram: "J",  isActive: true, sortOrder: 34 },
  { id: "smart-gate", slug: "smart-gate", categorySlugs: ["chargers", "cables", "smart-watches", "airpods-earbuds", "headphones", "other"], categorySortOrders: {"chargers": 7, "cables": 6, "smart-watches": 6, "airpods-earbuds": 20, "headphones": 13, "other": 5}, name: { ar: "Smart Gate", en: "Smart Gate" }, monogram: "SG",  isActive: true, sortOrder: 35 },
  { id: "samsung", slug: "samsung", categorySlugs: ["chargers", "cables", "smart-watches"], categorySortOrders: {"chargers": 8, "cables": 19, "smart-watches": 28}, name: { ar: "Samsung", en: "Samsung" }, monogram: "S",  isActive: true, sortOrder: 36 },
  { id: "mophie", slug: "mophie", categorySlugs: ["chargers", "cables", "power-bank"], categorySortOrders: {"chargers": 9, "cables": 13, "power-bank": 6}, name: { ar: "Mophie", en: "Mophie" }, monogram: "M",  isActive: true, sortOrder: 37 },
  { id: "rockrose", slug: "rockrose", categorySlugs: ["chargers", "cables", "power-bank", "airpods-earbuds", "headphones"], categorySortOrders: {"chargers": 10, "cables": 4, "power-bank": 10, "airpods-earbuds": 29, "headphones": 12}, name: { ar: "RockRose", en: "RockRose" }, monogram: "R",  isActive: true, sortOrder: 38 },
  { id: "deli", slug: "deli", categorySlugs: ["chargers", "power-bank", "other"], categorySortOrders: {"chargers": 11, "power-bank": 14, "other": 1}, name: { ar: "Deli", en: "Deli" }, monogram: "D",  isActive: true, sortOrder: 39 },
  { id: "earldom", slug: "earldom", categorySlugs: ["chargers", "power-bank", "headphones", "lighting-photography", "holders"], categorySortOrders: {"chargers": 12, "power-bank": 21, "headphones": 18, "lighting-photography": 5, "holders": 9}, name: { ar: "Earldom", en: "Earldom" }, monogram: "E",  isActive: true, sortOrder: 40 },
  { id: "belkin", slug: "belkin", categorySlugs: ["chargers", "cables", "power-bank", "airpods-earbuds"], categorySortOrders: {"chargers": 13, "cables": 12, "power-bank": 13, "airpods-earbuds": 16}, name: { ar: "Belkin", en: "Belkin" }, monogram: "B",  isActive: true, sortOrder: 41 },
  { id: "outbox", slug: "outbox", categorySlugs: ["chargers", "cables", "smart-watches", "airpods-earbuds", "headphones"], categorySortOrders: {"chargers": 16, "cables": 9, "smart-watches": 11, "airpods-earbuds": 13, "headphones": 9}, name: { ar: "Outbox", en: "Outbox" }, monogram: "O",  isActive: true, sortOrder: 42 },
  { id: "ectra", slug: "ectra", categorySlugs: ["chargers", "airpods-earbuds", "headphones"], categorySortOrders: {"chargers": 17, "airpods-earbuds": 18, "headphones": 19}, name: { ar: "Ectra", en: "Ectra" }, monogram: "E",  isActive: true, sortOrder: 43 },
  { id: "jumoo", slug: "jumoo", categorySlugs: ["chargers", "cables", "power-bank"], categorySortOrders: {"chargers": 18, "cables": 16, "power-bank": 12}, name: { ar: "Jumoo", en: "Jumoo" }, monogram: "J",  isActive: true, sortOrder: 44 },
  { id: "xiaomi", slug: "xiaomi", categorySlugs: ["chargers", "smart-watches", "power-bank", "airpods-earbuds"], categorySortOrders: {"chargers": 20, "smart-watches": 30, "power-bank": 20, "airpods-earbuds": 15}, name: { ar: "شاومي", en: "Xiaomi" }, monogram: "X", accentColor: "#FF6900", isActive: true, sortOrder: 45 },
  { id: "ben", slug: "ben", categorySlugs: ["chargers", "cables", "smart-watches", "airpods-earbuds"], categorySortOrders: {"chargers": 21, "cables": 14, "smart-watches": 14, "airpods-earbuds": 22}, name: { ar: "BEN", en: "BEN" }, monogram: "B",  isActive: true, sortOrder: 46 },
  { id: "reno", slug: "reno", categorySlugs: ["chargers", "power-bank", "holders"], categorySortOrders: {"chargers": 24, "power-bank": 24, "holders": 5}, name: { ar: "Reno", en: "Reno" }, monogram: "R",  isActive: true, sortOrder: 47 },
  { id: "hezire", slug: "hezire", categorySlugs: ["cables", "smart-watches", "power-bank", "airpods-earbuds", "headphones"], categorySortOrders: {"cables": 15, "smart-watches": 15, "power-bank": 15, "airpods-earbuds": 25, "headphones": 11}, name: { ar: "Hezire", en: "Hezire" }, monogram: "H",  isActive: true, sortOrder: 48 },
  { id: "awei", slug: "awei", categorySlugs: ["cables"], categorySortOrders: {"cables": 17}, name: { ar: "Awei", en: "Awei" }, monogram: "A",  isActive: true, sortOrder: 49 },
  { id: "terabyte", slug: "terabyte", categorySlugs: ["cables"], categorySortOrders: {"cables": 20}, name: { ar: "teraByte", en: "teraByte" }, monogram: "T",  isActive: true, sortOrder: 50 },
  { id: "hainoteko", slug: "hainoteko", categorySlugs: ["smart-watches", "headphones", "lighting-photography"], categorySortOrders: {"smart-watches": 2, "headphones": 21, "lighting-photography": 7}, name: { ar: "HainoTeko", en: "HainoTeko" }, monogram: "H",  isActive: true, sortOrder: 51 },
  { id: "kieslect", slug: "kieslect", categorySlugs: ["smart-watches", "other"], categorySortOrders: {"smart-watches": 3, "other": 16}, name: { ar: "Kieslect", en: "Kieslect" }, monogram: "K",  isActive: true, sortOrder: 52 },
  { id: "kospet", slug: "kospet", categorySlugs: ["smart-watches"], categorySortOrders: {"smart-watches": 4}, name: { ar: "KOSPET", en: "KOSPET" }, monogram: "K",  isActive: true, sortOrder: 53 },
  { id: "kalobee", slug: "kalobee", categorySlugs: ["smart-watches"], categorySortOrders: {"smart-watches": 5}, name: { ar: "Kalobee", en: "Kalobee" }, monogram: "K",  isActive: true, sortOrder: 54 },
  { id: "huawei", slug: "huawei", categorySlugs: ["smart-watches", "airpods-earbuds"], categorySortOrders: {"smart-watches": 9, "airpods-earbuds": 6}, name: { ar: "هواوي", en: "Huawei" }, monogram: "H", accentColor: "#CF0A2C", isActive: true, sortOrder: 55 },
  { id: "hifuture", slug: "hifuture", categorySlugs: ["smart-watches", "airpods-earbuds"], categorySortOrders: {"smart-watches": 18, "airpods-earbuds": 12}, name: { ar: "HiFuture", en: "HiFuture" }, monogram: "H",  isActive: true, sortOrder: 56 },
  { id: "scykei", slug: "scykei", categorySlugs: ["smart-watches"], categorySortOrders: {"smart-watches": 19}, name: { ar: "Scykei", en: "Scykei" }, monogram: "S",  isActive: true, sortOrder: 57 },
  { id: "sports-watch", slug: "sports-watch", categorySlugs: ["smart-watches"], categorySortOrders: {"smart-watches": 20}, name: { ar: "Sports Watch", en: "Sports Watch" }, monogram: "SW",  isActive: true, sortOrder: 58 },
  { id: "aukey", slug: "aukey", categorySlugs: ["smart-watches"], categorySortOrders: {"smart-watches": 21}, name: { ar: "AUKEY", en: "AUKEY" }, monogram: "A",  isActive: true, sortOrder: 59 },
  { id: "amaya", slug: "amaya", categorySlugs: ["smart-watches", "airpods-earbuds"], categorySortOrders: {"smart-watches": 22, "airpods-earbuds": 11}, name: { ar: "Amaya", en: "Amaya" }, monogram: "A",  isActive: true, sortOrder: 60 },
  { id: "cmf", slug: "cmf", categorySlugs: ["smart-watches", "airpods-earbuds"], categorySortOrders: {"smart-watches": 23, "airpods-earbuds": 9}, name: { ar: "CMF", en: "CMF" }, monogram: "C",  isActive: true, sortOrder: 61 },
  { id: "hk", slug: "hk", categorySlugs: ["smart-watches"], categorySortOrders: {"smart-watches": 24}, name: { ar: "HK", en: "HK" }, monogram: "H",  isActive: true, sortOrder: 62 },
  { id: "hie-q", slug: "hie-q", categorySlugs: ["smart-watches"], categorySortOrders: {"smart-watches": 25}, name: { ar: "Hie-Q", en: "Hie-Q" }, monogram: "HQ",  isActive: true, sortOrder: 63 },
  { id: "honor", slug: "honor", categorySlugs: ["smart-watches", "airpods-earbuds"], categorySortOrders: {"smart-watches": 26, "airpods-earbuds": 26}, name: { ar: "Honor", en: "Honor" }, monogram: "H",  isActive: true, sortOrder: 64 },
  { id: "jsyes", slug: "jsyes", categorySlugs: ["smart-watches"], categorySortOrders: {"smart-watches": 27}, name: { ar: "JSYES", en: "JSYES" }, monogram: "J",  isActive: true, sortOrder: 65 },
  { id: "smartbarry", slug: "smartbarry", categorySlugs: ["smart-watches"], categorySortOrders: {"smart-watches": 29}, name: { ar: "Smartbarry", en: "Smartbarry" }, monogram: "S",  isActive: true, sortOrder: 66 },
  { id: "iqibla", slug: "iqibla", categorySlugs: ["smart-watches", "other"], categorySortOrders: {"smart-watches": 31, "other": 19}, name: { ar: "iQIBLA", en: "iQIBLA" }, monogram: "I",  isActive: true, sortOrder: 67 },
  { id: "dadu", slug: "dadu", categorySlugs: ["power-bank"], categorySortOrders: {"power-bank": 7}, name: { ar: "DADU", en: "DADU" }, monogram: "D",  isActive: true, sortOrder: 68 },
  { id: "lisen", slug: "lisen", categorySlugs: ["power-bank"], categorySortOrders: {"power-bank": 22}, name: { ar: "LISEN", en: "LISEN" }, monogram: "L",  isActive: true, sortOrder: 69 },
  { id: "nohon", slug: "nohon", categorySlugs: ["power-bank"], categorySortOrders: {"power-bank": 23}, name: { ar: "Nohon", en: "Nohon" }, monogram: "N",  isActive: true, sortOrder: 70 },
  { id: "monster", slug: "monster", categorySlugs: ["airpods-earbuds"], categorySortOrders: {"airpods-earbuds": 19}, name: { ar: "Monster", en: "Monster" }, monogram: "M",  isActive: true, sortOrder: 71 },
  { id: "acer", slug: "acer", categorySlugs: ["airpods-earbuds"], categorySortOrders: {"airpods-earbuds": 21}, name: { ar: "Acer", en: "Acer" }, monogram: "A",  isActive: true, sortOrder: 72 },
  { id: "i-conx", slug: "i-conx", categorySlugs: ["airpods-earbuds"], categorySortOrders: {"airpods-earbuds": 27}, name: { ar: "I-CONX", en: "I-CONX" }, monogram: "IC",  isActive: true, sortOrder: 73 },
  { id: "km", slug: "km", categorySlugs: ["airpods-earbuds"], categorySortOrders: {"airpods-earbuds": 28}, name: { ar: "KM", en: "KM" }, monogram: "K",  isActive: true, sortOrder: 74 },
  { id: "celebrat", slug: "celebrat", categorySlugs: ["headphones"], categorySortOrders: {"headphones": 3}, name: { ar: "Celebrat", en: "Celebrat" }, monogram: "C",  isActive: true, sortOrder: 75 },
  { id: "sodo", slug: "sodo", categorySlugs: ["headphones"], categorySortOrders: {"headphones": 16}, name: { ar: "SODO", en: "SODO" }, monogram: "S",  isActive: true, sortOrder: 76 },
  { id: "inkax", slug: "inkax", categorySlugs: ["headphones"], categorySortOrders: {"headphones": 22}, name: { ar: "Inkax", en: "Inkax" }, monogram: "I",  isActive: true, sortOrder: 77 },
  { id: "ovleng", slug: "ovleng", categorySlugs: ["headphones"], categorySortOrders: {"headphones": 23}, name: { ar: "Ovleng", en: "Ovleng" }, monogram: "O",  isActive: true, sortOrder: 78 },
  { id: "plokama", slug: "plokama", categorySlugs: ["lighting-photography", "holders"], categorySortOrders: {"lighting-photography": 1, "holders": 3}, name: { ar: "بلوكاما", en: "Plokama" }, monogram: "P", accentColor: "#7C3AED", isActive: true, sortOrder: 79 },
  { id: "neepho", slug: "neepho", categorySlugs: ["lighting-photography"], categorySortOrders: {"lighting-photography": 3}, name: { ar: "Neepho", en: "Neepho" }, monogram: "N",  isActive: true, sortOrder: 80 },
  { id: "goji", slug: "goji", categorySlugs: ["holders"], categorySortOrders: {"holders": 10}, name: { ar: "GOJi", en: "GOJi" }, monogram: "G",  isActive: true, sortOrder: 81 },
  { id: "gerlax", slug: "gerlax", categorySlugs: ["holders", "other"], categorySortOrders: {"holders": 11, "other": 14}, name: { ar: "Gerlax", en: "Gerlax" }, monogram: "G",  isActive: true, sortOrder: 82 },
  { id: "jsaux", slug: "jsaux", categorySlugs: ["holders"], categorySortOrders: {"holders": 12}, name: { ar: "JSAUX", en: "JSAUX" }, monogram: "J",  isActive: true, sortOrder: 83 },
  { id: "lox", slug: "lox", categorySlugs: ["holders"], categorySortOrders: {"holders": 13}, name: { ar: "LOX", en: "LOX" }, monogram: "L",  isActive: true, sortOrder: 84 },
  { id: "beky", slug: "beky", categorySlugs: ["phone-cases"], categorySortOrders: {"phone-cases": 3}, name: { ar: "Beky", en: "Beky" }, monogram: "B",  isActive: true, sortOrder: 85 },
  { id: "robobear", slug: "robobear", categorySlugs: ["phone-cases"], categorySortOrders: {"phone-cases": 4}, name: { ar: "ROBOBEAR", en: "ROBOBEAR" }, monogram: "R",  isActive: true, sortOrder: 86 },
  { id: "airity", slug: "airity", categorySlugs: ["phone-cases"], categorySortOrders: {"phone-cases": 5}, name: { ar: "Airity", en: "Airity" }, monogram: "A",  isActive: true, sortOrder: 87 },
  { id: "bibercas", slug: "bibercas", categorySlugs: ["phone-cases"], categorySortOrders: {"phone-cases": 6}, name: { ar: "BIBERCAS", en: "BIBERCAS" }, monogram: "B",  isActive: true, sortOrder: 88 },
  { id: "dingend", slug: "dingend", categorySlugs: ["phone-cases"], categorySortOrders: {"phone-cases": 7}, name: { ar: "DINGEND", en: "DINGEND" }, monogram: "D",  isActive: true, sortOrder: 89 },
  { id: "pitaka", slug: "pitaka", categorySlugs: ["phone-cases"], categorySortOrders: {"phone-cases": 9}, name: { ar: "Pitaka", en: "Pitaka" }, monogram: "P",  isActive: true, sortOrder: 90 },
  { id: "rockymile", slug: "rockymile", categorySlugs: ["phone-cases", "other"], categorySortOrders: {"phone-cases": 10, "other": 18}, name: { ar: "RockYmile", en: "RockYmile" }, monogram: "R",  isActive: true, sortOrder: 91 },
  { id: "sheerforce", slug: "sheerforce", categorySlugs: ["phone-cases"], categorySortOrders: {"phone-cases": 11}, name: { ar: "Sheerforce", en: "Sheerforce" }, monogram: "S",  isActive: true, sortOrder: 92 },
  { id: "shefange", slug: "shefange", categorySlugs: ["phone-cases"], categorySortOrders: {"phone-cases": 12}, name: { ar: "Shefange", en: "Shefange" }, monogram: "S",  isActive: true, sortOrder: 93 },
  { id: "techwoven", slug: "techwoven", categorySlugs: ["phone-cases"], categorySortOrders: {"phone-cases": 13}, name: { ar: "TechWoven", en: "TechWoven" }, monogram: "T",  isActive: true, sortOrder: 94 },
  { id: "vipz", slug: "vipz", categorySlugs: ["phone-cases"], categorySortOrders: {"phone-cases": 14}, name: { ar: "VIPZ", en: "VIPZ" }, monogram: "V",  isActive: true, sortOrder: 95 },
  { id: "sony", slug: "sony", categorySlugs: ["gaming"], categorySortOrders: {"gaming": 2}, name: { ar: "Sony", en: "Sony" }, monogram: "S",  isActive: true, sortOrder: 96 },
  { id: "jisulife", slug: "jisulife", categorySlugs: ["other"], categorySortOrders: {"other": 3}, name: { ar: "JisuLife", en: "JisuLife" }, monogram: "J",  isActive: true, sortOrder: 97 },
  { id: "digit", slug: "digit", categorySlugs: ["other"], categorySortOrders: {"other": 12}, name: { ar: "DIGIT", en: "DIGIT" }, monogram: "D",  isActive: true, sortOrder: 98 },
  { id: "delonghi", slug: "delonghi", categorySlugs: ["other"], categorySortOrders: {"other": 13}, name: { ar: "DeLonghi", en: "DeLonghi" }, monogram: "D",  isActive: true, sortOrder: 99 },
];


/** Return all active brands for a given category slug, in that category's order. */
export function getBrandsByCategory(categorySlug: string): CategoryBrand[] {
  return BRANDS.filter(
    (brand) => brand.isActive !== false && brand.categorySlugs.includes(categorySlug)
  ).sort(
    (a, b) =>
      (a.categorySortOrders?.[categorySlug] ?? a.sortOrder ?? 99) -
      (b.categorySortOrders?.[categorySlug] ?? b.sortOrder ?? 99)
  );
}

/** Resolve a single active brand within a category by its slug. */
export function getBrandBySlug(categorySlug: string, brandSlug: string): CategoryBrand | null {
  return (
    BRANDS.find(
      (brand) =>
        brand.isActive !== false &&
        brand.slug === brandSlug &&
        brand.categorySlugs.includes(categorySlug)
    ) ?? null
  );
}

/** Return all active brands across the catalog (used for static params & dashboard). */
export function getAllBrands(): CategoryBrand[] {
  return BRANDS.filter((brand) => brand.isActive !== false).sort(
    (a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)
  );
}
