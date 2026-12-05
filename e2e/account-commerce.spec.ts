import { expect, test } from "@playwright/test";

test("invalid Demo credentials show a clear error", async ({ page }) => {
  await page.goto("/ar/account/login");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.locator("#demo-phone").fill(process.env.DEMO_TEST_PHONE ?? "01000000000");
  await page.locator("#demo-password").fill("incorrect");
  await page.getByRole("button", { name: "تسجيل الدخول" }).click();
  await expect(page.getByRole("alert")).toContainText("غير صحيحة");
});

test("valid Demo sign-in opens points and wallet pages", async ({ page }) => {
  const phone = process.env.DEMO_TEST_PHONE;
  const password = process.env.DEMO_TEST_PASSWORD;
  test.skip(!phone || !password, "Set local DEMO_TEST_PHONE and DEMO_TEST_PASSWORD to exercise valid Demo sign-in.");
  await page.goto("/ar/account/login");
  await page.locator("#demo-phone").fill(phone!);
  await page.locator("#demo-password").fill(password!);
  await page.getByRole("button", { name: "تسجيل الدخول" }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText("تم تسجيل الدخول في وضع Demo المحلي")).toBeVisible();
  await page.getByRole("link", { name: "النقاط" }).click();
  await expect(page.getByRole("heading", { name: "نقاطي" })).toBeVisible();
  await expect(page.getByText("بيانات تجريبية للواجهة فقط")).toBeVisible();
  await page.getByRole("link", { name: "العودة إلى الحساب" }).click();
  await page.getByRole("link", { name: "المحفظة" }).click();
  await expect(page.getByRole("heading", { name: "محفظتي" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("coupon validates, updates, and removes from a populated cart", async ({ page }) => {
  await page.goto("/product/titanium-pro-watch");
  await page.getByRole("button", { name: "أضف إلى السلة", exact: true }).first().click();
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: /السلة/ })).toBeVisible();
  const coupon = page.getByLabel("كود الخصم");
  await coupon.fill("WRONG");
  await page.getByRole("button", { name: "تطبيق" }).click();
  await expect(page.getByRole("status")).toContainText("الكود غير صحيح");
  await coupon.fill("ONE003");
  await page.getByRole("button", { name: "تطبيق" }).click();
  await expect(page.getByRole("status")).toContainText("خصم تجريبي 10%");
  await expect(page.getByText("خصم الكوبون (Demo)")).toBeVisible();
  await expect(page.getByText("3,501 ج.م")).toBeVisible();
  await page.getByRole("button", { name: "إزالة" }).click();
  await expect(page.getByRole("status")).toContainText("تمت إزالة الكوبون");
  await expect(page.getByText("خصم الكوبون (Demo)")).toHaveCount(0);
  await page.getByRole("button", { name: "حذف ساعة ذكية تجريبية 01 من السلة" }).click();
  await expect(page.getByRole("heading", { name: "السلة فارغة" })).toBeVisible();
});

