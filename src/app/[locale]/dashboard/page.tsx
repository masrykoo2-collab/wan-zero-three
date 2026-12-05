import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n/routing";
import { getHomepageSource } from "@/features/dashboard/data/homepage-source";
import { DashboardApp } from "@/features/dashboard/components/dashboard-app";
import "@/features/dashboard/styles/dashboard.module.css";

export const metadata: Metadata = {
  title: "لوحة إدارة الصفحة الرئيسية | One Zero Three",
  robots: { index: false, follow: false },
};

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const safeLocale: Locale = locale === "en" ? "en" : "ar";
  const storefrontChromeStyle = `
    body:has(.shell) { padding-bottom: 0 !important; }
    body:has(.shell) #top,
    body:has(.shell) footer.border-t.border-card-border,
    body:has(.shell) nav[aria-label="التنقل السفلي"],
    body:has(.shell) nav[aria-label="Mobile bottom navigation"] { display: none !important; }
  `;

  return <>
    <style>{storefrontChromeStyle}</style>
    <DashboardApp source={getHomepageSource()} locale={safeLocale} />
  </>;
}
