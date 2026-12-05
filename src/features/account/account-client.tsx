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
import { signOutDemoAction } from "./services/demo-auth-actions";

interface AccountClientProps {
  locale: string;
  isDemoSignedIn: boolean;
}

export function AccountClient({ locale, isDemoSignedIn }: AccountClientProps) {
  const pathname = usePathname();
  const isAr = locale === "ar";
  const nextLocale = isAr ? "en" : "ar";
  const supportUrl = getSupportWhatsAppUrl(locale);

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
            {isDemoSignedIn ? (isAr ? "مرحبًا بك في حساب Demo" : "Welcome to your Demo account") : (isAr ? "مرحباً بك في One Zero Three" : "Welcome to One Zero Three")}
          </p>
        </div>

        {/* Demo sign in and account entry points */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
          <div className="rounded-xl border border-accent/20 bg-accent/10 px-4 py-3 text-center text-sm leading-relaxed text-accent">
            {isDemoSignedIn ? (isAr ? "تم تسجيل الدخول في وضع Demo المحلي. الأرصدة والسجلات تجريبية." : "Signed in to local Demo mode. Balances and activity are sample data.") : isAr
              ? "هذه تجربة حساب Demo محلية؛ النقاط والمحفظة المعروضة بيانات تجريبية فقط."
              : "Local Demo account experience. Points and wallet balances are sample data only."}
          </div>
          {isDemoSignedIn ? <form action={signOutDemoAction}><button className="min-h-12 w-full rounded-xl border border-[var(--border-interactive)] bg-card px-4 py-3 text-sm font-semibold text-ink-primary">{isAr ? "تسجيل الخروج" : "Sign out"}</button></form> : <Link href="/account/login" className="flex min-h-12 items-center justify-center rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white hover:bg-accent-hover">{isAr ? "تسجيل الدخول للحساب التجريبي" : "Sign in to Demo account"}</Link>}
          <div className="grid grid-cols-2 gap-3">
            <Link href="/account/points" className="rounded-xl border border-[var(--border-interactive)] bg-canvas p-4 text-center text-sm font-medium text-ink-primary">{isAr ? "النقاط" : "Points"}</Link>
            <Link href="/account/wallet" className="rounded-xl border border-[var(--border-interactive)] bg-canvas p-4 text-center text-sm font-medium text-ink-primary">{isAr ? "المحفظة" : "Wallet"}</Link>
          </div>
          <Link href="/account/register" className="text-center text-sm text-accent underline underline-offset-4">{isAr ? "إنشاء حساب (معاينة)" : "Create account (preview)"}</Link>
        </div>

        {/* Available Now */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
          <h2 className="text-sm font-bold text-ink-primary">
            {isAr ? "متوفر الآن" : "Available Now"}
          </h2>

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

        {/* Account navigation */}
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
      </div>
    </div>
  );
}
