import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { PRODUCTS } from "@/lib/commerce/data/products";
import {
  getCatalogProductBySlug,
  getRelatedCatalogProducts,
} from "@/lib/backend/catalog-service";
import { routing } from "@/lib/i18n/routing";
import { ProductDetailClient } from "@/features/product/components/product-detail-client";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PRODUCTS.map((product) => ({ locale, slug: product.slug }))
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getCatalogProductBySlug(slug);
  if (!product) return {};

  const isAr = locale === "ar";
  const name = product.name[isAr ? "ar" : "en"] ?? product.name.ar;
  const description =
    product.shortDescription[isAr ? "ar" : "en"] ??
    product.shortDescription.ar;

  return {
    title: `${name} — One Zero Three`,
    description,
    openGraph: {
      title: name,
      description,
      images: [{ url: product.image, alt: name }],
    },
  };
}

export default function ProductPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ProductLoading />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}

async function ProductPageContent({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const product = await getCatalogProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedCatalogProducts(product, 3);

  return (
    <ProductDetailClient
      product={product}
      locale={locale}
      relatedProducts={related}
    />
  );
}

function ProductLoading() {
  return (
    <div className="min-h-screen bg-canvas px-5 py-8" aria-busy="true">
      <div className="mx-auto grid max-w-5xl animate-pulse gap-8 md:grid-cols-2">
        <div className="aspect-square rounded-3xl bg-ink-disabled/10" />
        <div className="flex flex-col gap-4 py-4">
          <div className="h-4 w-32 rounded bg-ink-disabled/20" />
          <div className="h-10 w-3/4 rounded bg-ink-disabled/20" />
          <div className="h-6 w-28 rounded bg-ink-disabled/20" />
          <div className="mt-8 h-12 w-full rounded-2xl bg-ink-disabled/20" />
        </div>
      </div>
    </div>
  );
}
