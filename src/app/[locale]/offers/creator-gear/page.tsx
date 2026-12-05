import type { Metadata } from "next";
import { OfferLandingPage } from "@/features/offers/offer-landing-page";
import type { Locale } from "@/lib/i18n/routing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "ar" ? "عرض معدات صنّاع المحتوى | One Zero Three" : "Creator Gear Offer | One Zero Three",
    robots: { index: false, follow: true },
  };
}

export default async function CreatorGearOfferPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <OfferLandingPage slug="creator-gear" locale={locale} />;
}
