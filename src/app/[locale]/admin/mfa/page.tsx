import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { AdminAuthClient } from "@/features/admin/admin-auth-client";
import { getAdminGate } from "@/features/admin/guard";
import { localeHref } from "@/lib/i18n/locale-href";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export const metadata: Metadata = {
  title: "Admin verification — One Zero Three",
  robots: { index: false, follow: false },
};

export default async function AdminMfaPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="min-h-[50vh]" />}>
      <AdminMfaContent locale={locale} />
    </Suspense>
  );
}

async function AdminMfaContent({ locale }: { locale: string }) {
  const isAr = locale === "ar";
  const gate = await getAdminGate();
  if (gate.state === "signed-out") redirect(localeHref(locale, "/admin/login"));
  if (gate.state === "ok") redirect(localeHref(locale, "/admin"));
  if (gate.state !== "mfa-required") {
    return (
      <div className="min-h-screen bg-canvas pb-40 md:pb-16">
        <div className="mx-auto max-w-lg px-4 py-8">
          <div className="rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
            <p className="text-sm leading-relaxed text-ink-secondary">
              {gate.state === "unconfigured"
                ? isAr
                  ? "الباك إند غير مهيأ بعد."
                  : "Backend is not configured yet."
                : isAr
                  ? "هذا الحساب ليس له صلاحية إدارة."
                  : "This account has no admin access."}
            </p>
          </div>
        </div>
      </div>
    );
  }
  return <AdminAuthClient locale={locale} mode="mfa" />;
}
