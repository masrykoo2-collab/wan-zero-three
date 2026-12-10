import type { Metadata } from "next";
import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { TrackOrderClient } from "@/features/order/track-order-client";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  return {
    title: isAr ? "تتبع الطلب — One Zero Three" : "Track Order — One Zero Three",
    robots: { index: false, follow: false },
  };
}

export default async function TrackOrderPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="min-h-[50vh]" />}>
      <TrackOrderClient locale={locale} />
    </Suspense>
  );
}
