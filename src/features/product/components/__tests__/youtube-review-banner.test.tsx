import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PRODUCTS } from "@/lib/commerce/data/products";
import { getYouTubeVideoId, YouTubeReviewBanner } from "../youtube-review-banner";

const temporaryVideoProduct = PRODUCTS.find((product) => product.slug === "apex-anc-pro");

describe("YouTube product review preview", () => {
  it("safely extracts the ID from the temporary product URL", () => {
    expect(temporaryVideoProduct?.youtubeVideoUrl).toBeTruthy();
    expect(getYouTubeVideoId(temporaryVideoProduct?.youtubeVideoUrl)).toBe("sMRQRVTfCYw");
    expect(getYouTubeVideoId("https://youtube.com.evil.test/watch?v=sMRQRVTfCYw")).toBeNull();
    expect(getYouTubeVideoId("http://www.youtube.com/watch?v=sMRQRVTfCYw")).toBeNull();
    expect(getYouTubeVideoId("not a URL")).toBeNull();
  });

  it("hides the banner when a product has no video URL", () => {
    const { container } = render(
      <YouTubeReviewBanner fallbackImage="/images/earbuds-pro.jpg" productName="Test product" locale="en" />
    );
    expect(container.querySelector("button")).toBeNull();
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("shows a responsive thumbnail cover and preview-only modal without an iframe", () => {
    const { container } = render(
      <YouTubeReviewBanner
        videoUrl={temporaryVideoProduct?.youtubeVideoUrl}
        fallbackImage={temporaryVideoProduct?.image ?? "/images/earbuds-pro.jpg"}
        productName="إيربودز تجريبية 01"
        locale="ar"
      />
    );

    const cover = screen.getByRole("button", { name: /شاهد فتح العلبة والمراجعة الكاملة/i });
    expect(cover.className).toContain("aspect-video");
    expect(container.querySelector("img")?.getAttribute("src")).toContain("i.ytimg.com");
    expect(container.querySelector("iframe")).toBeNull();

    fireEvent.click(cover);
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText("الفيديو قريبًا")).toBeTruthy();
    expect(screen.getByText("نعمل على تجهيز مراجعة هذا المنتج.")).toBeTruthy();
    expect(container.querySelector("iframe")).toBeNull();
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(container.querySelector("iframe")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  it("closes the preview when the backdrop is clicked", () => {
    render(
      <YouTubeReviewBanner
        videoUrl={temporaryVideoProduct?.youtubeVideoUrl}
        fallbackImage="/images/earbuds-pro.jpg"
        productName="Test product"
        locale="en"
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Watch the unboxing and full review/i }));
    fireEvent.click(screen.getByRole("button", { name: "Close video preview" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });
});
