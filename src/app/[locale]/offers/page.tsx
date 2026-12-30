import type { Metadata } from "next";
import Image from "next/image";
import { OFFER_CAMPAIGNS } from "@/features/offers/data";
import { Link } from "@/lib/i18n/navigation";
import { localeHref } from "@/lib/i18n/locale-href";
import type { Locale } from "@/lib/i18n/routing";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wan-zero-three.vercel.app";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  const url = `${siteUrl}${isAr ? "/offers" : "/en/offers"}`;
  return {
    title: isAr ? "العروض والمنتجات المختارة | One Zero Three" : "Offers and Selected Products | One Zero Three",
    description: isAr
      ? "آيفونات كسر زيرو بالضمان، وساعات ذكية وإيربودز ومعدات صنّاع محتوى مختارة من كتالوج One Zero Three."
      : "Used iPhones with warranty, plus selected smart watches, earbuds and creator gear from the One Zero Three catalog.",
    alternates: {
      canonical: url,
      languages: {
        ar: `${siteUrl}/offers`,
        en: `${siteUrl}/en/offers`,
        "x-default": `${siteUrl}/offers`,
      },
    },
    robots: { index: true, follow: true },
  };
}

export default async function OffersPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const isAr = locale === "ar";
  const campaigns = Object.values(OFFER_CAMPAIGNS);

  return (
    <div className="min-h-[60vh] bg-canvas px-4 py-8 pb-32 sm:px-6 sm:py-12 md:pb-16">
      <div className="mx-auto max-w-[var(--max-width-content)]">
        <p className="text-label-sm font-semibold text-accent">
          {isAr ? "عروض ومنتجات مختارة" : "Offers and Selected Products"}
        </p>
        <h1 className="text-heading-4 mt-1 text-ink-primary sm:text-heading-3">
          {isAr ? "العروض والمنتجات المختارة" : "Offers and Selected Products"}
        </h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {campaigns.map((campaign) => (
            <article key={campaign.slug} className="overflow-hidden rounded-2xl border border-card-border bg-card shadow-[var(--shadow-card)]">
              <div className="relative aspect-[16/9]">
                <Image
                  src={campaign.image}
                  alt={campaign.imageAlt[isAr ? "ar" : "en"]}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
              <div className="p-4">
                <h2 className="font-bold text-ink-primary">{campaign.title[isAr ? "ar" : "en"]}</h2>
                <p className="text-body-sm mt-2 text-ink-secondary">{campaign.description[isAr ? "ar" : "en"]}</p>
                <Link
                  href={localeHref(locale, `/offers/${campaign.slug}`)}
                  className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {isAr ? "شوف المنتجات" : "See products"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
