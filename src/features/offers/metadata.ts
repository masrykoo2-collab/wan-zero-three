import type { Metadata } from "next";
import { OFFER_CAMPAIGNS, type OfferSlug } from "./data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wan-zero-three.vercel.app";

export function offerMetadata(slug: OfferSlug, locale: string): Metadata {
  const campaign = OFFER_CAMPAIGNS[slug];
  const isAr = locale === "ar";
  const title = `${campaign.title[isAr ? "ar" : "en"]} | One Zero Three`;
  const description = campaign.description[isAr ? "ar" : "en"];
  const arUrl = `${siteUrl}/offers/${slug}`;
  const enUrl = `${siteUrl}/en/offers/${slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: isAr ? arUrl : enUrl,
      languages: { ar: arUrl, en: enUrl, "x-default": arUrl },
    },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      images: [{ url: campaign.image, alt: campaign.imageAlt[isAr ? "ar" : "en"] }],
    },
  };
}
