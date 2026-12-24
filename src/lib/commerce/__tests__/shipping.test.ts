import { describe, expect, it } from "vitest";
import {
  CAIRO_CENTER_AREAS,
  CAIRO_OUTSKIRTS_AREAS,
  GIZA_CENTER_AREAS,
  GIZA_OUTSKIRTS_AREAS,
  SHIPPING_NO_DELIVERY_WINDOW_GOVERNORATES,
  quoteShipping,
  shippingDeliveryLabel,
} from "../shipping";
import { EGYPT_GOVERNORATES } from "@/features/account/egypt-locations";

const quote = (governorate: string, area: string) =>
  quoteShipping({ governorate, area });

describe("quoteShipping — RN Express rates", () => {
  it("prices Cairo/Giza centre 70 and outskirts 75/80, all 48h", () => {
    expect(quote("القاهرة", "مدينة نصر")).toMatchObject({
      status: "priced", costEgp: 70, deliveryHours: 48,
    });
    expect(quote("الجيزة", "الدقي").costEgp).toBe(70);
    expect(quote("القاهرة", "التجمع الخامس").costEgp).toBe(75);
    expect(quote("القاهرة", "حلوان").costEgp).toBe(75);
    expect(quote("الجيزة", "6 أكتوبر").costEgp).toBe(80);
    expect(quote("الجيزة", "الصف").costEgp).toBe(80);
    // Unknown area names inside Cairo/Giza price as outskirts, not centre.
    expect(quote("القاهرة", "منطقة غير معروفة").costEgp).toBe(75);
    expect(quote("الجيزة", "منطقة غير معروفة").costEgp).toBe(80);
  });

  it("classifies every Cairo/Giza area from egypt-locations exactly once", () => {
    for (const [gov, centre, outskirts] of [
      ["القاهرة", CAIRO_CENTER_AREAS, CAIRO_OUTSKIRTS_AREAS],
      ["الجيزة", GIZA_CENTER_AREAS, GIZA_OUTSKIRTS_AREAS],
    ] as const) {
      const areas = EGYPT_GOVERNORATES.find((g) => g.name === gov)!.areas;
      expect([...centre, ...outskirts].sort()).toEqual([...areas].sort());
    }
  });

  it("prices the governorate groups with their delivery windows", () => {
    for (const gov of ["الإسكندرية", "القليوبية", "الدقهلية", "الغربية",
      "الشرقية", "البحيرة", "كفر الشيخ", "المنوفية"]) {
      expect(quote(gov, "أي منطقة"), gov).toMatchObject({
        costEgp: 95, deliveryHours: 48,
      });
    }
    for (const gov of ["السويس", "الإسماعيلية", "بورسعيد", "دمياط"]) {
      expect(quote(gov, "أي منطقة"), gov).toMatchObject({
        costEgp: 100, deliveryHours: 48,
      });
    }
    for (const gov of ["الفيوم", "بني سويف", "المنيا"]) {
      expect(quote(gov, "أي منطقة"), gov).toMatchObject({
        costEgp: 110, deliveryHours: 72,
      });
    }
    for (const gov of ["أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان"]) {
      expect(quote(gov, "أي منطقة"), gov).toMatchObject({
        costEgp: 115, deliveryHours: 72,
      });
    }
    for (const gov of ["البحر الأحمر", "جنوب سيناء"]) {
      expect(quote(gov, "أي منطقة"), gov).toMatchObject({
        costEgp: 160, deliveryHours: 96,
      });
    }
  });

  it("area overrides win: العين السخنة and الغردقة are 160 / 4 days", () => {
    expect(quote("السويس", "العين السخنة")).toMatchObject({
      costEgp: 160, deliveryHours: 96,
    });
    expect(quote("السويس", "الأربعين").costEgp).toBe(100);
    expect(quote("البحر الأحمر", "الغردقة")).toMatchObject({
      costEgp: 160, deliveryHours: 96,
    });
  });

  it("prices شمال سيناء / الوادي الجديد / مطروح 150 with no delivery window", () => {
    expect(SHIPPING_NO_DELIVERY_WINDOW_GOVERNORATES).toEqual([
      "شمال سيناء", "الوادي الجديد", "مطروح",
    ]);
    for (const gov of SHIPPING_NO_DELIVERY_WINDOW_GOVERNORATES) {
      expect(quote(gov, "أي منطقة"), gov).toMatchObject({
        status: "priced", costEgp: 150, deliveryHours: null,
        hasLocation: true,
      });
    }
    expect(quote("محافظة غير معروفة", "منطقة")).toMatchObject({
      status: "unavailable", costEgp: null,
    });
  });

  it("prices all 27 governorates", () => {
    expect(EGYPT_GOVERNORATES).toHaveLength(27);
    for (const g of EGYPT_GOVERNORATES) {
      const q = quote(g.name, g.areas[0]);
      expect(q.status, g.name).toBe("priced");
      expect(q.costEgp, g.name).toBeGreaterThan(0);
    }
  });

  it("needs both governorate and area before pricing", () => {
    expect(quoteShipping({})).toMatchObject({
      status: "needs_location", costEgp: null, hasLocation: false,
    });
    expect(quoteShipping({ governorate: "القاهرة" }).status)
      .toBe("needs_location");
    expect(quoteShipping({ area: "مدينة نصر" }).status)
      .toBe("needs_location");
    expect(quote("القاهرة", "مدينة نصر").hasLocation).toBe(true);
  });

  it("labels delivery windows in both locales", () => {
    expect(shippingDeliveryLabel(48, true)).toBe("خلال 48 ساعة");
    expect(shippingDeliveryLabel(72, true)).toBe("خلال 72 ساعة");
    expect(shippingDeliveryLabel(96, true)).toBe("خلال 4 أيام");
    expect(shippingDeliveryLabel(96, false)).toBe("within 4 days");
    expect(shippingDeliveryLabel(null, true)).toBe("");
  });
});
