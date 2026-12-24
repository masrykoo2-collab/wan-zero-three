/**
 * Shipping rule — the ONE place to edit shipping prices.
 *
 * RN Express rates as listed by the company, no margin added
 * (Ahmed, 2026-12-24). There is NO free shipping, whatever the
 * order total, and no weight calculation of any kind.
 *
 *   وسط القاهرة والجيزة 70 · أطراف القاهرة 75 · أطراف الجيزة 80
 *   الإسكندرية والقليوبية 95
 *   الدقهلية/الغربية/الشرقية/البحيرة/كفر الشيخ/المنوفية 95
 *   السويس/الإسماعيلية/بورسعيد/دمياط 100
 *   الفيوم/بني سويف/المنيا 110
 *   أسيوط/سوهاج/قنا/الأقصر/أسوان 115
 *   البحر الأحمر/جنوب سيناء/العين السخنة/الغردقة 160
 *   شمال سيناء/مطروح/الوادي الجديد 150 (no delivery window stated)
 *
 * Delivery: 48h for the first six groups, 72h for الفيوم/بني سويف/
 * المنيا and أسيوط/سوهاج/قنا/الأقصر/أسوان, 4 days for the last group.
 *
 * شمال سيناء، مطروح and الوادي الجديد are 150 EGP with NO stated
 * delivery window — deliveryHours stays null for them; never invent
 * one. Only an unknown governorate returns status "unavailable",
 * and checkout blocks completion instead of guessing a price.
 *
 * Cairo/Giza centre vs outskirts is decided by the chosen area using
 * the four lists below (edit them here only). Assumption pending
 * Ahmed's review: التجمع الأول/الخامس، القطامية، الشروق، مدينة بدر،
 * العاصمة الإدارية، المرج، السلام، حلوان، 15 مايو والتبين are Cairo
 * outskirts; حدائق الأهرام، الشيخ زايد، 6 أكتوبر، حدائق أكتوبر and
 * the Giza centres (كرداسة…أطفيح) are Giza outskirts. Any other area
 * name inside القاهرة/الجيزة is priced as outskirts, never centre.
 *
 * العين السخنة (inside السويس) and الغردقة (inside البحر الأحمر)
 * are area overrides at 160 — the area rate wins over the governorate.
 *
 * Checkout, cart, the record-only path and the DB order path all
 * quote from here; the dashboard does not edit shipping.
 *
 * Mirror that cannot import this file: public.shipping_rate_egp()
 * in supabase/migrations/0015_customer_wallets.sql (used by the
 * wallet RPC and the direct-insert policy) and the DEV correction
 * docs/dev-only-0015-shipping-correction-2026-12-24.sql. When rates
 * change, update all three in the same change (a new migration once
 * 0015 is applied to main).
 */

export interface ShippingRate {
  costEgp: number;
  /** Delivery window in hours (48, 72 or 96 = 4 days); null when
   *  the company stated none (شمال سيناء/مطروح/الوادي الجديد). */
  deliveryHours: number | null;
}

/** Cairo areas priced as «وسط القاهرة» (70 EGP). */
export const CAIRO_CENTER_AREAS: string[] = [
  "مدينة نصر", "مصر الجديدة", "المعادي", "شبرا", "السيدة زينب",
  "الجمالية", "الدرب الأحمر", "الخليفة", "المقطم", "البساتين",
  "دار السلام", "عين شمس", "المطرية", "الزيتون", "حدائق القبة",
  "الوايلي", "باب الشعرية", "الأزبكية", "عابدين", "قصر النيل",
  "الزمالك", "بولاق", "روض الفرج", "الساحل", "الشرابية",
  "الزاوية الحمراء", "النزهة", "منشأة ناصر", "وسط البلد",
];

/** Cairo areas priced as «أطراف القاهرة» (75 EGP). */
export const CAIRO_OUTSKIRTS_AREAS: string[] = [
  "حلوان", "المرج", "السلام أول", "السلام ثان", "التجمع الأول",
  "التجمع الخامس", "القطامية", "مدينة بدر", "الشروق",
  "العاصمة الإدارية", "15 مايو", "التبين",
];

/** Giza areas priced as «وسط الجيزة» (70 EGP). */
export const GIZA_CENTER_AREAS: string[] = [
  "الجيزة", "الدقي", "المهندسين", "العجوزة", "إمبابة", "الوراق",
  "بولاق الدكرور", "العمرانية", "الطالبية", "الهرم", "فيصل",
  "بشتيل", "أرض اللواء", "المنيب",
];

/** Giza areas priced as «أطراف الجيزة» (80 EGP). */
export const GIZA_OUTSKIRTS_AREAS: string[] = [
  "حدائق الأهرام", "الشيخ زايد", "6 أكتوبر", "حدائق أكتوبر",
  "كرداسة", "أبو النمرس", "الحوامدية", "البدرشين", "العياط",
  "الصف", "أطفيح", "منشأة القناطر", "أوسيم", "سقارة",
];

