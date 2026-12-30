import { describe, expect, it } from "vitest";
import { PRODUCTS } from "@/lib/commerce/data/products";
import { OFFER_CAMPAIGNS } from "../data";
import { OFFER_PRODUCT_LIMIT, selectOfferProducts } from "../products";

describe("offer destinations", () => {
  it("defines four populated destinations without duplicate routes", () => {
    const campaigns = Object.values(OFFER_CAMPAIGNS);
    expect(campaigns).toHaveLength(4);
    expect(new Set(campaigns.map((campaign) => campaign.slug)).size).toBe(4);
    expect(campaigns.map((campaign) => campaign.slug)).toContain("used-iphones");
    expect(campaigns.every((campaign) => campaign.image.startsWith("/images/"))).toBe(true);
  });

  it("does not claim a discount for selected catalog products", () => {
    for (const slug of ["smart-watches", "earbuds", "creator-gear"] as const) {
      const campaign = OFFER_CAMPAIGNS[slug];
      expect(`${campaign.title.ar} ${campaign.description.ar}`).not.toMatch(/خصم|%/);
      expect(`${campaign.title.en} ${campaign.description.en}`).not.toMatch(/discount|% off/i);
    }
  });

  it.each([
    ["smart-watches", "smart-watches"],
    ["earbuds", "airpods-earbuds"],
  ] as const)("fills %s with suitable priced catalog products", (slug, categorySlug) => {
    const products = selectOfferProducts(slug, PRODUCTS);
    expect(products).toHaveLength(OFFER_PRODUCT_LIMIT);
    expect(products.every((product) => product.categorySlug === categorySlug)).toBe(true);
    expect(products.every((product) => product.price > 0 && product.image)).toBe(true);
    expect(products.some((product) => /استراب|جراب|كفر/.test(product.name.ar))).toBe(false);
  });

  it("fills creator gear with filming products, not car or laptop holders", () => {
    const products = selectOfferProducts("creator-gear", PRODUCTS);
    expect(products).toHaveLength(OFFER_PRODUCT_LIMIT);
    expect(
      products.every((product) =>
        ["lighting-photography", "holders"].includes(product.categorySlug),
      ),
    ).toBe(true);
    expect(products.some((product) => /سيارة|لابتوب|مصباح مكتبي/.test(product.name.ar))).toBe(false);
  });
});
