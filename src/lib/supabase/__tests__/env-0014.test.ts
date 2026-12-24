import { describe, expect, it } from "vitest";
import { IS_ORDER_TRACKING_0014_ENABLED } from "../env";

// Migration 0014 is paused until the shipping-company API arrives:
// the gate must stay off unless explicitly enabled after applying it.
describe("0014 order-tracking gate", () => {
  it("is off by default", () => {
    expect(process.env.NEXT_PUBLIC_ORDER_TRACKING_0014).not.toBe("enabled");
    expect(IS_ORDER_TRACKING_0014_ENABLED).toBe(false);
  });
});
