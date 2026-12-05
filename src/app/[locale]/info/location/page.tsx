import { InfoPage } from "@/features/site-layout/pages/info-page";
import type { Locale } from "@/lib/i18n/routing";

export default async function LocationPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <InfoPage slug="location" locale={locale} />;
}
