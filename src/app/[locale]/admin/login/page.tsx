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
  title: "Admin sign-in — One Zero Three",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="min-h-[50vh]" />}>
      <AdminLoginContent locale={locale} />
    </Suspense>
  );
}

async function AdminLoginContent({ locale }: { locale: string }) {
  const gate = await getAdminGate();
  if (gate.state === "ok") redirect(localeHref(locale, "/admin"));
  if (gate.state === "mfa-required") redirect(localeHref(locale, "/admin/mfa"));
  return <AdminAuthClient locale={locale} mode="login" />;
}
