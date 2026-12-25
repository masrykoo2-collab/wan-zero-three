import type { Locale } from "@/lib/i18n/routing";
import { localeHref } from "@/lib/i18n/locale-href";
import { ProductCard } from "@/shared/ui";
import type { Product } from "@/types/commerce";

interface ProductRailProps {
  locale: Locale;
  id: string;
  eyebrow: { ar: string; en: string };
  title: { ar: string; en: string };
  products: Product[];
}

/**
 * One home product rail (new arrivals / best sellers), same card and
 * grid pattern as FeaturedProducts. Hidden when it has no products.
 */
export function ProductRail({ locale, id, eyebrow, title, products }: ProductRailProps) {
  const isAr = locale === "ar";
  if (products.length === 0) return null;

  return (
    <section id={id} className="px-4 py-6 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-[var(--max-width-content)]">
        <p className="text-label-sm font-semibold text-accent">
          {isAr ? eyebrow.ar : eyebrow.en}
        </p>
        <h2 className="text-heading-4 sm:text-heading-3 mt-1 text-ink-primary">
          {isAr ? title.ar : title.en}
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {products.slice(0, 8).map((product) => (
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
