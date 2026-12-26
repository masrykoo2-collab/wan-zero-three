import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ProductForm, type DashProductFull } from "../product-form";
import { HomeListsSection } from "../home-lists-section";

const categories = [{ value: "speakers", label: "سبيكرات" }];
const brands = [{ value: "kisonli", label: "Kisonli" }];

describe("Dashboard basic description / features / specifications / uses", () => {
  it("labels clearly and saves basic description + features (sort 1) + specs (sort 2) + uses (sort 3) with images", () => {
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
    fireEvent.change(screen.getByLabelText(/السعر/), { target: { value: "240" } });
    fireEvent.change(screen.getByLabelText(/الوصف الأساسي للمنتج/), {
      target: { value: "الوصف الأساسي" },
    });
    // Clear labels + upload inputs for both sections.
    expect(screen.getByLabelText(/وصف المميزات بالعربي/)).toBeTruthy();
    expect(screen.getByLabelText(/وصف المواصفات بالعربي/)).toBeTruthy();
    expect(screen.getByLabelText("رفع صورة المميزات")).toBeTruthy();
    expect(screen.getByLabelText("رفع صورة المواصفات")).toBeTruthy();
    expect(screen.getByLabelText(/وصف الاستخدامات بالعربي/)).toBeTruthy();
    expect(screen.getByLabelText("رفع صورة الاستخدامات")).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/وصف المميزات بالعربي/), {
      target: { value: "مميزات المنتج" },
    });
    fireEvent.change(screen.getByLabelText(/وصف المواصفات بالعربي/), {
      target: { value: "مواصفات المنتج" },
    });
    fireEvent.change(screen.getByLabelText(/رابط صورة المميزات/), {
      target: { value: "https://example.com/features.png" },
    });
    fireEvent.change(screen.getByLabelText(/رابط صورة المواصفات/), {
      target: { value: "https://example.com/specs.png" },
    });
    fireEvent.change(screen.getByLabelText(/وصف الاستخدامات بالعربي/), {
      target: { value: "استخدامات المنتج" },
    });
    fireEvent.change(screen.getByLabelText(/رابط صورة الاستخدامات/), {
      target: { value: "https://example.com/uses.png" },
    });

    fireEvent.click(screen.getByRole("button", { name: "إضافة المنتج" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave.mock.calls[0][0].description).toBe("الوصف الأساسي");
    // Index 0/1/2 -> sort_order 1/2/3 (المميزات/المواصفات/الاستخدامات).
    expect(onSave.mock.calls[0][0].descriptionBlocks).toEqual([
      { bodyAr: "مميزات المنتج", bodyEn: "", imageUrl: "https://example.com/features.png" },
      { bodyAr: "مواصفات المنتج", bodyEn: "", imageUrl: "https://example.com/specs.png" },
      { bodyAr: "استخدامات المنتج", bodyEn: "", imageUrl: "https://example.com/uses.png" },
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
