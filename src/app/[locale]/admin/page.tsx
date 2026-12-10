import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getAdminGate } from "@/features/admin/guard";
import { localeHref } from "@/lib/i18n/locale-href";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export const metadata: Metadata = {
  title: "Admin — One Zero Three",
  robots: { index: false, follow: false },
};

/**
 * Guarded admin shell (Phase 5). The real dashboard is Phase 6; this
 * page exists to prove the gate: admin role + aal2 or nothing.
 */
export default async function AdminPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="min-h-[50vh]" />}>
      <AdminContent locale={locale} />
    </Suspense>
  );
}

async function AdminContent({ locale }: { locale: string }) {
  const isAr = locale === "ar";
  const gate = await getAdminGate();
  if (gate.state === "signed-out") redirect(localeHref(locale, "/admin/login"));
  if (gate.state === "mfa-required") redirect(localeHref(locale, "/admin/mfa"));

  return (
    <div className="min-h-screen bg-canvas pb-40 md:pb-16">
      <div className="mx-auto flex max-w-lg flex-col gap-5 px-4 py-8">
        <div className="rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
          <h1 className="text-lg font-bold text-ink-primary">
            {isAr ? "الإدارة" : "Admin"}
          </h1>
          {gate.state === "ok" ? (
            <>
              <p className="mt-2 text-sm text-ink-secondary" dir="ltr">
                {gate.email}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {isAr
                  ? "تم التحقق: أدمن + TOTP (aal2). لوحة التحكم الحقيقية تُبنى في المرحلة 6."
                  : "Verified: admin + TOTP (aal2). The real dashboard is built in Phase 6."}
              </p>
            </>
          ) : gate.state === "unconfigured" ? (
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {isAr
                ? "الباك إند غير مهيأ بعد (قيم Supabase/DATABASE_URL ناقصة)."
                : "Backend is not configured yet (Supabase/DATABASE_URL values missing)."}
            </p>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {isAr
                ? "هذا الحساب ليس له صلاحية إدارة."
                : "This account has no admin access."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
