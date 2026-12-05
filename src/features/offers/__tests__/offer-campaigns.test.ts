import { describe, expect, it } from "vitest";
import { OFFER_CAMPAIGNS } from "../data";

describe("White Friday offer destinations", () => {
  it("defines the four requested offers without duplicate routes", () => {
    const campaigns = Object.values(OFFER_CAMPAIGNS);
    expect(campaigns).toHaveLength(4);
    expect(new Set(campaigns.map((campaign) => campaign.slug)).size).toBe(4);
    expect(campaigns.map((campaign) => campaign.discountPercent)).toEqual([30, 50, 50, 80]);
    expect(campaigns.every((campaign) => campaign.image.startsWith("/images/"))).toBe(true);
  });
});
