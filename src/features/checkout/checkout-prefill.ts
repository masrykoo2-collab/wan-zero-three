import {
  EGYPT_GOVERNORATES,
  areasForGovernorate,
} from "@/features/account/egypt-locations";

/**
 * Maps the signed-in customer's profile + default address onto the
 * checkout form. Pure so it can be unit-tested without Supabase.
 *
 * Governorate/area are selects, so only values that exist in
 * egypt-locations survive; a free-text city saved before (settings
 * form) is folded into the detailed address instead of being lost.
 */

export interface CheckoutPrefillSource {
  profile?: {
    fullName?: string | null;
    phone?: string | null;
    governorate?: string | null;
    area?: string | null;
  } | null;
  address?: {
    fullName?: string | null;
    phone?: string | null;
    altPhone?: string | null;
    governorateCode?: string | null;
    city?: string | null;
    addressLine1?: string | null;
  } | null;
}

export interface CheckoutPrefill {
  fullName: string;
  phone: string;
  altPhone: string;
  governorate: string;
  city: string;
  address: string;
}

/** +2010… / 002010… → 010… so the checkout phone field accepts it. */
function localPhone(value: string | null | undefined): string {
  let digits = (value ?? "").replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("0020")) digits = `0${digits.slice(4)}`;
  else if (digits.startsWith("20") && digits.length === 12) {
    digits = `0${digits.slice(2)}`;
  }
  return /^01[0125]\d{8}$/.test(digits) ? digits : "";
}

function validGovernorate(value: string | null | undefined): string {
  const name = value?.trim() ?? "";
  return EGYPT_GOVERNORATES.some((g) => g.name === name) ? name : "";
}

export function buildCheckoutPrefill(
  source: CheckoutPrefillSource,
): CheckoutPrefill {
  const profile = source.profile ?? {};
  const address = source.address ?? {};
  const governorate =
    validGovernorate(address.governorateCode) ||
    validGovernorate(profile.governorate);
  const areas = areasForGovernorate(governorate);
  const savedCity = address.city?.trim() ?? "";
  const city = areas.includes(savedCity)
    ? savedCity
    : profile.area && areas.includes(profile.area.trim())
      ? profile.area.trim()
      : "";
  const detail = address.addressLine1?.trim() ?? "";
  // A saved free-text city that is not a selectable area stays visible
  // at the start of the detailed address rather than disappearing.
  const addressText =
    savedCity && savedCity !== city && detail && !detail.includes(savedCity)
      ? `${savedCity} — ${detail}`
      : detail || (savedCity !== city ? savedCity : "");
  return {
    fullName: address.fullName?.trim() || profile.fullName?.trim() || "",
    phone: localPhone(address.phone) || localPhone(profile.phone),
    altPhone: localPhone(address.altPhone),
    governorate,
    city,
    address: addressText,
  };
}

export function hasPrefill(prefill: CheckoutPrefill): boolean {
  return Object.values(prefill).some((value) => value.trim() !== "");
}
