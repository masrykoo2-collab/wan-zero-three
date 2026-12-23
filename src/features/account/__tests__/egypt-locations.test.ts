import { describe, expect, it } from "vitest";
import { EGYPT_GOVERNORATES, areasForGovernorate } from "../egypt-locations";

describe("egypt locations", () => {
  it("has all 27 governorates, each with areas", () => {
    expect(EGYPT_GOVERNORATES).toHaveLength(27);
    const names = EGYPT_GOVERNORATES.map((g) => g.name);
    expect(new Set(names).size).toBe(27);
    for (const g of EGYPT_GOVERNORATES) {
      expect(g.areas.length).toBeGreaterThan(0);
      expect(new Set(g.areas).size).toBe(g.areas.length);
    }
  });

  it("returns areas only for the chosen governorate", () => {
    expect(areasForGovernorate("القاهرة")).toContain("مدينة نصر");
    expect(areasForGovernorate("")).toEqual([]);
  });
});
