import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ProductForm, type DashProductFull } from "../product-form";
import { HomeListsSection } from "../home-lists-section";

const categories = [{ value: "speakers", label: "سبيكرات" }];
const brands = [{ value: "kisonli", label: "Kisonli" }];

describe("Dashboard product description blocks", () => {
  it("saves the 3 block slots (filled + empty) with the product", () => {
    const onSave = vi.fn<(p: DashProductFull) => void>();
    render(
      <ProductForm
        initial={null}
        categories={categories}
        brands={brands}
        allProducts={[]}
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByPlaceholderText("مثال: سبيكر بلوتوث…"), {
      target: { value: "منتج تجريبي" },
    });
    fireEvent.change(screen.getByLabelText(/السعر/), {
      target: { value: "240" },
    });
    const arTexts = screen.getAllByPlaceholderText("اكتب وصف البلوك…");
    expect(arTexts).toHaveLength(3);
    fireEvent.change(arTexts[0], { target: { value: "نص البلوك الأول" } });
    const imageUrls = screen.getAllByPlaceholderText("https://…");
    fireEvent.change(imageUrls[0], {
      target: { value: "https://example.com/banner.png" },
    });

    fireEvent.click(screen.getByRole("button", { name: "إضافة المنتج" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave.mock.calls[0][0].descriptionBlocks).toEqual([
      { bodyAr: "نص البلوك الأول", bodyEn: "", imageUrl: "https://example.com/banner.png" },
      { bodyAr: "", bodyEn: "", imageUrl: "" },
      { bodyAr: "", bodyEn: "", imageUrl: "" },
    ]);
  });
});

describe("Dashboard home lists", () => {
  it("adds products in order, reorders, and removes", () => {
    render(
      <HomeListsSection
        gateState="unconfigured"
        products={[
          { slug: "a", name: "منتج أ" },
          { slug: "b", name: "منتج ب" },
        ]}
      />,
    );
    const search = screen.getByPlaceholderText(/ابحث عن منتج تضيفه لقائمة وصل حديثًا/);
    fireEvent.change(search, { target: { value: "منتج أ" } });
    fireEvent.click(screen.getByRole("button", { name: "+ منتج أ" }));
    fireEvent.change(search, { target: { value: "منتج ب" } });
    fireEvent.click(screen.getByRole("button", { name: "+ منتج ب" }));

    const items = () =>
      screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(items()[0]).toContain("منتج أ");
    expect(items()[1]).toContain("منتج ب");

    // Move ب up: order flips.
    fireEvent.click(screen.getAllByRole("button", { name: "تحريك لأعلى" })[1]);
    expect(items()[0]).toContain("منتج ب");
    expect(items()[1]).toContain("منتج أ");

    fireEvent.click(
      screen.getByRole("button", { name: "حذف منتج ب من القائمة" }),
    );
    expect(items()).toHaveLength(1);
    expect(items()[0]).toContain("منتج أ");
  });
});
