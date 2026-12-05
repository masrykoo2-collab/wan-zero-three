/**
 * Storefront configuration.
 *
 * The WhatsApp handoff is the only order delivery channel in Phase 1, so the
 * official business number must be supplied through an environment variable.
 * We never ship a placeholder phone number — calls to action degrade to an
 * honest "not configured yet" state until the real number is provided.
 */

/** Digits only, international format without a leading "+" (e.g. 201012345678). */
export const WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ""
).replace(/\D/g, "");

export const IS_WHATSAPP_CONFIGURED = WHATSAPP_NUMBER.length >= 10;

/** Store-wide shipping rule (EGP). Kept in one place for cart + checkout. */
export const FREE_SHIPPING_THRESHOLD = 3000;
export const SHIPPING_COST = 75;

export type StoreLocale = "ar" | "en";
