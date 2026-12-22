import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { PRODUCTS } from "@/lib/commerce/data/products";
import { localeHref } from "@/lib/i18n/locale-href";
import { ProductCard } from "@/shared/ui";
import type { Product } from "@/types/commerce";

interface FeaturedProductsProps {
  locale: Locale;
  /** DB featured/best-seller products; static featured when absent.
      An empty array hides the section (DB catalog with none flagged). */
  products?: Product[];
}

/**
 * Featured catalog products on the homepage.
 * Server-rendered heading + links; the cards themselves are the same
 * interactive component used by category listings and the PDP.
 */
export function FeaturedProducts({ locale, products }: FeaturedProductsProps) {
  const isAr = locale === "ar";
  const featured = (products ?? PRODUCTS.filter((product) => product.featured)).slice(0, 8);

  if (featured.length === 0) return null;

  return (
    <section id="featured" className="px-4 py-6 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-[var(--max-width-content)]">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-label-sm font-semibold text-accent">
              {isAr ? "مختار بعناية" : "CURATED PICKS"}
            </p>
            <h2 className="text-heading-4 sm:text-heading-3 mt-1 text-ink-primary">
              {isAr ? "منتجات مميزة" : "Featured Products"}
            </h2>
          </div>

          <Link
            href="/categories"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-accent transition-colors hover:text-accent-hover"
          >
            {isAr ? "عرض الكل" : "View all"}
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              locale={locale}
              href={localeHref(locale, `/product/${product.slug}`)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
