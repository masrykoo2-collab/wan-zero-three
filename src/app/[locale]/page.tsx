import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { HomePageContent } from "@/features/home";

export default async function LocalePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Suspense: with CATALOG_SOURCE=supabase the home content renders
  // per-request (connection()); static mode prerenders into the shell.
  return (
    <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
      <HomePageContent locale={locale as Locale} />
    </Suspense>
  );
}
