import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AccountClient } from "../account-client";
import type {
  AccountAddressView,
  AccountOrderView,
  AccountUserView,
} from "../types";

vi.mock("@/lib/i18n/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  Link: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const mockSupabase = vi.hoisted(() => ({ current: null as unknown }));

vi.mock("@/lib/supabase/browser", () => ({
  createSupabaseBrowserClient: () => mockSupabase.current,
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
        section="settings"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[order]}
      />,
    );

    // Saved address visible; address form not open yet (only the
    // edit-details name field carries that placeholder).
    expect(screen.getByText("الافتراضي")).toBeTruthy();
    expect(screen.getAllByPlaceholderText("الاسم بالكامل")).toHaveLength(1);
    expect(screen.queryByPlaceholderText("المدينة / المنطقة")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "إضافة عنوان تاني" }));
    expect(screen.getAllByPlaceholderText("الاسم بالكامل")).toHaveLength(2);
    expect(screen.getByPlaceholderText("المدينة / المنطقة")).toBeTruthy();
  });

  it("shows the address form directly when there is no saved address", () => {
    render(
      <AccountClient locale="ar" section="settings" authConfigured user={user} addresses={[]} />,
    );
    // Edit-details + address forms both show their name field.
    expect(screen.getAllByPlaceholderText("الاسم بالكامل")).toHaveLength(2);
    expect(screen.getByPlaceholderText("المدينة / المنطقة")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "إضافة عنوان تاني" }),
    ).toBeNull();
  });

  it("account home is photo, name, mobile and the four page links only", () => {
    render(
      <AccountClient
        locale="ar"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[order]}
      />,
    );
    expect(screen.getByText("عميل تجريبي")).toBeTruthy();
    expect(screen.getByText("01012345678")).toBeTruthy();
    for (const [label, href] of [
      ["طلباتي", "/account/orders"],
      ["المفضلة", "/account/favorites"],
      ["المحفظة", "/account/wallet"],
      ["إعدادات الحساب", "/account/settings"],
    ] as const) {
      expect(
        screen.getByRole("link", { name: label }).getAttribute("href"),
      ).toBe(href);
    }
    // No addresses, orders list, wallet or settings on the home page.
    expect(screen.queryByText("العنوان الافتراضي")).toBeNull();
    expect(screen.queryByText("عناويني")).toBeNull();
    expect(screen.queryByText(/OZT-TEST-1/)).toBeNull();
    expect(screen.queryByText("رصيد المحفظة")).toBeNull();
    expect(screen.queryByText("تسجيل الخروج")).toBeNull();
    expect(screen.queryByText("تتبع طلب")).toBeNull();
    expect(screen.queryByText("تواصل عبر واتساب")).toBeNull();
  });

  it("opens live tracking when an order in «طلباتي» is tapped", () => {
    render(
      <AccountClient
        locale="ar"
        section="orders"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[order]}
      />,
    );
    expect(screen.queryByText(/تتبع الطلب/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /OZT-TEST-1/ }));
    expect(screen.getAllByText("في شركة الشحن").length).toBeGreaterThan(0);
    expect(screen.getByText(/رقم المندوب هيظهر/)).toBeTruthy();
  });

  it("hides «طلباتي» from guests (signed-in customers only)", () => {
    render(<AccountClient locale="ar" authConfigured={false} user={null} />);
    expect(screen.queryByText("طلباتي")).toBeNull();
    expect(screen.queryByText("المفضلة")).toBeNull();
    expect(screen.queryByText("المحفظة")).toBeNull();
    expect(screen.queryByText("إعدادات الحساب")).toBeNull();
    expect(screen.queryByText("عناويني")).toBeNull();
  });

  it("offers a return only after the order is delivered", () => {
    const delivered = { ...order, status: "delivered" };
    const { unmount } = render(
      <AccountClient
        locale="ar"
        section="orders"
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
        section="orders"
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
        section="settings"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[]}
      />,
    );
    expect(
      screen.getByRole("button", { name: "إضافة صورة شخصية" }),
    ).toBeTruthy();
    expect(screen.getByText("تعديل بياناتي")).toBeTruthy();
    expect(screen.getByRole("button", { name: "تغيير البريد" })).toBeTruthy();
    expect(screen.getByText("العنوان الافتراضي")).toBeTruthy();
    expect(screen.getByRole("button", { name: "تسجيل الخروج" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /حذف حسابي/ }));
    expect(screen.getByText(/متأكد إنك عايز تحذف حسابك نهائيًا/)).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "أيوه، احذف حسابي" }),
    ).toBeTruthy();
  });

  it("sends wallet users to support when self-deletion is refused", async () => {
    const chain = {
      select: () => chain,
      order: () => chain,
      limit: () => Promise.resolve({ data: [], error: null }),
      maybeSingle: () => Promise.resolve({ data: null, error: null }),
    };
    mockSupabase.current = {
      from: () => chain,
      rpc: () =>
        Promise.resolve({
          error: {
            message: "wallet_account_deletion_requires_support",
          },
        }),
      auth: { signOut: vi.fn() },
    };
    render(
      <AccountClient
        locale="ar"
        section="settings"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /حذف حسابي/ }));
    fireEvent.click(
      screen.getByRole("button", { name: "أيوه، احذف حسابي" }),
    );
    await waitFor(() =>
      expect(
        screen.getByText(
          "حسابك استخدم المحفظة، تواصل مع الدعم الفني لحذف الحساب",
        ),
      ).toBeTruthy(),
    );
    mockSupabase.current = null;
  });

  it("changes email through Supabase Auth and asks for confirmation", async () => {
    const updateUser = vi.fn(() => Promise.resolve({ error: null }));
    mockSupabase.current = { auth: { updateUser } };
    render(
      <AccountClient
        locale="ar"
        section="settings"
        authConfigured
        user={user}
        addresses={[defaultAddress]}
        orders={[]}
      />,
    );
    fireEvent.change(screen.getByLabelText("البريد الإلكتروني"), {
      target: { value: "New@Example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "تغيير البريد" }));
    await waitFor(() =>
      expect(screen.getByText(/هيوصلك بريد تأكيد/)).toBeTruthy(),
    );
    expect(updateUser).toHaveBeenCalledWith({ email: "new@example.com" });
    mockSupabase.current = null;
  });

  it("favorites page lists loved products and can remove them", async () => {
    window.localStorage.setItem(
      "o103-favorites",
      JSON.stringify([
        {
          id: "p1",
          slug: "p1",
          name: { ar: "منتج تجريبي", en: "Test product" },
          image: "/images/products/kisonli-c100/4.jpg",
          price: 240,
        },
      ]),
    );
    render(
      <AccountClient
        locale="ar"
        section="favorites"
        authConfigured
        user={user}
        addresses={[]}
        orders={[]}
      />,
    );
    expect(await screen.findByText("منتج تجريبي")).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: /إزالة منتج تجريبي من المفضلة/ }),
    );
    await waitFor(() =>
      expect(screen.queryByText("منتج تجريبي")).toBeNull(),
    );
    expect(screen.getByText(/لسه ما عملتش لاف/)).toBeTruthy();
    window.localStorage.removeItem("o103-favorites");
  });
});
