import { describe, expect, it } from "vitest";
import { shortenMetaDescription } from "../meta-description";

describe("shortenMetaDescription", () => {
  it("keeps short descriptions unchanged", () => {
    expect(shortenMetaDescription("وصف قصير للمنتج")).toBe("وصف قصير للمنتج");
  });

  it("shortens long Arabic descriptions at a word boundary", () => {
    const long = "وصف عربي طويل ".repeat(30).trim();
    const shortened = shortenMetaDescription(long);
    expect(shortened.length).toBeLessThanOrEqual(160);
    expect(shortened.endsWith("…")).toBe(true);
    expect(long.startsWith(shortened.slice(0, -1))).toBe(true);
  });
});
