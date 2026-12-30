import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { setRequestLocale } from "next-intl/server";
import { PRODUCTS } from "@/lib/commerce/data/products";
import { routing } from "@/lib/i18n/routing";
import { localeHref } from "@/lib/i18n/locale-href";
import { BRANDS } from "@/lib/commerce/data/brands";
import { USED_IPHONE_OFFER_PRODUCTS } from "@/features/offers/custom/used-iphones";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wan-zero-three.vercel.app";
import { ProductDetailClient } from "@/features/product/components/product-detail-client";
import {
  IS_SUPABASE_CATALOG,
  getSupabaseProductBySlug,
  listSupabaseRelatedProducts,
} from "@/lib/supabase/catalog-server";
import { getProductDescriptionBlocks } from "@/lib/supabase/content-server";
import { shortenMetaDescription } from "@/lib/seo/meta-description";


interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    (PRODUCTS.length ? PRODUCTS : [{ slug: "coming-soon" }]).map((product) => ({ locale, slug: product.slug }))
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = (IS_SUPABASE_CATALOG
    ? await getSupabaseProductBySlug(slug)
    : PRODUCTS.find((item) => item.slug === slug)) ?? USED_IPHONE_OFFER_PRODUCTS.find((item) => item.slug === slug);
  if (!product) return {};

  const isAr = locale === "ar";
  const name = product.name[isAr ? "ar" : "en"] ?? product.name.ar;
  const description =
    product.shortDescription[isAr ? "ar" : "en"] ??
    product.shortDescription.ar;

  const url = `${siteUrl}${localeHref(locale, `/product/${product.slug}`)}`;
  const metaDescription = shortenMetaDescription(
    `${description} — السعر ${product.price} جنيه في One Zero Three.`,
  );
  return {
    title: `${name} | السعر والمواصفات — One Zero Three`,
    description: metaDescription,
    alternates: {
      canonical: url,
      languages: {
        ar: `${siteUrl}/product/${product.slug}`,
        en: `${siteUrl}/en/product/${product.slug}`,
        "x-default": `${siteUrl}/product/${product.slug}`,
      },
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: name,
      description: metaDescription,
      url,
      siteName: "One Zero Three",
      locale: isAr ? "ar_EG" : "en_US",
      images: [{ url: product.image, alt: name }],
    },
    twitter: { card: "summary_large_image", title: name, description: metaDescription, images: [product.image] },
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
  // CATALOG_SOURCE=supabase: render per-request so dashboard edits show immediately.
  if (IS_SUPABASE_CATALOG) await connection();

  const product = (IS_SUPABASE_CATALOG
    ? await getSupabaseProductBySlug(slug)
    : PRODUCTS.find((item) => item.slug === slug)) ?? USED_IPHONE_OFFER_PRODUCTS.find((item) => item.slug === slug);
  if (!product) notFound();

  const related = IS_SUPABASE_CATALOG
    ? await listSupabaseRelatedProducts(product)
    : PRODUCTS.filter((item) => item.categorySlug === product.categorySlug && item.slug !== product.slug).slice(0, 3);
  // [] until migration 0019 is applied / blocks are filled in the dashboard.
  const descriptionBlocks = await getProductDescriptionBlocks(product.slug);
  const isAr = locale === "ar";
  const brand = BRANDS.find((b) => b.id === product.brandId);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name[isAr ? "ar" : "en"] ?? product.name.ar,
    description: product.shortDescription[isAr ? "ar" : "en"] ?? product.shortDescription.ar,
    image: [...new Set([product.image, ...(product.gallery ?? [])])].map((src) => src.startsWith("http") ? src : `${siteUrl}${src}`),
    sku: product.sku ?? product.id,
    ...(brand ? { brand: { "@type": "Brand", name: brand.name.en } } : {}),
    offers: {
      "@type": "Offer",
      url: `${siteUrl}${localeHref(locale, `/product/${product.slug}`)}`,
      priceCurrency: "EGP",
      price: product.price,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: { "@id": `${siteUrl}/#organization` },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "EG",
        returnPolicyCategory:
          "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 14,
      },
      // RN Express rates by governorate (shipping.ts): maxValue where
      // the area changes the price (Cairo/Giza centre vs outskirts,
      // Ain Sokhna inside Suez). North Sinai, Matrouh and New Valley
      // are omitted: the carrier stated no delivery window for them,
      // and none is invented here. No free shipping.
      shippingDetails: (
        [
          [["C"], 75, 2],
          [["GZ"], 80, 2],
          [["ALX", "KB", "DK", "GH", "SHR", "BH", "KFS", "MNF"], 95, 2],
          [["IS", "PTS", "DT"], 100, 2],
          [["SUZ"], 160, 4],
          [["FYM", "BNS", "MN"], 110, 3],
          [["AST", "SHG", "KN", "LX", "ASN"], 115, 3],
          [["BA", "JS"], 160, 4],
        ] as [string[], number, number][]
      ).flatMap(([regions, maxEgp, transitDays]) =>
        regions.map((addressRegion) => ({
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            currency: "EGP",
            maxValue: maxEgp,
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "EG",
            addressRegion,
          },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            transitTime: {
              "@type": "QuantitativeValue",
              maxValue: transitDays,
              unitCode: "DAY",
            },
          },
        })),
      ),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetailClient
      product={product}
      locale={locale}
        relatedProducts={related}
        descriptionBlocks={descriptionBlocks}
      />
    </>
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
