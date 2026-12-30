import type { Locale } from "@/lib/i18n/routing";
import type { OfferSlug } from "./data";
import { OFFER_CAMPAIGNS } from "./data";
import { getOfferProducts } from "./products";
import { ProductCard } from "@/shared/ui";
import { Link } from "@/lib/i18n/navigation";
import { localeHref } from "@/lib/i18n/locale-href";

interface OfferLandingPageProps {
  slug: OfferSlug;
  locale: Locale;
}

export async function OfferLandingPage({ slug, locale }: OfferLandingPageProps) {
  const isAr = locale === "ar";
  const campaign = OFFER_CAMPAIGNS[slug];
  const products = await getOfferProducts(slug);

  return (
    <div className="min-h-[60vh] bg-canvas px-4 py-8 pb-32 sm:px-6 sm:py-12 md:pb-16">
      <div className="mx-auto max-w-[var(--max-width-content)]">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-card-border pb-4">
          <div>
            <p className="text-label-sm font-semibold text-accent">
              {slug === "used-iphones"
                ? isAr ? "عروض خاصة" : "Special Offer"
                : isAr ? "منتجات مختارة" : "Selected Products"}
            </p>
            <h1 className="text-heading-4 mt-1 text-ink-primary sm:text-heading-3">
              {campaign.title[isAr ? "ar" : "en"]}
            </h1>
            <p className="text-body-sm mt-2 max-w-2xl text-ink-secondary">
              {campaign.description[isAr ? "ar" : "en"]}
            </p>
          </div>
          {products.length > 0 && (
            <span className="text-caption text-ink-muted" dir="ltr">
              {products.length}
            </span>
          )}
        </div>

        {products.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                href={localeHref(locale, `/product/${product.slug}`)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-card-border bg-card px-5 py-14 text-center shadow-[var(--shadow-card)]">
            <h2 className="text-base font-bold text-ink-primary sm:text-lg">
              {isAr ? "لا توجد منتجات مضافة في هذه الصفحة حالياً" : "No products added to this page yet"}
            </h2>
            <Link
              href="/"
              className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-accent px-5 text-sm font-semibold text-white transition-all duration-200 hover:bg-accent-hover hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
            >
              {isAr ? "العودة للرئيسية" : "Back to home"}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
