import type { Metadata } from "next";
import { InfoPage } from "@/features/site-layout/pages/info-page";
import type { Locale } from "@/lib/i18n/routing";

export const metadata: Metadata = {
  title: "سياسة الخصوصية | Privacy Policy — One Zero Three",
  description:
    "سياسة خصوصية متجر One Zero Three: البيانات التي نجمعها وكيف نستخدمها ونحميها وحقوقك في حذفها.",
};

export default async function PrivacyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <InfoPage slug="privacy" locale={locale} />;
}
