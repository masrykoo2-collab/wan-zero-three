import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AccountDataGate } from "@/features/account/account-data-gate";
export default async function PointsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Suspense fallback={<div className="min-h-[50vh]" />}><AccountDataGate locale={locale} section="points" /></Suspense>;
}