/** Priced 150 EGP, but the company stated no delivery window. */
export const SHIPPING_NO_DELIVERY_WINDOW_GOVERNORATES: string[] = [
  "شمال سيناء",
  "الوادي الجديد",
  "مطروح",
];

const H48 = 48;
const H72 = 72;
const DAYS4 = 96;

/** Per-governorate rate, keyed by the Arabic names in egypt-locations. */
export const SHIPPING_RATES_BY_GOVERNORATE: Record<string, ShippingRate> = {
  "الإسكندرية": { costEgp: 95, deliveryHours: H48 },
  "القليوبية": { costEgp: 95, deliveryHours: H48 },
  "الدقهلية": { costEgp: 95, deliveryHours: H48 },
  "الغربية": { costEgp: 95, deliveryHours: H48 },
  "الشرقية": { costEgp: 95, deliveryHours: H48 },
  "البحيرة": { costEgp: 95, deliveryHours: H48 },
  "كفر الشيخ": { costEgp: 95, deliveryHours: H48 },
  "المنوفية": { costEgp: 95, deliveryHours: H48 },
  "السويس": { costEgp: 100, deliveryHours: H48 },
  "الإسماعيلية": { costEgp: 100, deliveryHours: H48 },
  "بورسعيد": { costEgp: 100, deliveryHours: H48 },
  "دمياط": { costEgp: 100, deliveryHours: H48 },
  "الفيوم": { costEgp: 110, deliveryHours: H72 },
  "بني سويف": { costEgp: 110, deliveryHours: H72 },
  "المنيا": { costEgp: 110, deliveryHours: H72 },
  "أسيوط": { costEgp: 115, deliveryHours: H72 },
  "سوهاج": { costEgp: 115, deliveryHours: H72 },
  "قنا": { costEgp: 115, deliveryHours: H72 },
  "الأقصر": { costEgp: 115, deliveryHours: H72 },
  "أسوان": { costEgp: 115, deliveryHours: H72 },
  "البحر الأحمر": { costEgp: 160, deliveryHours: DAYS4 },
  "جنوب سيناء": { costEgp: 160, deliveryHours: DAYS4 },
  "شمال سيناء": { costEgp: 150, deliveryHours: null },
  "الوادي الجديد": { costEgp: 150, deliveryHours: null },
  "مطروح": { costEgp: 150, deliveryHours: null },
};

/** Per-area rate; wins over the governorate rate. */
export const SHIPPING_RATES_BY_AREA: Record<
  string,
  Record<string, ShippingRate>
> = {
  "السويس": { "العين السخنة": { costEgp: 160, deliveryHours: DAYS4 } },
  "البحر الأحمر": { "الغردقة": { costEgp: 160, deliveryHours: DAYS4 } },
};

export type ShippingQuoteStatus = "priced" | "needs_location" | "unavailable";

export interface ShippingQuote {
  status: ShippingQuoteStatus;
  /** What the customer pays for shipping (EGP); null unless priced. */
  costEgp: number | null;
  /** Delivery window in hours; null when none was stated. */
  deliveryHours: number | null;
  /** True once both governorate and area are chosen. */
  hasLocation: boolean;
}

export function quoteShipping(input: {
  governorate?: string | null;
  area?: string | null;
}): ShippingQuote {
  const governorate = input.governorate?.trim() ?? "";
  const area = input.area?.trim() ?? "";
  const hasLocation = Boolean(governorate && area);
  if (!hasLocation) {
    return {
      status: "needs_location",
      costEgp: null,
      deliveryHours: null,
      hasLocation,
    };
  }

  let rate: ShippingRate | undefined;
  if (governorate === "القاهرة") {
    rate = {
      costEgp: CAIRO_CENTER_AREAS.includes(area) ? 70 : 75,
      deliveryHours: H48,
    };
  } else if (governorate === "الجيزة") {
    rate = {
      costEgp: GIZA_CENTER_AREAS.includes(area) ? 70 : 80,
      deliveryHours: H48,
    };
  } else {
    rate =
      SHIPPING_RATES_BY_AREA[governorate]?.[area] ??
      SHIPPING_RATES_BY_GOVERNORATE[governorate];
  }

  if (!rate) {
    // Unknown governorate: no rate exists, so the order must not
    // complete on a guessed price.
    return {
      status: "unavailable",
      costEgp: null,
      deliveryHours: null,
      hasLocation,
    };
  }
  return {
    status: "priced",
    costEgp: rate.costEgp,
    deliveryHours: rate.deliveryHours,
    hasLocation,
  };
}

/** «خلال 48 ساعة» / «خلال 72 ساعة» / «خلال 4 أيام» for a priced quote. */
export function shippingDeliveryLabel(
  deliveryHours: number | null,
  isAr: boolean,
): string {
  if (deliveryHours === null) return "";
  if (deliveryHours >= DAYS4) return isAr ? "خلال 4 أيام" : "within 4 days";
  return isAr
    ? `خلال ${deliveryHours} ساعة`
    : `within ${deliveryHours} hours`;
}
