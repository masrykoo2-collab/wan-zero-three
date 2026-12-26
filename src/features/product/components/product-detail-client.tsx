"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  ArrowLeft,
  CheckCircle,
  XCircle,
  ShoppingCart,
  HardDrive,
  BatteryFull,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils/cn";
import { useCart } from "@/store/cart";
import { localeHref } from "@/lib/i18n/locale-href";
import { ProductGallery } from "@/features/product/components/product-gallery";
import { YouTubeReviewBanner } from "@/features/product/components/youtube-review-banner";
import { VariantSelector } from "@/features/product/components/variant-selector";
import { SpecGrid } from "@/features/product/components/spec-grid";
import { CompatChip, PriceTag, ProductCard, QtyStepper } from "@/shared/ui";
import { Link } from "@/lib/i18n/navigation";
import type { Product, ProductVariant } from "@/types/commerce";
import type { ProductDescriptionBlock } from "@/lib/supabase/content-server";

interface ProductDetailClientProps {
  product: Product;
  locale: string;
  relatedProducts?: Product[];
  /** Dashboard blocks: sort 1 = features, sort 2 = specifications; empty = hidden. */
  descriptionBlocks?: ProductDescriptionBlock[];
}

export function ProductDetailClient({
  product,
  locale,
  relatedProducts = [],
  descriptionBlocks = [],
}: ProductDetailClientProps) {
  const { addItem, itemCount } = useCart();
  const router = useRouter();
  const isAr = locale === "ar";

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants.find((v) => v.inStock) ?? product.variants[0] ?? null
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimer.current) clearTimeout(addedTimer.current);
    };
  }, []);

  const rawName = product.name[isAr ? "ar" : "en"] ?? product.name.ar;
  const isUsedIphone = product.id.startsWith("used-");
  const name = isUsedIphone ? rawName.replace(/\s+\d+\s*GB.*$/, "").trim() : rawName;
  const usedStorage = product.specs?.["المساحة"]?.ar.replace(/[^0-9]/g, "");
  const usedBattery = product.specs?.["نسبة البطارية"]?.ar;
  const shortDesc =
    product.shortDescription[isAr ? "ar" : "en"] ?? product.shortDescription.ar;
  const longDesc =
    product.longDescription[isAr ? "ar" : "en"] ?? product.longDescription.ar;
  const displayPrice = selectedVariant?.price ?? product.price;
  const inStock = Boolean(selectedVariant?.inStock ?? product.inStock);
  const gallery = [...new Set([product.image, ...(product.gallery ?? [])])];
  // Every product shows features + specifications with a design image:
  // defaults are parsed from the product's own real description/specs/
  // gallery (nothing invented); dashboard blocks override per field.
  const splitDesc = (text: string) => {
    const f = text.search(/أهم المميزات|المميزات والمواصفات|(^|\s)المميزات(\s|:)/);
    const sp = text.search(/(^|\s)المواصفات(\s|:)/);
    return {
      basic: (f > 0 ? text.slice(0, f) : text).trim(),
      features: f >= 0 ? text.slice(f, sp > f ? sp : undefined).replace(/^.*?المميزات( والمواصفات)?\s*:?\s*/, "").trim() : "",
      specs: sp >= 0 ? text.slice(sp).replace(/^\s*المواصفات\s*:?\s*/, "").trim() : "",
    };
  };
  const parsed = splitDesc(longDesc || shortDesc || "");
  const basicDesc = parsed.basic || shortDesc || name;
  const specText = product.specs
    ? Object.entries(product.specs).map(([k, v]) => `${k}: ${isAr ? v.ar : v.en ?? v.ar}`).join("\n")
    : "";
  const defaults = [
    { sortOrder: 1, text: parsed.features || shortDesc || basicDesc, image: gallery[1] ?? gallery[0] ?? "" },
    { sortOrder: 2, text: parsed.specs || specText || [name, product.sku ? `SKU: ${product.sku}` : ""].filter(Boolean).join("\n"), image: gallery[2] ?? gallery[1] ?? gallery[0] ?? "" },
  ];
  const visibleBlocks = defaults.map((d) => {
    const block = descriptionBlocks.find((b) => b.sortOrder === d.sortOrder);
    const dashText = block ? ((isAr ? block.body.ar : block.body.en)?.trim() || (isAr ? block.body.en : block.body.ar)?.trim() || "") : "";
    return {
      sortOrder: d.sortOrder,
      title: d.sortOrder === 1 ? (isAr ? "المميزات" : "Features") : (isAr ? "المواصفات" : "Specifications"),
      text: dashText || d.text,
      image: block?.imageUrl?.trim() || d.image,
    };
  }).filter((block) => block.text || block.image);
  // Optional third design block (sort 3 = الاستخدامات), shown between
  // features and specifications only when the dashboard provides it.
  const third = descriptionBlocks.find((b) => b.sortOrder === 3);
  if (third && (third.body.ar?.trim() || third.body.en?.trim() || third.imageUrl?.trim())) {
    visibleBlocks.splice(1, 0, {
      sortOrder: 3,
      title: isAr ? "الاستخدامات" : "Uses",
      text: ((isAr ? third.body.ar : third.body.en)?.trim() || (isAr ? third.body.en : third.body.ar)?.trim() || ""),
      image: third.imageUrl?.trim() || "",
    });
  }

  function addSelection() {
    if (!inStock) return;
    addItem({
      productId: product.id,
      variantId: selectedVariant?.id,
      quantity,
      unitPrice: displayPrice,
      name: product.name,
      image: product.image,
      variantLabel: selectedVariant?.label,
    });
    setAdded(true);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 2200);
  }

  function orderNow() {
    if (!inStock) return;
    addSelection();
    router.push(localeHref(locale, "/checkout"));
  }

  const addLabel = added
    ? isAr
      ? "✓ أضيف للسلة"
      : "✓ Added"
    : isAr
      ? "أضف إلى السلة"
      : "Add to Cart";

  return (
    <div className="min-h-screen bg-canvas pb-40 md:pb-16">
      {/* Top bar */}
      <div className="glass border-b border-[var(--surface-card-border)] px-4 py-3 md:sticky md:top-0 md:z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Link
            href={`/category/${product.categorySlug}`}
            className="flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink-primary"
          >
            <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden />
            {isAr ? "رجوع للفئة" : "Back to category"}
          </Link>

          <Link
            href="/cart"
            aria-label={isAr ? `السلة (${itemCount})` : `Cart (${itemCount})`}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--surface-card-border)] bg-card text-ink-primary"
          >
            <ShoppingCart size={20} aria-hidden />
            {itemCount > 0 && (
              <span
                className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[9px] font-bold text-white"
                dir="ltr"
              >
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid min-w-0 gap-8 md:grid-cols-[55fr_45fr]">
          {/* Gallery */}
          <ProductGallery images={gallery} alt={name} locale={locale} />

          {/* Info panel */}
          <div className="flex min-w-0 flex-col gap-5">
            {/* Name + badges */}
            <div className="flex flex-col gap-2">
              {product.isNew && (
                <span className="inline-flex w-fit items-center rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-white">
                  {isAr ? "جديد" : "New"}
                </span>
              )}
              <h1 className="text-2xl font-bold leading-snug text-ink-primary sm:text-3xl">
                {name}
              </h1>
              <p className="text-sm text-ink-secondary">{shortDesc}</p>
              {product.sku && (
                <p className="text-xs text-ink-muted">
                  <span className="me-1">{isAr ? "رقم الموديل:" : "SKU:"}</span>
                  <bdi dir="ltr" className="font-mono">
                    {product.sku}
                  </bdi>
                </p>
              )}
            </div>

            {/* Price */}
            <div className="flex flex-wrap items-center gap-2">
              <PriceTag price={displayPrice} size="xl" locale={locale} />
              {isUsedIphone && usedStorage && (
                <span className="inline-flex items-center gap-1 rounded-full border border-accent bg-accent/10 px-2.5 py-1 text-sm font-extrabold text-accent" dir="ltr">
                  <HardDrive size={16} aria-hidden /> {usedStorage}GB
                </span>
              )}
              {isUsedIphone && usedBattery && (
                <span className="inline-flex items-center gap-1 rounded-full border border-accent bg-accent/10 px-2.5 py-1 text-sm font-extrabold text-accent" dir="ltr">
                  <BatteryFull size={16} aria-hidden /> {usedBattery}
                </span>
              )}
            </div>

            {/* Stock status */}
            <div className="flex items-center gap-1.5">
              {inStock ? (
                <>
                  <CheckCircle size={16} weight="fill" className="text-success" aria-hidden />
                  <span className="text-sm font-medium text-success">
                    {isAr ? "متوفر في المخزون" : "In Stock"}
                  </span>
                </>
              ) : (
                <>
                  <XCircle size={16} weight="fill" className="text-error" aria-hidden />
                  <span className="text-sm font-medium text-error">
                    {isAr ? "نفذت الكمية" : "Out of Stock"}
                  </span>
                </>
              )}
            </div>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-ink-primary">
                  {isAr ? "الخيارات المتاحة" : "Available Options"}
                </span>
                <VariantSelector
                  variants={product.variants}
                  locale={locale}
                  onSelect={(variant) => {
                    setSelectedVariant(variant);
                    setQuantity(1);
                  }}
                />
                {selectedVariant && product.variants.length > 1 && (
                  <p className="text-xs text-ink-secondary">
                    {selectedVariant.label[isAr ? "ar" : "en"] ??
                      selectedVariant.label.ar}
                  </p>
                )}
              </div>
            )}

            {/* Compatibility */}
            {product.compatibility.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-ink-primary">
                  {isAr ? "التوافق" : "Compatibility"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {product.compatibility.map((tag) => (
                    <CompatChip key={tag} tag={tag} locale={locale} />
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card px-4 py-3">
              <span className="text-sm font-semibold text-ink-primary">
                {isAr ? "الكمية" : "Quantity"}
              </span>
              <QtyStepper
                value={quantity}
                onChange={setQuantity}
                locale={locale}
                size="md"
              />
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={addSelection}
                disabled={!inStock}
                className={cn(
                  "flex min-h-[52px] items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-semibold transition-all active:scale-[.98]",
                  inStock
                    ? added
                      ? "bg-success text-white"
                      : "bg-accent text-white hover:bg-accent-hover"
                    : "cursor-not-allowed bg-ink-disabled/20 text-ink-muted"
                )}
              >
                <ShoppingBag size={20} weight="fill" aria-hidden />
                {inStock ? addLabel : isAr ? "غير متوفر حالياً" : "Currently unavailable"}
              </button>
              <button
                type="button"
                onClick={orderNow}
                disabled={!inStock}
                className={cn(
                  "flex min-h-[52px] items-center justify-center rounded-2xl border-2 border-accent py-3.5 text-base font-semibold text-accent transition-all hover:bg-accent/5 active:scale-[.98]",
                  !inStock && "cursor-not-allowed opacity-40"
                )}
              >
                {isAr ? "اطلب الآن" : "Order Now"}
              </button>
            </div>

            {/* Long description */}
            <div className="rounded-2xl border border-[var(--surface-card-border)] bg-card p-4">
              <h2 className="mb-2 text-sm font-semibold text-ink-primary">
                {isAr ? "عن المنتج" : "About this product"}
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink-secondary">{basicDesc}</p>
            </div>

            {/* Specs */}
            {product.specs && Object.keys(product.specs).length > 0 && (
              <div className="flex flex-col gap-2">
                <h2 className="text-sm font-semibold text-ink-primary">
                  {isAr ? "المواصفات الفنية" : "Technical Specs"}
                </h2>
                <SpecGrid specs={product.specs} locale={locale} />
              </div>
            )}

            <YouTubeReviewBanner
              videoUrl={product.youtubeVideoUrl}
              coverImage={product.reviewCoverImage}
              fallbackImage={product.image}
              productName={name}
              locale={locale}
            />
          </div>
        </div>

        {/* المميزات (sort 1) then المواصفات (sort 2): under the
            explanation video, before related. Text, then square image. */}
        {visibleBlocks.length > 0 && (
          <div className="mt-4 flex flex-col gap-8">
            {visibleBlocks.map((block) => (
              <section key={block.sortOrder} aria-label={block.title}>
                <h2 className="mb-2 text-base font-bold text-ink-primary">
                  {block.title}
                </h2>
                {block.text && (
                  <p className="mb-3 whitespace-pre-line text-sm leading-relaxed text-ink-secondary">{block.text}</p>
                )}
                {block.image && (
                  <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[var(--surface-card-border)] bg-white shadow-[var(--shadow-card)]">
                    <Image
                      src={block.image}
                      alt={`${name} — ${block.title}`}
                      fill
                      sizes="(max-width: 640px) 100vw, 1152px"
                      className="object-contain"
                    />
                  </div>
                )}
              </section>
            ))}
          </div>
        )}

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <div className="mb-4 flex items-end justify-between gap-3">
              <h2 className="text-lg font-bold text-ink-primary">
                {isAr ? "منتجات مشابهة" : "Related Products"}
              </h2>
              <Link
                href={`/category/${product.categorySlug}`}
                className="text-sm font-medium text-accent hover:text-accent-hover"
              >
                {isAr ? "عرض الكل" : "View all"}
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {relatedProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  locale={locale}
                  href={localeHref(locale, `/product/${p.slug}`)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-[72px] z-20 border-t border-[var(--surface-card-border)] bg-canvas/90 px-4 py-3 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <PriceTag price={displayPrice} size="sm" locale={locale} />
          </div>
          <button
            type="button"
            onClick={addSelection}
            disabled={!inStock}
            className={cn(
              "flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl px-3 text-sm font-semibold transition-all active:scale-[.98]",
              inStock
                ? added
                  ? "bg-success text-white"
                  : "bg-accent text-white hover:bg-accent-hover"
                : "cursor-not-allowed bg-ink-disabled/20 text-ink-muted"
            )}
          >
            <ShoppingBag size={18} weight="fill" aria-hidden />
            {inStock ? addLabel : isAr ? "غير متوفر" : "Unavailable"}
          </button>
        </div>
      </div>
    </div>
  );
}
