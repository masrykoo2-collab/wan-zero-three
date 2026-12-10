"use client";

import {
  User,
  Package,
  MapPin,
  Heart,
  Gear,
  WhatsappLogo,
  Globe,
} from "@phosphor-icons/react";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { getSupportWhatsAppUrl } from "@/lib/commerce/orders";
import { localeHref } from "@/lib/i18n/locale-href";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  createAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
  signOutAction,
} from "./actions";
import type {
  AccountAddressView,
  AccountOrderView,
  AccountUserView,
} from "./types";

interface AccountClientProps {
  locale: string;
  authConfigured?: boolean;
  user?: AccountUserView | null;
  addresses?: AccountAddressView[];
  orders?: AccountOrderView[];
}

export function AccountClient({
  locale,
  authConfigured = false,
  user = null,
  addresses = [],
  orders = [],
}: AccountClientProps) {
  const pathname = usePathname();
  const isAr = locale === "ar";
  const nextLocale = isAr ? "en" : "ar";
  const supportUrl = getSupportWhatsAppUrl(locale);

  async function signInWithGoogle() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const next = localeHref(locale, "/account");
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
  }

  return (
    <div className="min-h-screen bg-canvas pb-40 md:pb-16">
      <div className="mx-auto flex max-w-lg flex-col gap-5 px-4 py-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-ink-disabled/10">
            <User size={40} className="text-ink-muted" aria-hidden />
          </div>
          <h1 className="text-xl font-bold text-ink-primary">
            {isAr ? "حسابي" : "My Account"}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {user
              ? (user.fullName ?? user.email ?? "")
              : isAr
                ? "مرحباً بك في One Zero Three"
                : "Welcome to One Zero Three"}
          </p>
          {user?.email && user.fullName ? (
            <p className="mt-0.5 text-xs text-ink-muted" dir="ltr">
              {user.email}
            </p>
          ) : null}
        </div>


        {/* Sign-in / session */}
        {authConfigured && !user ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
            <h2 className="text-sm font-bold text-ink-primary">
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </h2>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              {isAr ? "الدخول بحساب Google" : "Continue with Google"}
            </button>
            <p className="text-xs leading-relaxed text-ink-secondary">
              {isAr
                ? "تقدر تكمل الشراء كضيف من غير حساب، وتتبع طلبك برقم الطلب والتليفون."
                : "You can also check out as a guest and track your order with its reference and phone."}
            </p>
          </div>
        ) : null}

        {user ? (
          <>
            {/* My orders */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                <Package size={16} aria-hidden />
                {isAr ? "طلباتي" : "My Orders"}
              </h2>
              {orders.length === 0 ? (
                <p className="text-sm text-ink-secondary">
                  {isAr ? "لا توجد طلبات بعد." : "No orders yet."}
                </p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-canvas p-3"
                  >
                    <div className="text-start">
                      <p className="text-sm font-medium text-ink-primary" dir="ltr">
                        {order.referenceId}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {new Date(order.createdAt).toLocaleDateString(
                          isAr ? "ar-EG-u-nu-latn" : "en-GB",
                        )}{" "}
                        · {order.status}
                      </p>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-ink-primary" dir="ltr">
                      {order.totalEgp} {isAr ? "جنيه" : "EGP"}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* My addresses */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                <MapPin size={16} aria-hidden />
                {isAr ? "عناويني" : "My Addresses"}
              </h2>
              {addresses.map((address) => (
                <div key={address.id} className="rounded-xl bg-canvas p-3">
                  <p className="text-sm font-medium text-ink-primary">
                    {address.label ?? address.fullName}
                    {address.isDefault ? (
                      <span className="ms-2 text-xs text-accent">
                        {isAr ? "الافتراضي" : "Default"}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {[address.city, address.addressLine1]
                      .filter(Boolean)
                      .join(" — ")}
                  </p>
                  <p className="text-xs text-ink-secondary" dir="ltr">
                    {address.phone}
                  </p>
                  <div className="mt-2 flex gap-2">
                    {!address.isDefault ? (
                      <form
                        action={setDefaultAddressAction.bind(null, address.id)}
                      >
                        <button
                          type="submit"
                          className="min-h-[36px] rounded-lg border border-[var(--border-interactive)] px-3 text-xs font-medium text-ink-primary"
                        >
                          {isAr ? "اجعله الافتراضي" : "Make default"}
                        </button>
                      </form>
                    ) : null}
                    <form action={deleteAddressAction.bind(null, address.id)}>
                      <button
                        type="submit"
                        className="min-h-[36px] rounded-lg border border-[var(--border-interactive)] px-3 text-xs font-medium text-error"
                      >
                        {isAr ? "حذف" : "Delete"}
                      </button>
                    </form>
                  </div>
                </div>
              ))}
              <form action={createAddressAction} className="flex flex-col gap-2">
                <input
                  name="fullName"
                  required
                  placeholder={isAr ? "الاسم بالكامل" : "Full name"}
                  className="w-full rounded-xl border border-[var(--border-interactive)] bg-canvas px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent"
                />
                <input
                  name="phone"
                  required
                  inputMode="tel"
                  placeholder={isAr ? "رقم الهاتف (01xxxxxxxxx)" : "Phone (01xxxxxxxxx)"}
                  className="w-full rounded-xl border border-[var(--border-interactive)] bg-canvas px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent"
                />
                <input
                  name="city"
                  placeholder={isAr ? "المدينة / المنطقة" : "City / area"}
                  className="w-full rounded-xl border border-[var(--border-interactive)] bg-canvas px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent"
                />
                <input
                  name="addressLine1"
                  placeholder={isAr ? "العنوان بالتفصيل" : "Address details"}
                  className="w-full rounded-xl border border-[var(--border-interactive)] bg-canvas px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent"
                />
                <label className="flex items-center gap-2 text-xs text-ink-secondary">
                  <input type="checkbox" name="isDefault" />
                  {isAr ? "العنوان الافتراضي" : "Default address"}
                </label>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  {isAr ? "إضافة عنوان" : "Add address"}
                </button>
              </form>
            </div>

            <form action={signOutAction}>
              <button
                type="submit"
                className="min-h-[48px] w-full rounded-2xl border border-[var(--border-interactive)] bg-card text-sm font-semibold text-ink-primary"
              >
                {isAr ? "تسجيل الخروج" : "Sign out"}
              </button>
            </form>
          </>
        ) : null}

        {/* Available Now */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
          <h2 className="text-sm font-bold text-ink-primary">
            {isAr ? "متوفر الآن" : "Available Now"}
          </h2>

          <Link
            href="/track-order"
            className="flex min-h-[56px] items-center gap-3 rounded-xl border border-[var(--border-interactive)] bg-canvas p-3 transition-colors hover:border-accent hover:bg-accent/5"
          >
            <Package size={18} className="text-accent" aria-hidden />
            <div className="text-start">
              <p className="text-sm font-medium text-ink-primary">
                {isAr ? "تتبع طلب" : "Track an order"}
              </p>
              <p className="text-xs text-ink-secondary">
                {isAr
                  ? "برقم الطلب ورقم التليفون"
                  : "With the order reference and phone"}
              </p>
            </div>
          </Link>

          <Link
            href={pathname || "/"}
            locale={nextLocale}
            className="flex min-h-[56px] items-center gap-3 rounded-xl border border-[var(--border-interactive)] bg-canvas p-3 transition-colors hover:border-accent hover:bg-accent/5"
          >
            <Globe size={18} className="text-accent" aria-hidden />
            <div className="text-start">
              <p className="text-sm font-medium text-ink-primary">
                {isAr ? "تغيير اللغة" : "Change Language"}
              </p>
              <p className="text-xs text-ink-secondary">
                {isAr ? "التبديل إلى English" : "Switch to العربية"}
              </p>
            </div>
          </Link>

          {supportUrl ? (
            <a
              href={supportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[56px] items-center gap-3 rounded-xl border border-[var(--border-interactive)] bg-canvas p-3 transition-colors hover:border-accent hover:bg-accent/5"
            >
              <WhatsappLogo size={18} className="text-[#25D366]" aria-hidden />
              <div className="text-start">
                <p className="text-sm font-medium text-ink-primary">
                  {isAr ? "تواصل عبر واتساب" : "Contact via WhatsApp"}
                </p>
                <p className="text-xs text-ink-secondary">
                  {isAr ? "خدمة العملاء مباشرة" : "Direct customer support"}
                </p>
              </div>
            </a>
          ) : (
            <div className="flex min-h-[56px] items-center gap-3 rounded-xl border border-[var(--border-interactive)] bg-canvas p-3">
              <WhatsappLogo
                size={18}
                className="text-ink-muted"
                aria-hidden
              />
              <div className="text-start">
                <p className="text-sm font-medium text-ink-primary">
                  {isAr ? "واتساب خدمة العملاء" : "Customer Support WhatsApp"}
                </p>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {isAr
                    ? "سيتم تفعيل رقم واتساب الرسمي هنا قبل الإطلاق."
                    : "The official WhatsApp number will be connected here before launch."}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Account navigation (placeholder until sign-in) */}
        {!user ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
          <h2 className="text-sm font-bold text-ink-muted">
            {isAr ? "ميزات المرحلة الثانية" : "Phase 2 Features"}
          </h2>
          {[
            { icon: <Package size={16} aria-hidden />, label: isAr ? "طلباتي" : "My Orders" },
            { icon: <MapPin size={16} aria-hidden />, label: isAr ? "عناويني" : "My Addresses" },
            { icon: <Heart size={16} aria-hidden />, label: isAr ? "المفضلة" : "Wishlist" },
            { icon: <Gear size={16} aria-hidden />, label: isAr ? "الإعدادات" : "Settings" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl bg-canvas p-3"
            >
              <span className="text-ink-muted">{item.icon}</span>
              <span className="flex-1 text-sm text-ink-secondary">{item.label}</span>
            </div>
          ))}
        </div>
        ) : null}
      </div>
    </div>
  );
}
