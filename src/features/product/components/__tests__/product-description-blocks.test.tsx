import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import type { Product } from "@/types/commerce";
import { ProductDetailClient } from "../product-detail-client";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/store/cart", () => ({
  useCart: () => ({ addItem: vi.fn(), itemCount: 0 }),
}));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children?: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));
vi.mock("@/features/product/components/product-gallery", () => ({
  ProductGallery: () => <div data-testid="gallery" />,
}));
vi.mock("@/features/product/components/youtube-review-banner", () => ({
  YouTubeReviewBanner: () => <div data-testid="explanation-video" />,
}));

const product: Product = {
  id: "p1",
  slug: "p1",
  name: { ar: "منتج", en: "Product" },
  shortDescription: { ar: "وصف قصير تجريبي", en: "Short test description" },
  longDescription: { ar: "وصف طويل تجريبي", en: "Long test description" },
  categorySlug: "chargers",
  image: "/images/hero-setup.jpg",
  compatibility: [],
  variants: [],
  price: 100,
  inStock: true,
  addedAt: "2026-12-25",
};

describe("Product features / specifications blocks", () => {
  it("empty dashboard blocks show real defaults — no TEST", () => {
    const { container } = render(
      <ProductDetailClient product={product} locale="ar" descriptionBlocks={[]} />,
    );
    expect(screen.queryByText("TEST")).toBeNull();
    expect(screen.getByRole("heading", { name: "المميزات" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "المواصفات" })).toBeTruthy();
    expect(container.querySelectorAll(".aspect-square")).toHaveLength(2);
  });

  it("sort 1 = المميزات and sort 2 = المواصفات, text + image, under the video", () => {
    const { container } = render(
      <ProductDetailClient
        product={product}
        locale="ar"
        descriptionBlocks={[
          { sortOrder: 2, body: { ar: "نص المواصفات", en: "Specs" }, imageUrl: "/images/hero-setup.jpg" },
          { sortOrder: 1, body: { ar: "نص المميزات", en: "Features" }, imageUrl: "/images/hero-setup.jpg" },
          { sortOrder: 3, body: { ar: "نص الاستخدامات", en: "Uses" }, imageUrl: "/images/hero-setup.jpg" },
        ]}
      />,
    );
    expect(screen.queryByText("TEST")).toBeNull();
    expect(screen.getByText("نص الاستخدامات")).toBeTruthy();
    const features = screen.getByRole("heading", { name: "المميزات" });
    const specs = screen.getByRole("heading", { name: "المواصفات" });
    expect(screen.getByText("نص المميزات")).toBeTruthy();
    expect(screen.getByText("نص المواصفات")).toBeTruthy();
    expect(container.querySelectorAll(".aspect-square")).toHaveLength(3);
    const video = screen.getByTestId("explanation-video");
    expect(video.compareDocumentPosition(features) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(features.compareDocumentPosition(specs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("dashboard content overrides defaults, empty slot keeps default", () => {
    render(
      <ProductDetailClient
        product={product}
        locale="ar"
        descriptionBlocks={[
          { sortOrder: 1, body: { ar: "  ", en: null }, imageUrl: null },
          { sortOrder: 2, body: { ar: "مواصفات بس", en: null }, imageUrl: null },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { name: "المميزات" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "المواصفات" })).toBeTruthy();
    expect(screen.getByText("مواصفات بس")).toBeTruthy();
  });
});
