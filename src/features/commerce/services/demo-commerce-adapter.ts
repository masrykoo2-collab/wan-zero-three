import type { CartItem } from "@/types/commerce";
import type { CommerceAdapterContract, CouponResult } from "../contracts";

export const DEMO_COUPON = { code: "ONE003", percent: 10 } as const;

export const demoCommerceAdapter: CommerceAdapterContract = {
  async validateCoupon(code: string, items: CartItem[]): Promise<CouponResult> {
    if (!items.length) return { ok: false, code: "EMPTY_CART" };
    if (code.trim().toUpperCase() !== DEMO_COUPON.code) return { ok: false, code: "INVALID_COUPON" };
    const eligibleSubtotalEgp = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    if (eligibleSubtotalEgp <= 0) return { ok: false, code: "NO_ELIGIBLE_ITEMS" };
    return { ok: true, quote: { code: DEMO_COUPON.code, eligibleSubtotalEgp, discountEgp: Math.round(eligibleSubtotalEgp * DEMO_COUPON.percent) / 100, isDemo: true } };
  },
};
