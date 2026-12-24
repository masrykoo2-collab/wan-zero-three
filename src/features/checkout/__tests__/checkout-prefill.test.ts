import { describe, expect, it } from "vitest";
import { buildCheckoutPrefill, hasPrefill } from "../checkout-prefill";

describe("buildCheckoutPrefill", () => {
  it("prefills from the default address over the profile", () => {
    const prefill = buildCheckoutPrefill({
      profile: {
        fullName: "اسم البروفايل",
        phone: "+201012345678",
        governorate: "الجيزة",
        area: "الدقي",
      },
      address: {
        fullName: "اسم العنوان",
        phone: "01098765432",
        altPhone: "+201112345678",
        governorateCode: "القاهرة",
        city: "مدينة نصر",
        addressLine1: "شارع مصطفى النحاس، عمارة 10، شقة 3",
      },
    });
    expect(prefill).toEqual({
      fullName: "اسم العنوان",
      phone: "01098765432",
      altPhone: "01112345678",
      governorate: "القاهرة",
      city: "مدينة نصر",
      address: "شارع مصطفى النحاس، عمارة 10، شقة 3",
    });
    expect(hasPrefill(prefill)).toBe(true);
  });

  it("falls back to profile governorate/area and local phone format", () => {
    const prefill = buildCheckoutPrefill({
      profile: {
        fullName: "أحمد محمد",
        phone: "00201012345678",
        governorate: "الإسكندرية",
        area: "سموحة",
      },
      address: null,
    });
    expect(prefill.phone).toBe("01012345678");
    expect(prefill.governorate).toBe("الإسكندرية");
    expect(prefill.city).toBe("سموحة");
    expect(prefill.address).toBe("");
  });

  it("keeps a free-text saved city inside the detailed address", () => {
    const prefill = buildCheckoutPrefill({
      profile: { governorate: "القاهرة", area: "حلوان" },
      address: {
        fullName: "أحمد محمد",
        phone: "01012345678",
        governorateCode: null,
        city: "حي السفارات",
        addressLine1: "عمارة 5، شقة 2",
      },
    });
    // حي السفارات is not a selectable area: profile area fills the
    // select and the saved text is preserved in the detailed address.
    expect(prefill.city).toBe("حلوان");
    expect(prefill.address).toBe("حي السفارات — عمارة 5، شقة 2");
  });

  it("rejects unknown governorates and areas instead of guessing", () => {
    const prefill = buildCheckoutPrefill({
      profile: { governorate: "Cairo", area: "Nasr City" },
      address: null,
    });
    expect(prefill.governorate).toBe("");
    expect(prefill.city).toBe("");
    expect(hasPrefill(prefill)).toBe(false);
  });
});
