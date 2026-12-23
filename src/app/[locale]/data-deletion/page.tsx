import type { Metadata } from "next";
import { InfoPage } from "@/features/site-layout/pages/info-page";
import type { Locale } from "@/lib/i18n/routing";

export const metadata: Metadata = {
  title: "حذف البيانات | Data Deletion — One Zero Three",
  description:
    "خطوات طلب حذف حسابك وبياناتك الشخصية من متجر One Zero Three.",
};

export default async function DataDeletionPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <InfoPage slug="data-deletion" locale={locale} />;
}
