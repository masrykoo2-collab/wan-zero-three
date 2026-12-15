import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getYouTubeVideoId, YouTubeReviewBanner } from "../youtube-review-banner";

const sampleVideoUrl = "https://www.youtube.com/watch?v=sMRQRVTfCYw";

describe("YouTube product review preview", () => {
  it("safely extracts the ID from a YouTube URL", () => {
    expect(getYouTubeVideoId(sampleVideoUrl)).toBe("sMRQRVTfCYw");
    expect(getYouTubeVideoId("https://youtube.com.evil.test/watch?v=sMRQRVTfCYw")).toBeNull();
    expect(getYouTubeVideoId("http://www.youtube.com/watch?v=sMRQRVTfCYw")).toBeNull();
    expect(getYouTubeVideoId("not a URL")).toBeNull();
  });

  it("embeds the channel video in the same box when a product has no video URL", () => {
    const { container } = render(
      <YouTubeReviewBanner fallbackImage="/images/earbuds-pro.jpg" productName="Test product" locale="en" />
    );
    expect(screen.getByText("Watch on the One Zero Three channel")).toBeTruthy();
    expect(container.querySelector("a")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Watch the unboxing/i }));
    const iframe = container.querySelector("iframe");
    expect(iframe?.getAttribute("src")).toContain("youtube-nocookie.com/embed/r0rasI_V_IU");
  });

  it("shows a responsive cover and plays the video embedded in the same box", () => {
    const { container } = render(
      <YouTubeReviewBanner
        videoUrl={sampleVideoUrl}
        fallbackImage="/images/earbuds-pro.jpg"
        productName="ساعة أورايمو Watch 5"
        locale="ar"
      />
    );

    const cover = screen.getByRole("button", { name: /شاهد فتح العلبة والمراجعة الكاملة/i });
    expect(cover.parentElement?.className).toContain("aspect-video");
    expect(container.querySelector("img")?.getAttribute("src")).toContain("i.ytimg.com");
    expect(container.querySelector("iframe")).toBeNull();

    fireEvent.click(cover);
    expect(screen.queryByRole("dialog")).toBeNull();
    const iframe = container.querySelector("iframe");
    expect(iframe).toBeTruthy();
    expect(iframe?.getAttribute("src")).toContain("youtube-nocookie.com/embed/sMRQRVTfCYw");
  });

  it("prefers the product's custom cover image over the YouTube thumbnail", () => {
    const { container } = render(
      <YouTubeReviewBanner
        videoUrl={sampleVideoUrl}
        coverImage="/images/reviews/apex-anc-pro-cover.jpg"
        fallbackImage="/images/earbuds-pro.jpg"
        productName="Test product"
        locale="en"
      />
    );

    const src = container.querySelector("img")?.getAttribute("src") ?? "";
    expect(src).toContain("apex-anc-pro-cover");
    expect(src).not.toContain("i.ytimg.com");
  });

});
