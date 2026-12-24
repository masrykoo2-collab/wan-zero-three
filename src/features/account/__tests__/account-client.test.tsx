import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AccountClient } from "../account-client";
import type {
  AccountAddressView,
  AccountOrderView,
  AccountUserView,
} from "../types";

vi.mock("@/lib/i18n/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/lib/supabase/browser", () => ({
  createSupabaseBrowserClient: () => null,
}));

const user: AccountUserView = {
  email: "customer@example.com",
  fullName: "عميل تجريبي",
  phone: "01012345678",
  governorate: "القاهرة",
  area: "مدينة نصر",
  avatarUrl: null,
};

const defaultAddress: AccountAddressView = {
  id: "addr-1",
  label: null,
  fullName: "عميل تجريبي",
  phone: "01012345678",
  city: "مدينة نصر",
  addressLine1: "شارع تجريبي",
  isDefault: true,
};

const order: AccountOrderView = {
  id: "order-1",
  referenceId: "OZT-TEST-1",
  status: "shipped",
  totalEgp: "315",
  createdAt: "2026-12-24T00:00:00.000Z",
};

describe("Account page", () => {
  it("hides the address form behind «إضافة عنوان تاني» when a default address exists", () => {
    render(
      <AccountClient
        locale="ar"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[order]}
      />,
    );

    // Saved address visible, form fields not open yet.
    expect(screen.getByText("الافتراضي")).toBeTruthy();
    expect(screen.queryByPlaceholderText("الاسم بالكامل")).toBeNull();
    expect(screen.queryByPlaceholderText("المدينة / المنطقة")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "إضافة عنوان تاني" }));
    expect(screen.getByPlaceholderText("الاسم بالكامل")).toBeTruthy();
    expect(screen.getByPlaceholderText("المدينة / المنطقة")).toBeTruthy();
  });

  it("shows the address form directly when there is no saved address", () => {
    render(
      <AccountClient locale="ar" authConfigured user={user} addresses={[]} />,
    );
    expect(screen.getByPlaceholderText("الاسم بالكامل")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "إضافة عنوان تاني" }),
    ).toBeNull();
  });

  it("has no track-order, language or WhatsApp block at the bottom", () => {
    render(
      <AccountClient
        locale="ar"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[order]}
      />,
    );
    expect(screen.queryByText("تتبع طلب")).toBeNull();
    expect(screen.queryByText("تغيير اللغة")).toBeNull();
    expect(screen.queryByText("تواصل عبر واتساب")).toBeNull();
    expect(screen.queryByText("متوفر الآن")).toBeNull();
  });

  it("opens live tracking when an order in «طلباتي» is tapped", () => {
    render(
      <AccountClient
        locale="ar"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[order]}
      />,
    );
    expect(screen.queryByText(/تتبع الطلب/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /OZT-TEST-1/ }));
    expect(screen.getByText(/تتبع الطلب: تم الشحن/)).toBeTruthy();
  });

  it("hides «طلباتي» from guests (signed-in customers only)", () => {
    render(<AccountClient locale="ar" authConfigured={false} user={null} />);
    expect(screen.queryByText("طلباتي")).toBeNull();
    expect(screen.queryByText("عناويني")).toBeNull();
  });

  it("offers a return only after the order is delivered", () => {
    const delivered = { ...order, status: "delivered" };
    const { unmount } = render(
      <AccountClient
        locale="ar"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[order]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /OZT-TEST-1/ }));
    expect(screen.queryByRole("button", { name: "طلب مرتجع" })).toBeNull();

    unmount();
    render(
      <AccountClient
        locale="ar"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[delivered]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /OZT-TEST-1/ }));
    fireEvent.click(screen.getByRole("button", { name: "طلب مرتجع" }));
    expect(
      screen.getByText(/متأكد إنك عايز تعمل مرتجع للطلب ده/),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "أيوه، اعمل مرتجع" }),
    ).toBeTruthy();
  });

  it("offers photo, edit details, sign out and confirmed account deletion", () => {
    render(
      <AccountClient
        locale="ar"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[]}
      />,
    );
    expect(
      screen.getByRole("button", { name: "إضافة صورة شخصية" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: /تعديل بياناتي/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: "تسجيل الخروج" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /حذف حسابي/ }));
    expect(screen.getByText(/متأكد إنك عايز تحذف حسابك نهائيًا/)).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "أيوه، احذف حسابي" }),
    ).toBeTruthy();
  });
});
