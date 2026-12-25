import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { BROWSE_CATEGORIES } from "@/lib/commerce/data/categories";
import { getProductsByCategory } from "@/lib/commerce/data/products";
import { cn } from "@/lib/utils/cn";
import { CategoryIcon } from "@/features/home/components/category-section/category-icon";

interface CategoryIndexProps {
  locale: string;
}

export function CategoryIndex({ locale }: CategoryIndexProps) {
  const isAr = locale === "ar";
  const sorted = [...BROWSE_CATEGORIES].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="min-h-screen bg-canvas pb-40 md:pb-16">
      {/* Header */}
      <header className="border-b border-[var(--surface-card-border)] bg-card px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-ink-primary"
          >
            <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden />
            {isAr ? "الرئيسية" : "Home"}
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-ink-primary sm:text-3xl">
            {isAr ? "كل الفئات" : "All Categories"}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {isAr
              ? "تصفح منتجات المتجر حسب الفئة."
              : "Browse the store by category."}
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((category) => {
            const name = category.name[isAr ? "ar" : "en"] ?? category.name.ar;
            const description =
              category.description[isAr ? "ar" : "en"] ??
              category.description.ar;
            const productCount = getProductsByCategory(category.productCategorySlug ?? category.slug).length;
            const card = (
              <article
                className={cn(
                  "group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--surface-card-border)] bg-card",
                  "shadow-[var(--shadow-card)] transition-shadow",
                    "hover:shadow-[var(--shadow-elevated)] focus-within:shadow-[var(--shadow-elevated)]"
                )}
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-canvas">
                  <Image
                    src={category.bannerImage}
                    alt={name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className={cn(
                      "object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      "group-hover:scale-[1.04]"
                    )}
                  />
                  {category.comingSoon && (
                    <div className="absolute inset-0 flex items-center justify-center bg-ink-primary/45">
                      <span className="rounded-full bg-ink-primary/80 px-3 py-1 text-xs font-semibold text-white">
                        {isAr ? "قريباً" : "Coming Soon"}
                      </span>
                    </div>
                  )}
                  <span className="absolute bottom-2 start-2 rounded-full bg-canvas/90 px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary backdrop-blur">
                    {isAr
                      ? `${productCount} منتج`
                      : `${productCount} ${productCount === 1 ? "product" : "products"}`}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-1 p-4">
                  <h2 className="flex items-center gap-2 text-base font-bold text-ink-primary">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-canvas text-accent">
                      <CategoryIcon iconKey={category.icon} />
                    </span>
                    {name}
                  </h2>
                  <p className="line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                    {description}
                  </p>
                  {productCount === 0 && (
                    <p className="mt-auto pt-2 text-xs text-ink-muted">
                      {isAr
                        ? "لا توجد منتجات في هذه الفئة حالياً."
                        : "No products in this category yet."}
                    </p>
                  )}
                </div>
              </article>
            );

            return (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                aria-label={
                  isAr ? `تصفح ${name}` : `Browse ${name}`
                }
                className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {card}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
