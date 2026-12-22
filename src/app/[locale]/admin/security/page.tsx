import type { Metadata } from "next";
import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { AdminAuthClient } from "@/features/admin/admin-auth-client";
import { getAdminGate } from "@/features/admin/guard";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export const metadata: Metadata = {
  title: "Admin security — One Zero Three",
  robots: { index: false, follow: false },
};

/**
 * Admin TOTP enrollment (DEV/preview behind
 * NEXT_PUBLIC_DASHBOARD_BACKEND=supabase). Signed-out admins sign in
 * here (Google/email), then enroll/verify the authenticator; the
 * dashboard itself requires role='admin' + aal2 (guard.ts).
 */
export default async function AdminSecurityPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="min-h-[50vh]" />}>
      <AdminSecurityContent locale={locale} />
    </Suspense>
  );
}

async function AdminSecurityContent({ locale }: { locale: string }) {
  const isAr = locale === "ar";
  const gate = await getAdminGate();
  if (gate.state === "unconfigured" || gate.state === "forbidden") {
    return (
      <div className="min-h-screen bg-canvas pb-40 md:pb-16">
        <div className="mx-auto max-w-lg px-4 py-8">
          <div className="rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
            <p className="text-sm leading-relaxed text-ink-secondary">
              {gate.state === "unconfigured"
                ? isAr
                  ? "بوابة Supabase غير مفعّلة في البيئة دي. فعّل NEXT_PUBLIC_DASHBOARD_BACKEND=supabase على نسخة التجربة بس، مع مفاتيح مشروع التجربة."
                  : "The Supabase gate is not enabled here. Enable NEXT_PUBLIC_DASHBOARD_BACKEND=supabase on the DEV/preview deployment only, with DEV project keys."
                : isAr
                  ? "هذا الحساب ليس له صلاحية إدارة."
                  : "This account has no admin access."}
            </p>
          </div>
        </div>
      </div>
    );
  }
  return <AdminAuthClient locale={locale} mode="security" />;
}
