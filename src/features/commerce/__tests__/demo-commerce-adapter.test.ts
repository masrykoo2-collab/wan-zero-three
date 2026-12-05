import { describe, expect, it } from "vitest";
import { demoCommerceAdapter } from "../services/demo-commerce-adapter";
import type { CartItem } from "@/types/commerce";

const item: CartItem = {
  productId: "demo-product",
  quantity: 2,
  unitPrice: 125,
  name: { ar: "منتج تجريبي", en: "Demo product" },
  image: "/images/demo.webp",
};

describe("Demo coupon adapter", () => {
  it("applies ONE003 once at 10% to eligible merchandise", async () => {
    await expect(demoCommerceAdapter.validateCoupon(" one003 ", [item])).resolves.toEqual({
      ok: true,
      quote: { code: "ONE003", eligibleSubtotalEgp: 250, discountEgp: 25, isDemo: true },
    });
  });

  it("rejects an invalid coupon", async () => {
    await expect(demoCommerceAdapter.validateCoupon("WRONG", [item])).resolves.toEqual({
      ok: false,
      code: "INVALID_COUPON",
    });
  });

  it("handles empty and zero value carts", async () => {
    await expect(demoCommerceAdapter.validateCoupon("ONE003", [])).resolves.toEqual({ ok: false, code: "EMPTY_CART" });
    await expect(demoCommerceAdapter.validateCoupon("ONE003", [{ ...item, unitPrice: 0 }])).resolves.toEqual({ ok: false, code: "NO_ELIGIBLE_ITEMS" });
  });

  it("does not include shipping in the coupon quote", async () => {
    const result = await demoCommerceAdapter.validateCoupon("ONE003", [item]);
    expect(result.ok && result.quote.eligibleSubtotalEgp).toBe(250);
    expect(result.ok && result.quote.discountEgp).toBe(25);
  });
});
