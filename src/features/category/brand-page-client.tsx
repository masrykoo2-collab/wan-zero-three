"use client";

import Image from "next/image";
import { ArrowLeft, Package, Sparkle, WhatsappLogo } from "@phosphor-icons/react";
import { Link } from "@/lib/i18n/navigation";
import { localeHref } from "@/lib/i18n/locale-href";
import { ProductCard } from "@/shared/ui";
import { cn } from "@/lib/utils/cn";
import type { Category, CategoryBrand, Product } from "@/types/commerce";

interface BrandPageClientProps {
  category: Category;
  brand: CategoryBrand;
  siblingBrands: CategoryBrand[];
  products: Product[];
  locale: string;
}

export function BrandPageClient({
  category,
  brand,
  siblingBrands,
  products,
  locale,
}: BrandPageClientProps) {
  const isAr = locale === "ar";
  const catName = category.name[isAr ? "ar" : "en"] ?? category.name.ar;
  const brandName = brand.name[isAr ? "ar" : "en"] ?? brand.name.ar;
  const tagline = brand.tagline?.[isAr ? "ar" : "en"] ?? brand.tagline?.ar;
  const description =
    brand.description?.[isAr ? "ar" : "en"] ??
    brand.description?.ar ??
    category.description[isAr ? "ar" : "en"];
  const isDark = brand.theme !== "light";
  const bannerImg = brand.bannerImage ?? category.bannerImage ?? category.image;

  return (
    <div className="min-h-screen bg-canvas pb-32 md:pb-16">
      {/* Breadcrumb + Top Back Bar */}
      <div className="mx-auto max-w-[var(--max-width-content)] px-4 pt-5 sm:px-6">
        <nav
          aria-label={isAr ? "مسار التنقل" : "Breadcrumb"}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2 text-sm text-ink-secondary">
            <Link
              href={`/category/${category.slug}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-card-border bg-card px-3 font-medium text-ink-primary transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
              <span>{catName}</span>
            </Link>
            <span aria-hidden="true" className="text-ink-muted">/</span>
            <span className="font-semibold text-ink-primary">{brandName}</span>
          </div>

          <Link
            href="/categories"
            className="inline-flex min-h-11 items-center rounded-xl border border-card-border bg-card px-3 text-sm font-medium text-ink-secondary transition-colors hover:border-accent hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {isAr ? "كل الفئات" : "All Categories"}
          </Link>
        </nav>
      </div>

      {/* Dedicated Brand Banner */}
      <section aria-labelledby="brand-hero-title" className="mx-auto max-w-[var(--max-width-content)] px-4 pt-4 sm:px-6">
        <div
          className={cn(
            "grid grid-cols-1 items-center gap-6 rounded-2xl border p-6 sm:p-8 lg:grid-cols-[1.25fr_0.75fr]",
            isDark
              ? "border-creator-border bg-creator text-creator-text"
              : "border-card-border bg-card text-ink-primary shadow-[var(--shadow-card)]"
          )}
        >
          <div className="max-w-[680px]">
            {/* Brand Emblem + Status Pill */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                className={cn(
                  "relative flex h-12 w-24 items-center justify-center overflow-hidden rounded-xl border px-2",
                  isDark
                    ? "border-white/15 bg-white"
                    : "border-card-border bg-canvas"
                )}
              >
                {brand.logoPath ? (
                  <Image
                    src={brand.logoPath}
                    alt={brand.logoAlt?.[isAr ? "ar" : "en"] ?? brandName}
                    fill
                    sizes="48px"
                    className="object-contain p-2"
                  />
                ) : (
                  <span
                    className={cn(
                      "font-mono text-sm font-bold",
                      isDark ? "text-white" : "text-ink-primary"
                    )}
                    dir="ltr"
                  >
                    {brand.monogram ?? brand.slug.slice(0, 2).toUpperCase()}
                  </span>
                )}
                {brand.accentColor && (
                  <span
                    aria-hidden="true"
                    className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full"
                    style={{ backgroundColor: brand.accentColor }}
                  />
                )}
              </div>

              {(brand.comingSoon || products.length === 0) && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                    isDark
                      ? "border-accent-dark/30 bg-accent-dark/10 text-accent-dark"
                      : "border-accent/25 bg-accent/10 text-accent"
                  )}
                >
                  <Sparkle size={13} weight="fill" aria-hidden="true" />
                  {isAr ? "قريباً سيتم الإضافة" : "Coming Soon"}
                </span>
              )}
            </div>

            {/* Hero Heading (Text gradient per B5) */}
            <h1
              id="brand-hero-title"
              className={cn(
                "mt-5 bg-clip-text text-3xl font-semibold leading-tight text-transparent sm:text-4xl",
                isDark
                  ? "bg-gradient-to-r from-[#FFFFFF] to-[#9B9B9B]"
                  : "bg-gradient-to-r from-[#000000] to-[#666666]"
              )}
            >
              {isAr ? `إيربودز ${brandName}` : `${brandName} Earbuds`}
            </h1>

            {tagline && (
              <p
                className={cn(
                  "mt-2 text-base font-medium sm:text-lg",
                  isDark ? "text-accent-dark" : "text-accent"
                )}
              >
                {tagline}
              </p>
            )}

            {description && (
              <p
                className={cn(
                  "mt-3 text-sm leading-relaxed sm:text-base",
                  isDark ? "text-creator-secondary" : "text-ink-secondary"
                )}
              >
                {description}
              </p>
            )}
          </div>

          {/* Framed Brand Visual */}
          <div
            className={cn(
              "relative aspect-video w-full overflow-hidden rounded-xl border",
              isDark ? "border-white/10 bg-creator-elevated" : "border-card-border bg-canvas"
            )}
          >
            <Image
              src={bannerImg}
              alt={brandName}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 420px"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Brand Products or Coming Soon State */}
      <section
        aria-labelledby="brand-products-title"
        className="mx-auto max-w-[var(--max-width-content)] px-4 pt-8 sm:px-6"
      >
        <div className="flex items-center justify-between border-b border-card-border pb-3">
          <h2 id="brand-products-title" className="text-heading-5 text-ink-primary">
            {isAr ? `منتجات ${brandName}` : `${brandName} Products`}
            <span className="text-body-sm ms-2 font-normal text-ink-muted" dir="ltr">
              ({products.length})
            </span>
          </h2>
        </div>

        {products.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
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
          <div className="mt-6 rounded-2xl border border-card-border bg-card p-6 text-center shadow-[var(--shadow-card)] sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/20 bg-accent/10 text-accent">
              <Package size={28} weight="duotone" aria-hidden="true" />
            </div>

            <h3 className="mt-4 text-xl font-semibold text-ink-primary">
              {isAr
                ? `قريباً سيتم إضافة منتجات ${brandName}`
                : `${brandName} products are coming soon`}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
              {isAr
                ? `نعمل حالياً على تجهيز أحدث موديلات إيربودز ${brandName} الأصلية بضمان وتوافق موثق وأفضل سعر في مصر.`
                : `We are preparing the latest original ${brandName} earbuds with verified compatibility and the best price in Egypt.`}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/category/${category.slug}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-interactive bg-canvas px-4 py-2 text-sm font-semibold text-ink-primary transition-colors hover:border-accent hover:text-accent"
              >
                <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
                {isAr ? `العودة إلى ${catName}` : `Back to ${catName}`}
              </Link>

              <a
                href="https://wa.me/201000000000"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                <WhatsappLogo size={18} weight="fill" aria-hidden="true" />
                {isAr ? "استفسر عبر واتساب" : "Inquire on WhatsApp"}
              </a>
            </div>

            {/* Sibling brands quick switcher */}
            {siblingBrands.length > 0 && (
              <div className="mt-8 border-t border-card-border pt-6">
                <p className="text-xs font-semibold text-ink-muted">
                  {isAr ? "علامات أخرى في نفس الفئة" : "Other brands in this category"}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {siblingBrands.map((sibling) => {
                    const sibName =
                      sibling.name[isAr ? "ar" : "en"] ?? sibling.name.ar;
                    return (
                      <Link
                        key={sibling.id}
                        href={`/category/${category.slug}/${sibling.slug}`}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-card-border bg-canvas px-4 py-2 text-sm font-medium text-ink-primary transition-colors hover:border-accent hover:text-accent"
                      >
                        {sibName}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
