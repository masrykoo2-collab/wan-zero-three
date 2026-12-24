import { beforeEach, describe, expect, it } from "vitest";
import {
  isFavorite,
  listFavorites,
  toggleFavorite,
  type FavoriteProduct,
} from "../favorites";

const product: FavoriteProduct = {
  id: "p1",
  slug: "p1",
  name: { ar: "منتج تجريبي", en: "Test product" },
  image: "/images/test.jpg",
  price: 100,
};

describe("favorites store", () => {
  beforeEach(() => window.localStorage.clear());

  it("toggles a product in and out of المفضلة", () => {
    expect(isFavorite("p1")).toBe(false);
    expect(toggleFavorite(product)).toBe(true);
    expect(isFavorite("p1")).toBe(true);
    expect(listFavorites()).toEqual([product]);
    expect(toggleFavorite(product)).toBe(false);
    expect(listFavorites()).toEqual([]);
  });

  it("ignores corrupted storage", () => {
    window.localStorage.setItem("o103-favorites", "{broken");
    expect(listFavorites()).toEqual([]);
  });
});
