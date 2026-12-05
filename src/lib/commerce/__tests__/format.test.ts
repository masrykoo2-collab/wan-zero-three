import { describe, expect, it } from "vitest";
import { currencyLabel, formatMoney, formatPrice } from "../format";

describe("EGP price formatting", () => {
  it("uses Western digits in Arabic", () => {
    expect(formatPrice(3890, "ar")).toBe("3,890");
    expect(formatMoney(3890, "ar")).toBe("3,890 ج.م");
  });

  it("formats English prices with the EGP label", () => {
    expect(formatPrice(3890, "en")).toBe("3,890");
    expect(formatMoney(3890, "en")).toBe("3,890 EGP");
    expect(currencyLabel("en")).toBe("EGP");
  });

  it("keeps decimals when present", () => {
    expect(formatPrice(75.5, "en")).toBe("75.5");
    expect(formatMoney(75.5, "ar")).toBe("75.5 ج.م");
  });

  it("falls back to zero for non-finite values", () => {
    expect(formatPrice(Number.NaN, "ar")).toBe("0");
    expect(formatPrice(Number.POSITIVE_INFINITY, "en")).toBe("0");
  });
});
