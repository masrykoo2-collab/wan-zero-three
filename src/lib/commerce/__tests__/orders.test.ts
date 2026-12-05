import { beforeEach, describe, expect, it } from "vitest";
import {
  PENDING_ORDER_KEY,
  buildOrderWhatsAppMessage,
  createOrderReference,
  getPendingOrderSnapshot,
  readPendingOrder,
  savePendingOrder,
  type PendingOrder,
} from "../orders";

function sampleOrder(overrides: Partial<PendingOrder> = {}): PendingOrder {
  return {
    referenceId: "OZT-261130-ABCD",
    createdAt: "2026-11-30T10:00:00.000Z",
    locale: "ar",
    customer: {
      fullName: "أحمد محمد",
      phone: "01012345678",
      governorate: "القاهرة",
      city: "مدينة نصر",
      address: "شارع التحرير، عمارة 15، شقة 4",
      notes: "اتصل قبل الوصول",
    },
    items: [
      {
        productId: "sw-001",
        variantId: "sw-001-black",
        name: { ar: "ساعة تيتانيوم برو", en: "Titanium Pro Watch" },
        variantLabel: { ar: "أسود", en: "Black" },
        quantity: 2,
        unitPrice: 1000,
      },
    ],
    subtotal: 2000,
    shipping: 75,
    total: 2075,
    ...overrides,
  };
}

describe("order references", () => {
  it("creates a readable, non-sequential reference", () => {
    const reference = createOrderReference(new Date(2026, 10, 30));
    expect(reference).toMatch(/^OZT-261130-[A-Z0-9]{4}$/);
  });
});

describe("WhatsApp order message", () => {
  it("includes the reference, localized item, variant, and totals", () => {
    const message = buildOrderWhatsAppMessage(sampleOrder());

    expect(message).toContain("OZT-261130-ABCD");
    expect(message).toContain("ساعة تيتانيوم برو (أسود) × 2");
    expect(message).toContain("2,075 ج.م");
    expect(message).toContain("أحمد محمد");
    expect(message).toContain("الدفع: عند الاستلام");
  });

  it("uses English copy when the order locale is English", () => {
    const message = buildOrderWhatsAppMessage(
      sampleOrder({ locale: "en", total: 2075, subtotal: 2000, shipping: 75 })
    );

    expect(message).toContain("New order");
    expect(message).toContain("Titanium Pro Watch (Black) × 2");
    expect(message).toContain("2,075 EGP");
    expect(message).toContain("Payment: cash on delivery");
  });

  it("marks free shipping explicitly", () => {
    const message = buildOrderWhatsAppMessage(
      sampleOrder({ subtotal: 4000, shipping: 0, total: 4000 })
    );
    expect(message).toContain("مجاني");
  });

  it("labels Demo orders and includes coupon discounts", () => {
    const message = buildOrderWhatsAppMessage(sampleOrder({ demoOnly: true, couponCode: "ONE003", discount: 200, total: 1875 }));
    expect(message).toContain("ليس طلبًا حقيقيًا");
    expect(message).toContain("ONE003");
    expect(message).toContain("200 ج.م");
  });
});

describe("pending order session storage", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("round-trips a valid order", () => {
    const order = sampleOrder();
    savePendingOrder(order);

    expect(window.sessionStorage.getItem(PENDING_ORDER_KEY)).toContain(
      "OZT-261130-ABCD"
    );
    expect(readPendingOrder()?.referenceId).toBe("OZT-261130-ABCD");
  });

  it("returns null for malformed storage", () => {
    window.sessionStorage.setItem(PENDING_ORDER_KEY, "{not json");
    expect(readPendingOrder()).toBeNull();

    window.sessionStorage.setItem(
      PENDING_ORDER_KEY,
      JSON.stringify({ referenceId: 42 })
    );
    expect(readPendingOrder()).toBeNull();
  });

  it("returns a stable snapshot for useSyncExternalStore", () => {
    const order = sampleOrder();
    savePendingOrder(order);

    const first = getPendingOrderSnapshot();
    const second = getPendingOrderSnapshot();

    expect(first?.referenceId).toBe("OZT-261130-ABCD");
    expect(second).toBe(first);
  });
});
