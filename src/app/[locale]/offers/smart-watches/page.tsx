import type { Metadata } from "next";
import { Suspense } from "react";
import { OfferLandingPage } from "@/features/offers/offer-landing-page";
import { offerMetadata } from "@/features/offers/metadata";
import type { Locale } from "@/lib/i18n/routing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return offerMetadata("smart-watches", locale);
}

export default async function SmartWatchOfferPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return (
    <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
      <OfferLandingPage slug="smart-watches" locale={locale} />
    </Suspense>
  );
}
