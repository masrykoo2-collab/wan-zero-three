/**
 * Customer wallet — pure display/validation logic shared by the account
 * section, checkout and dashboard. Amounts here are only ever a preview:
 * the database RPCs (migration 0015) recompute every balance/discount.
 */

export type WalletTxType =
  | "code_redeem"
  | "order_debit"
  | "order_refund"
  | "admin_adjust";

export interface WalletTransactionView {
  id: string;
  amountEgp: number;
  type: WalletTxType | string;
  balanceAfter: number;
  code: string | null;
  orderId: string | null;
  reason: string | null;
  createdAt: string;
}

/** Wallet codes are exactly 6 lowercase alphanumeric chars (one103). */
export function normalizeWalletCode(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidWalletCode(value: string): boolean {
  return /^[a-z0-9]{6}$/.test(normalizeWalletCode(value));
}

/**
 * Expected wallet discount for an order preview: never more than the
 * balance, never more than subtotal + shipping (mirrors the RPC).
 */
export function walletDiscountPreview(
  balanceEgp: number,
  subtotalEgp: number,
  shippingEgp: number,
): number {
  const balance = Number.isFinite(balanceEgp) ? Math.max(0, balanceEgp) : 0;
  const due = Math.max(0, subtotalEgp) + Math.max(0, shippingEgp);
  return Math.min(balance, due);
}

/** Map an RPC/PostgREST error message to a stable wallet error code. */
export function walletErrorCode(message: string | null | undefined): string {
  const text = message ?? "";
  for (const code of [
    "wallet_auth_required",
    "wallet_code_already_redeemed",
    "wallet_code_invalid",
    "wallet_insufficient_balance",
    "shipping_unavailable",
    "variant_not_found",
    "validation",
  ]) {
    if (text.includes(code)) return code;
  }
  return "wallet_unavailable";
}

export function walletErrorMessage(code: string, isAr: boolean): string {
  switch (code) {
    case "wallet_code_already_redeemed":
      return isAr
        ? "الكود ده اتستخدم قبل كده في حسابك."
        : "This code was already used on your account.";
    case "wallet_code_invalid":
      return isAr
        ? "الكود غير صحيح أو غير مفعّل."
        : "This code is not valid or not active.";
    case "wallet_auth_required":
      return isAr
        ? "سجّل دخولك الأول عشان تستخدم المحفظة."
        : "Sign in first to use your wallet.";
    case "wallet_insufficient_balance":
      return isAr
        ? "رصيد المحفظة مش كفاية أو صفر."
        : "Your wallet balance is empty or not enough.";
    case "shipping_unavailable":
      return isAr
        ? "هيتم تأكيد مصاريف الشحن لمحافظتك قبل إتمام الطلب. كلمنا واتساب لإتمام طلبك."
        : "Shipping for your governorate will be confirmed before completing the order. Message us on WhatsApp to finish your order.";
    case "variant_not_found":
      return isAr
        ? "أحد المنتجات مش متاح دلوقتي. راجع سلتك وحاول مرة أخرى."
        : "One of the items is unavailable. Review your cart and try again.";
    case "validation":
      return isAr
        ? "راجع بياناتك وحاول مرة أخرى."
        : "Check your details and try again.";
    default:
      return isAr
        ? "المحفظة غير متاحة حاليًا، حاول مرة أخرى لاحقًا."
        : "The wallet is not available yet, please try again later.";
  }
}

export function walletTxLabel(type: string, isAr: boolean): string {
  switch (type) {
    case "code_redeem":
      return isAr ? "إضافة رصيد بكود" : "Code credit";
    case "order_debit":
      return isAr ? "خصم من طلب" : "Order payment";
    case "order_refund":
      return isAr ? "رجوع رصيد من طلب ملغي/مرتجع" : "Order refund";
    case "admin_adjust":
      return isAr ? "تعديل من إدارة المتجر" : "Store adjustment";
    default:
      return type;
  }
}
