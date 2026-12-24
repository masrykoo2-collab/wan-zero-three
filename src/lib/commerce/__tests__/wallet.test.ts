import { describe, expect, it } from "vitest";
import {
  isValidWalletCode,
  normalizeWalletCode,
  walletDiscountPreview,
  walletErrorCode,
  walletErrorMessage,
  walletTxLabel,
} from "../wallet";

describe("wallet code", () => {
  it("normalizes case and whitespace", () => {
    expect(normalizeWalletCode(" ONE103 ")).toBe("one103");
  });
  it("accepts exactly 6 alphanumeric chars", () => {
    expect(isValidWalletCode("one103")).toBe(true);
    expect(isValidWalletCode(" One103 ")).toBe(true);
    expect(isValidWalletCode("one10")).toBe(false);
    expect(isValidWalletCode("one1033")).toBe(false);
    expect(isValidWalletCode("one-03")).toBe(false);
    expect(isValidWalletCode("")).toBe(false);
  });
});

describe("walletDiscountPreview", () => {
  it("caps at the balance", () => {
    expect(walletDiscountPreview(50, 500, 115)).toBe(50);
  });
  it("caps at subtotal + shipping", () => {
    expect(walletDiscountPreview(500, 100, 115)).toBe(215);
  });
  it("large order still includes shipping in the cap (no free shipping)", () => {
    expect(walletDiscountPreview(5000, 3000, 115)).toBe(3115);
  });
  it("zero/negative/garbage balance gives zero", () => {
    expect(walletDiscountPreview(0, 500, 115)).toBe(0);
    expect(walletDiscountPreview(-10, 500, 115)).toBe(0);
    expect(walletDiscountPreview(Number.NaN, 500, 115)).toBe(0);
  });
});

describe("wallet errors", () => {
  it("extracts RPC codes from PostgREST messages", () => {
    expect(walletErrorCode("wallet_code_already_redeemed")).toBe(
      "wallet_code_already_redeemed",
    );
    expect(walletErrorCode("validation: phone must be an Egyptian mobile")).toBe(
      "validation",
    );
    expect(walletErrorCode("relation \"customer_wallets\" does not exist")).toBe(
      "wallet_unavailable",
    );
    expect(walletErrorCode(null)).toBe("wallet_unavailable");
  });
  it("has Arabic and English messages", () => {
    expect(walletErrorMessage("wallet_code_invalid", true)).toContain("الكود");
    expect(walletErrorMessage("wallet_code_invalid", false)).toContain("code");
    expect(walletErrorMessage("wallet_unavailable", true)).toContain("غير متاحة");
  });
  it("labels transaction types", () => {
    expect(walletTxLabel("code_redeem", true)).toContain("كود");
    expect(walletTxLabel("order_refund", false)).toContain("refund");
    expect(walletTxLabel("other", true)).toBe("other");
  });
});
