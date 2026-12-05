/**
 * EGP price formatting for One Zero Three.
 *
 * The Egyptian market default is Arabic, but prices in this storefront use
 * Western (Latin) digits in both locales so that mixed Arabic/Latin product
 * names and technical specs never reorder digits. `ar-EG-u-nu-latn` keeps
 * Arabic formatting while forcing Latin numerals.
 */

export type PriceLocale = "ar" | "en";

export const CURRENCY_LABEL: Record<PriceLocale, string> = {
  ar: "ج.م",
  en: "EGP",
};

function intlLocaleFor(locale: string): string {
  return locale === "en" ? "en-EG" : "ar-EG-u-nu-latn";
}

/** Format a numeric amount only (no currency label). */
export function formatPrice(value: number, locale: string = "ar"): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(intlLocaleFor(locale), {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(safe);
}

/** Format an amount with its currency label (e.g. "3,890 ج.م" / "3,890 EGP"). */
export function formatMoney(value: number, locale: string = "ar"): string {
  const label = CURRENCY_LABEL[locale === "en" ? "en" : "ar"];
  return `${formatPrice(value, locale)} ${label}`;
}

export function currencyLabel(locale: string = "ar"): string {
  return CURRENCY_LABEL[locale === "en" ? "en" : "ar"];
}
