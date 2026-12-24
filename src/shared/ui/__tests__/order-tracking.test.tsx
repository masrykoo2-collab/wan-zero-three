import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { OrderTracking, orderTrackingStep } from "../order-tracking";

const base = {
  orderNumber: "OZT-TEST-1",
  placedOn: "اتطلب 24/12/2026",
  total: "315 جنيه",
  items: [{ name: "منتج تجريبي", quantity: 1 }],
};

describe("OrderTracking", () => {
  it("maps real statuses to Ahmed's five steps, pending before confirmation", () => {
    expect(orderTrackingStep("pending")).toBe(-1);
    expect(orderTrackingStep("confirmed")).toBe(0);
    expect(orderTrackingStep("preparing")).toBe(1);
    expect(orderTrackingStep("shipped")).toBe(2);
    expect(orderTrackingStep("out_for_delivery")).toBe(3);
    expect(orderTrackingStep("delivered")).toBe(4);
    expect(orderTrackingStep("cancelled")).toBeNull();
  });

  it("shows the five Arabic steps and keeps courier contact disabled before out-for-delivery", () => {
    render(<OrderTracking {...base} status="shipped" courierPhone="01012345678" />);
    for (const label of ["تم التأكيد", "التحضير", "في شركة الشحن", "في الطريق إليك", "تم التوصيل ليك"]) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }
    expect(screen.queryByText("01012345678")).toBeNull();
    expect(screen.getByRole("button", { name: /اتصال بالمندوب/ })).toHaveProperty("disabled", true);
  });

  it("activates call and WhatsApp only out for delivery with a real number", () => {
    render(<OrderTracking {...base} status="out_for_delivery" courierPhone="01012345678" />);
    expect(screen.getByText("01012345678")).toBeTruthy();
    expect(screen.getByRole("link", { name: /اتصال بالمندوب/ }).getAttribute("href")).toBe("tel:01012345678");
    expect(screen.getByRole("link", { name: /واتساب المندوب/ }).getAttribute("href")).toBe("https://wa.me/201012345678");
  });

  it("shows a clean unavailable state when no courier number exists", () => {
    render(<OrderTracking {...base} status="out_for_delivery" />);
    expect(screen.getByText("رقم المندوب غير متاح حاليًا")).toBeTruthy();
  });
});
