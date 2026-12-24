import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CheckoutItemThumb } from "../checkout-client";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
vi.mock("@/lib/supabase/browser", () => ({
  createSupabaseBrowserClient: () => null,
}));
vi.mock("../actions", () => ({ placeOrderAction: vi.fn() }));

describe("CheckoutItemThumb", () => {
  it("shows the designed placeholder when the image is missing", () => {
    render(<CheckoutItemThumb src="" alt="شاحن" />);
    expect(screen.getByTestId("checkout-item-placeholder")).toBeTruthy();
    expect(screen.queryByRole("img", { name: "شاحن" })?.tagName).not.toBe("IMG");
  });

  it("replaces a failed image load with the placeholder, no broken icon", () => {
    render(<CheckoutItemThumb src="/missing-product.png" alt="شاحن" />);
    fireEvent.error(screen.getByAltText("شاحن"));
    expect(screen.getByTestId("checkout-item-placeholder")).toBeTruthy();
  });
});
