"use client";
/**
 * ProductCard — reusable product grid card.
 * Shows image, name, price, stock state, and an add-to-cart action.
 *
 * The card deliberately avoids nesting a <button> inside a link: the image and
 * title are one navigation target, the add button is a sibling control.
 */

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Heart, ShoppingBag } from "@phosphor-icons/react";
import { cn } from "@/lib/utils/cn";
import { PriceTag } from "./price-tag";
import { useCart } from "@/store/cart";
import {
  isFavorite,
  onFavoritesChanged,
  toggleFavorite,
} from "@/store/favorites";
import type { Product } from "@/types/commerce";

interface ProductCardProps {
  product: Product;
  locale: string;
  href?: string;
  className?: string;
}

export function ProductCard({ product, locale, href, className }: ProductCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [loved, setLoved] = useState(false);

  useEffect(() => {
    const refresh = () => setLoved(isFavorite(product.id));
    refresh();
    return onFavoritesChanged(refresh);
  }, [product.id]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isAr = locale === "ar";
  const rawName = product.name[isAr ? "ar" : "en"] ?? product.name.ar;
  const name = product.id.startsWith("used-") ? rawName.replace(/\s+\d+\s*GB.*$/, "").trim() : rawName;

  const firstAvailableVariant = product.variants.find((v) => v.inStock);
  const canAdd = product.inStock && Boolean(firstAvailableVariant);
  const displayPrice = firstAvailableVariant?.price ?? product.price;

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function handleAdd() {
    if (!canAdd || !firstAvailableVariant) return;
    addItem({
      productId: product.id,
      variantId: firstAvailableVariant.id,
      quantity: 1,
      unitPrice: displayPrice,
      name: product.name,
      image: product.image,
      variantLabel: firstAvailableVariant.label,
    });
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  }

  const media = (
    <>
      <div className="relative aspect-[0.82] overflow-hidden bg-transparent">
        <Image
          src={product.image}
          alt={name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
        {product.isNew && (
          <span className="absolute start-2 top-2 rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-semibold text-white">
            {isAr ? "جديد" : "New"}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="line-clamp-2 min-h-[2.6em] text-base font-bold leading-snug text-ink-primary">
          {name}
        </h3>
        {firstAvailableVariant && product.variants.length > 1 && (
          <p className="text-xs text-ink-muted">
            {firstAvailableVariant.label[isAr ? "ar" : "en"] ??
              firstAvailableVariant.label.ar}
          </p>
        )}
      </div>
    </>
  );

  return (
    <article
      className={cn(
        "glass-surface group relative flex flex-col overflow-hidden rounded-2xl",
        "transition-shadow hover:shadow-[var(--shadow-glass-hover)]",
        className
      )}
    >
      {href ? (
        <Link
          href={href}
          className="flex flex-1 flex-col focus-visible:outline-offset-[-2px]"
          aria-label={isAr ? `عرض ${name}` : `View ${name}`}
        >
          {media}
        </Link>
      ) : (
        <div className="flex flex-1 flex-col">{media}</div>
      )}

      <button
        type="button"
        aria-pressed={loved}
        aria-label={
          loved
            ? isAr
              ? `إزالة ${name} من المفضلة`
              : `Remove ${name} from favorites`
            : isAr
              ? `إضافة ${name} للمفضلة`
              : `Add ${name} to favorites`
        }
        onClick={() =>
          setLoved(
            toggleFavorite({
              id: product.id,
              slug: product.slug,
              name: product.name,
              image: product.image,
              price: displayPrice,
            }),
          )
        }
        className="absolute end-2 top-2 z-10 flex h-10 w-10 items-center justify-center glass-surface-strong rounded-full"
      >
        <Heart
          size={18}
          weight={loved ? "fill" : "regular"}
          aria-hidden
          className={loved ? "text-error" : "text-ink-secondary"}
        />
      </button>

      <div className="flex items-center gap-2 px-3 pb-3">
        <div className="min-w-0 flex-1"><PriceTag price={displayPrice} size="md" locale={locale} /></div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!canAdd}
          aria-label={isAr ? `أضف ${name} إلى السلة` : `Add ${name} to cart`}
          className={cn(
            "flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition-all active:scale-[0.97]",
            added
              ? "bg-success text-white"
              : canAdd
                ? "bg-accent text-white hover:bg-accent-hover"
                : "cursor-not-allowed bg-ink-disabled/20 text-ink-muted"
          )}
        >
          {added ? (
            <>
              <Check size={15} weight="bold" aria-hidden />
              {isAr ? "أضيف للسلة" : "Added"}
            </>
          ) : (
            <>
              <ShoppingBag size={15} weight="fill" aria-hidden />
              {canAdd ? (isAr ? "أضف للسلة" : "Add to Cart") : (isAr ? "نفد" : "Out")} 
            </>
          )}
        </button>
      </div>
      {!canAdd && (
        <p className="px-3 pb-3 text-sm font-bold text-error">
          {isAr ? "نفد من المخزون" : "Out of stock"}
        </p>
      )}
    </article>
  );
}
