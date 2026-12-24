import { describe, expect, it } from "vitest";
import {
  MAX_CART_QTY,
  computeItemCount,
  computeShipping,
  computeSubtotal,
  computeTotal,
  sanitizeCartItem,
  sanitizeCartItems,
} from "../cart";
import { PRODUCTS } from "@/lib/commerce/data/products";
import type { CartItem } from "@/types/commerce";

const product = PRODUCTS.find((p) => p.inStock && p.variants.length > 0)!;
const variant = product.variants.find((v) => v.inStock)!;
const line: CartItem = {
  productId: product.id,
  variantId: variant.id,
  quantity: 2,
  unitPrice: variant.price ?? product.price,
  name: product.name,
  image: product.image,
  variantLabel: variant.label,
};

describe("cart math", () => {
  it("computes subtotal from unit price × quantity", () => {
    expect(computeSubtotal([line, { ...line, variantId: "other", quantity: 3 }])).toBe(
      line.unitPrice * 5
    );
    expect(computeSubtotal([])).toBe(0);
  });

  it("counts total units, not lines", () => {
    expect(computeItemCount([line, { ...line, variantId: "other", quantity: 3 }])).toBe(5);
  });

  it("prices shipping by governorate/area, never free, null without address", () => {
    expect(computeShipping(100)).toBeNull();
    expect(computeShipping(100000)).toBeNull();
    expect(computeShipping(5000, "القاهرة", "مدينة نصر")).toBe(70);
    expect(computeShipping(5000, "القاهرة", "التجمع الخامس")).toBe(75);
    expect(computeShipping(5000, "أسوان", "إدفو")).toBe(115);
    expect(computeShipping(5000, "مطروح", "مرسى مطروح")).toBe(150);
  });

  it("adds shipping to the total", () => {
    expect(computeTotal(2000, 70)).toBe(2070);
    expect(computeTotal(4000, 115)).toBe(4115);
  });
});

describe("cart line sanitization", () => {
  it("revalidates prices and names against the catalog", () => {
    const item = sanitizeCartItem({
      productId: product.id,
      variantId: variant.id,
      quantity: 2,
    });

    expect(item).not.toBeNull();
    expect(item?.unitPrice).toBe(variant.price ?? product.price);
    expect(item?.name).toEqual(product.name);
    expect(item?.image).toBe(product.image);
  });

  it("clamps quantity to the 1–99 range", () => {
    expect(
      sanitizeCartItem({ productId: product.id, variantId: variant.id, quantity: 0 })
        ?.quantity
    ).toBe(1);
    expect(
      sanitizeCartItem({ productId: product.id, variantId: variant.id, quantity: 500 })
        ?.quantity
    ).toBe(MAX_CART_QTY);
    expect(
      sanitizeCartItem({
        productId: product.id,
        variantId: variant.id,
        quantity: Number.NaN,
      })
    ).toBeNull();
  });

  it("rejects unknown products and stale variants", () => {
    expect(sanitizeCartItem({ productId: "does-not-exist", quantity: 1 })).toBeNull();
    expect(
      sanitizeCartItem({ productId: product.id, variantId: "stale-variant", quantity: 1 })
    ).toBeNull();
  });

  it("rejects an out-of-stock variant", () => {
    const outOfStock = product.variants.find((v) => !v.inStock);
    if (outOfStock) {
      expect(
        sanitizeCartItem({
          productId: product.id,
          variantId: outOfStock.id,
          quantity: 1,
        })
      ).toBeNull();
    }
  });

  it("merges duplicate lines and drops invalid entries", () => {
    const merged = sanitizeCartItems([
      { productId: product.id, variantId: variant.id, quantity: 1 },
      { productId: product.id, variantId: variant.id, quantity: 500 },
      { productId: "invalid", quantity: 1 },
      null,
      "nope",
    ]);

    expect(merged).toHaveLength(1);
    expect(merged[0].quantity).toBe(MAX_CART_QTY);
  });

  it("returns an empty cart for non-array input", () => {
    expect(sanitizeCartItems(null)).toEqual([]);
    expect(sanitizeCartItems({})).toEqual([]);
  });
});
