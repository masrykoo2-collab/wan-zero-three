import Image from "next/image";
import type { Locale } from "@/lib/i18n/routing";
import { getProductsByCategory } from "@/lib/commerce/data/products";
import { OFFER_CAMPAIGNS, OFFER_ENDS_AT, type OfferSlug } from "./data";
import { OfferCountdown } from "./offer-countdown";
import { ProductCard } from "@/shared/ui";
import { localeHref } from "@/lib/i18n/locale-href";

interface OfferLandingPageProps {
  slug: OfferSlug;
  locale: Locale;
}

export function OfferLandingPage({ slug, locale }: OfferLandingPageProps) {
  const isAr = locale === "ar";
  const campaign = OFFER_CAMPAIGNS[slug];
  const products = getProductsByCategory(campaign.categorySlug);

  return (
    <div className="min-h-screen bg-canvas pb-32 md:pb-16">
      <section className="px-4 pt-4 sm:px-6" aria-labelledby="offer-title">
        <div className="relative mx-auto aspect-[2.2/1] min-h-52 w-full min-w-0 max-w-[var(--max-width-content)] overflow-hidden rounded-2xl bg-creator sm:aspect-[3.3/1] sm:min-h-64">
          <Image
            src={campaign.image}
            alt={campaign.imageAlt[isAr ? "ar" : "en"]}
            fill
            priority
            sizes="(max-width: 640px) 100vw, 1280px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[#121417]/55" aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-end justify-between gap-4 p-4 text-white sm:p-7">
            <div className="max-w-xl">
              <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-sm font-semibold tabular-nums backdrop-blur-sm" dir="ltr">
                {campaign.discountPercent}% {isAr ? "خصم" : "off"}
              </span>
              <h1 id="offer-title" className="text-heading-4 mt-2 text-balance sm:text-heading-3">
                {campaign.title[isAr ? "ar" : "en"]}
              </h1>
              <p className="text-body-sm mt-1 text-white/90">
                {campaign.description[isAr ? "ar" : "en"]}
              </p>
            </div>
            <OfferCountdown endsAt={OFFER_ENDS_AT} isAr={isAr} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[var(--max-width-content)] px-4 pt-6 sm:px-6" aria-labelledby="offer-products-title">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-card-border pb-3">
          <div>
            <p className="text-label-sm font-semibold text-accent">{isAr ? "عروض الجمعة البيضاء" : "White Friday offers"}</p>
            <h2 id="offer-products-title" className="text-heading-5 mt-1 text-ink-primary sm:text-heading-4">
              {isAr ? "المنتجات المتاحة حالياً" : "Currently available products"}
            </h2>
          </div>
          <span className="text-caption text-ink-muted" dir="ltr">{products.length}</span>
        </div>

        <p className="text-caption mt-3 rounded-xl border border-card-border bg-card px-3 py-2 text-ink-secondary">
          {isAr
            ? "الأسعار المعروضة هي أسعار الكتالوج الحالية؛ يلزم اعتماد أسعار العرض قبل تطبيق الخصم في السلة."
            : "Prices shown are the current catalog prices. Offer prices must be confirmed before discounts can apply in the cart."}
        </p>

        {products.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {products.slice(0, 12).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                href={localeHref(locale, `/product/${product.slug}`)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-card-border bg-card px-5 py-10 text-center">
            <h3 className="text-base font-semibold text-ink-primary">
              {isAr ? "منتجات هذه الفئة غير مضافة بعد" : "This offer has no catalog products yet"}
            </h3>
            <p className="text-body-sm mx-auto mt-2 max-w-lg text-ink-secondary">
              {isAr
                ? "لم تُضف جرابات موبايل إلى بيانات المتجر حتى الآن، لذلك لا نعرض منتجات أو أسعاراً غير مؤكدة."
                : "Phone cases are not in the store catalog yet, so no unverified products or prices are shown."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
