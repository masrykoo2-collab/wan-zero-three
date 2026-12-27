import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { setRequestLocale } from "next-intl/server";
import { BROWSE_CATEGORIES, CATEGORIES, getCategoryPage } from "@/lib/commerce/data/categories";
import { getProductsByCategory } from "@/lib/commerce/data/products";
import { routing } from "@/lib/i18n/routing";
import { localeHref } from "@/lib/i18n/locale-href";
import { CategoryClient } from "@/features/category/category-client";
import {
  IS_SUPABASE_CATALOG,
  listSupabaseProductsByCategory,
} from "@/lib/supabase/catalog-server";


interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  const slugs = new Set([
    ...BROWSE_CATEGORIES.map((category) => category.slug),
    ...CATEGORIES.map((category) => category.slug),
  ]);
  return routing.locales.flatMap((locale) =>
    Array.from(slugs, (slug) => ({ locale, slug }))
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const category = getCategoryPage(slug);
  if (!category) return {};

  const isAr = locale === "ar";
  const name = category.name[isAr ? "ar" : "en"] ?? category.name.ar;
  const description =
    category.description[isAr ? "ar" : "en"] ?? category.description.ar;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wan-zero-three.vercel.app";
  return {
    title: `${name} — One Zero Three`,
    description,
    alternates: {
      canonical: `${siteUrl}${localeHref(locale, `/category/${slug}`)}`,
      languages: { ar: `${siteUrl}/category/${slug}`, en: `${siteUrl}/en/category/${slug}` },
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: name,
      description,
      images: [{ url: category.image, alt: name }],
    },
  };
}

export default function CategoryPage({ params }: PageProps) {
  return (
    <Suspense fallback={<CategoryLoading />}>
      <CategoryPageContent params={params} />
    </Suspense>
  );
}

async function CategoryPageContent({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  // CATALOG_SOURCE=supabase: render per-request so dashboard edits show immediately.
  if (IS_SUPABASE_CATALOG) await connection();

  const category = getCategoryPage(slug);
  if (!category) notFound();

  const products = IS_SUPABASE_CATALOG
    ? await listSupabaseProductsByCategory(category.productCategorySlug ?? slug)
    : getProductsByCategory(category.productCategorySlug ?? slug);

  return (
    <CategoryClient
      category={category}
      products={products}
      locale={locale}
    />
  );
}

function CategoryLoading() {
  return (
    <div className="min-h-screen bg-canvas px-5 py-10" aria-busy="true">
      <div className="mx-auto max-w-4xl animate-pulse">
        <div className="h-4 w-28 rounded bg-ink-disabled/20" />
        <div className="mt-6 h-9 w-56 rounded bg-ink-disabled/20" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-ink-disabled/20" />
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="aspect-[3/4] rounded-2xl bg-ink-disabled/10" />
          ))}
        </div>
      </div>
    </div>
  );
}
