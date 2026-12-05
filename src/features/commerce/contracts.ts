import type { CartItem } from "@/types/commerce";

export interface CouponQuote {
  code: string;
  discountEgp: number;
  eligibleSubtotalEgp: number;
  isDemo: true;
}

export type CouponResult =
  | { ok: true; quote: CouponQuote }
  | { ok: false; code: "INVALID_COUPON" | "EMPTY_CART" | "NO_ELIGIBLE_ITEMS" };

export interface CommerceAdapterContract {
  validateCoupon(code: string, items: CartItem[]): Promise<CouponResult>;
}
