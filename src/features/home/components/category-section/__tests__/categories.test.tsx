import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { BROWSE_CATEGORIES } from "@/lib/commerce/data/categories";
import { HOME_CATEGORIES } from "../data/categories";
import { CategorySection } from "../category-section";

vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string) => `${ns}.${key}`,
}));

vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children?: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));

describe("Thirteen category browsing", () => {
  it("uses a single thirteen-item commerce data source with unique navigable routes", () => {
    expect(BROWSE_CATEGORIES).toHaveLength(13);
    expect(HOME_CATEGORIES).toHaveLength(13);
    expect(new Set(BROWSE_CATEGORIES.map((category) => category.id)).size).toBe(13);
    expect(new Set(BROWSE_CATEGORIES.map((category) => category.slug)).size).toBe(13);
    expect(HOME_CATEGORIES.every((category) => category.categorySlug.length > 0)).toBe(true);
  });

  it("renders the thirteen category names as a four-column grid in Arabic and English", () => {
    const { container, rerender } = render(<CategorySection locale="ar" />);
    const grid = container.querySelector(".grid.grid-cols-4");
    expect(grid?.querySelectorAll("a")).toHaveLength(13);
    for (const category of BROWSE_CATEGORIES) {
      expect(screen.getByText(category.navigationName.ar)).toBeTruthy();
    }

    rerender(<CategorySection locale="en" />);
    for (const category of BROWSE_CATEGORIES) {
      expect(screen.getByText(category.navigationName.en)).toBeTruthy();
    }
  });

  it("links every category tile to its own category page", () => {
    render(<CategorySection locale="ar" />);
    for (const category of HOME_CATEGORIES) {
      expect(screen.getByRole("link", { name: `تصفح ${category.label.ar}` })
        .getAttribute("href")).toBe(`/category/${category.categorySlug}`);
    }
  });
});
