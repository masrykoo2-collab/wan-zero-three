import { describe, expect, it } from "vitest";
import { localeFromPathname, localeHref } from "../locale-href";

describe("localeHref", () => {
  it("returns the Arabic (default) path without a prefix", () => {
    expect(localeHref("ar", "/")).toBe("/");
    expect(localeHref("ar", "/cart")).toBe("/cart");
    expect(localeHref("ar", "category/smart-watches")).toBe(
      "/category/smart-watches"
    );
  });

  it("prefixes English paths", () => {
    expect(localeHref("en", "/")).toBe("/en");
    expect(localeHref("en", "/cart")).toBe("/en/cart");
    expect(localeHref("en", "product/titanium-pro-watch")).toBe(
      "/en/product/titanium-pro-watch"
    );
  });

  it("normalizes empty paths to the locale root", () => {
    expect(localeHref("ar", "")).toBe("/");
    expect(localeHref("en", "")).toBe("/en");
  });
});

describe("localeFromPathname", () => {
  it("detects the English locale prefix only", () => {
    expect(localeFromPathname("/en")).toBe("en");
    expect(localeFromPathname("/en/cart")).toBe("en");
    expect(localeFromPathname("/english/cart")).toBe("ar");
    expect(localeFromPathname("/cart")).toBe("ar");
  });
});
