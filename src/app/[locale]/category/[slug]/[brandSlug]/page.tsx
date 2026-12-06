import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getCategoryPage } from "@/lib/commerce/data/categories";
import {
  getAllBrands,
  getBrandBySlug,
  getBrandsByCategory,
} from "@/lib/commerce/data/brands";
import { getProductsByCategoryAndBrand } from "@/lib/commerce/data/products";
import { routing } from "@/lib/i18n/routing";
import { BrandPageClient } from "@/features/category/brand-page-client";

interface BrandPageProps {
  params: Promise<{ locale: string; slug: string; brandSlug: string }>;
}

export async function generateStaticParams() {
  const brands = getAllBrands();
  return routing.locales.flatMap((locale) =>
    brands.flatMap((brand) =>
      brand.categorySlugs.map((slug) => ({
        locale,
        slug,
        brandSlug: brand.slug,
      }))
    )
  );
}

export async function generateMetadata({
  params,
}: BrandPageProps): Promise<Metadata> {
  const { locale, slug, brandSlug } = await params;
  const category = getCategoryPage(slug);
  const brand = getBrandBySlug(slug, brandSlug);
  if (!category || !brand) return {};

  const isAr = locale === "ar";
  const brandName = brand.name[isAr ? "ar" : "en"] ?? brand.name.ar;
  const catName = category.name[isAr ? "ar" : "en"] ?? category.name.ar;
  const description =
    brand.description?.[isAr ? "ar" : "en"] ??
    category.description[isAr ? "ar" : "en"];

  return {
    title: `${brandName} — ${catName} — One Zero Three`,
    description,
    openGraph: {
      title: `${brandName} — ${catName}`,
      description,
      images: [
        {
          url: brand.bannerImage ?? category.image,
          alt: brandName,
        },
      ],
    },
  };
}

export default function CategoryBrandPage({ params }: BrandPageProps) {
  return (
    <Suspense fallback={<BrandLoading />}>
      <CategoryBrandPageContent params={params} />
    </Suspense>
  );
}

async function CategoryBrandPageContent({ params }: BrandPageProps) {
  const { locale, slug, brandSlug } = await params;
  setRequestLocale(locale);

  const category = getCategoryPage(slug);
  const brand = getBrandBySlug(slug, brandSlug);
  if (!category || !brand) notFound();

  const siblingBrands = getBrandsByCategory(slug).filter(
    (b) => b.slug !== brand.slug
  );
  const products = getProductsByCategoryAndBrand(
    category.productCategorySlug ?? slug,
    brand.id
  );

  return (
    <BrandPageClient
      category={category}
      brand={brand}
      siblingBrands={siblingBrands}
      products={products}
      locale={locale}
    />
  );
}

function BrandLoading() {
  return (
    <div className="min-h-screen bg-canvas px-4 py-8 sm:px-6" aria-busy="true">
      <div className="mx-auto max-w-[var(--max-width-content)] animate-pulse space-y-6">
        <div className="h-10 w-44 rounded-xl bg-ink-disabled/20" />
        <div className="h-64 w-full rounded-2xl bg-ink-disabled/20" />
        <div className="h-48 w-full rounded-2xl bg-ink-disabled/10" />
      </div>
    </div>
  );
}
