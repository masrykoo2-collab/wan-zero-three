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

describe("Product description blocks", () => {
  it("shows two TEST blocks (text + 16:9 image) when dashboard blocks are empty", () => {
    const { container } = render(
      <ProductDetailClient product={product} locale="ar" descriptionBlocks={[]} />,
    );
    expect(screen.getAllByText("وصف المنتج")).toHaveLength(2);
    expect(screen.getAllByText("TEST").length).toBeGreaterThanOrEqual(2);
    expect(container.querySelectorAll(".aspect-video")).toHaveLength(2);
    // Second block sits after (under) the explanation video.
    const video = screen.getByTestId("explanation-video");
    const sections = container.querySelectorAll("section[aria-label^='وصف المنتج']");
    expect(sections).toHaveLength(2);
    expect(
      video.compareDocumentPosition(sections[1]) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("real dashboard blocks replace the TEST blocks", () => {
    render(
      <ProductDetailClient
        product={product}
        locale="ar"
        descriptionBlocks={[
          {
            sortOrder: 1,
            body: { ar: "وصف حقيقي من الداشبورد", en: "Real dashboard text" },
            imageUrl: "/images/hero-setup.jpg",
          },
        ]}
      />,
    );
    expect(screen.getByText("وصف حقيقي من الداشبورد")).toBeTruthy();
    expect(screen.queryByText("TEST")).toBeNull();
    expect(screen.getAllByText("وصف المنتج")).toHaveLength(1);
  });
});
