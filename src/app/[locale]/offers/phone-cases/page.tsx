import type { Metadata } from "next";
import { OfferLandingPage } from "@/features/offers/offer-landing-page";
import type { Locale } from "@/lib/i18n/routing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "ar" ? "عروض الآيفونات كسر زيرو | One Zero Three" : "Used iPhone Offers | One Zero Three",
    robots: { index: false, follow: true },
  };
}

export default async function PhoneCaseOfferPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <OfferLandingPage slug="phone-cases" locale={locale} />;
}
