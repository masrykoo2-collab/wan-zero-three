import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ProductForm, type DashProductFull } from "../product-form";

const categories = [{ value: "speakers", label: "سبيكرات" }];
const brands = [{ value: "kisonli", label: "Kisonli" }];

describe("Dashboard product variants", () => {
  it("adds a size/color variant and saves it with the product", () => {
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

    fireEvent.click(screen.getByRole("button", { name: "+ إضافة متغير" }));
    fireEvent.change(screen.getByPlaceholderText("مثال: أسود / مقاس L"), {
      target: { value: "أسود" },
    });
    fireEvent.change(screen.getByPlaceholderText("Black / Size L"), {
      target: { value: "Black" },
    });
    fireEvent.change(screen.getByLabelText(/المخزون/), {
      target: { value: "7" },
    });
    fireEvent.change(screen.getByPlaceholderText("#111111"), {
      target: { value: "#111111" },
    });

    fireEvent.click(screen.getByRole("button", { name: "إضافة المنتج" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave.mock.calls[0][0].variants).toEqual([
      {
        labelAr: "أسود",
        labelEn: "Black",
        priceOverride: null,
        stock: 7,
        colorHex: "#111111",
        isActive: true,
      },
    ]);
  });

  it("blocks saving a variant without an Arabic label", () => {
    render(
      <ProductForm
        initial={null}
        categories={categories}
        brands={brands}
        allProducts={[]}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByPlaceholderText("مثال: سبيكر بلوتوث…"), {
      target: { value: "منتج تجريبي" },
    });
    fireEvent.change(screen.getByLabelText(/السعر/), {
      target: { value: "240" },
    });
    fireEvent.click(screen.getByRole("button", { name: "+ إضافة متغير" }));
    expect(
      (screen.getByRole("button", { name: "إضافة المنتج" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });
});
