"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Heart } from "@phosphor-icons/react";
import { Link } from "@/lib/i18n/navigation";
import { formatMoney } from "@/lib/commerce/format";
import {
  listFavorites,
  onFavoritesChanged,
  toggleFavorite,
  type FavoriteProduct,
} from "@/store/favorites";

const cardCls =
  "glass-surface flex flex-col gap-3 rounded-2xl p-5";

/**
 * «المفضلة»: products the customer loved (heart on the product
 * card). Device-local snapshots — see src/store/favorites.ts.
 */
export function FavoritesSection({ locale }: { locale: string }) {
  const isAr = locale === "ar";
  const [items, setItems] = useState<FavoriteProduct[]>([]);

  useEffect(() => {
    const refresh = () => setItems(listFavorites());
    refresh();
    return onFavoritesChanged(refresh);
  }, []);

  return (
    <div className={cardCls}>
      <h2 className="flex items-center gap-2 text-sm font-bold text-ink-primary">
        <Heart size={16} aria-hidden />
        {isAr ? "المفضلة" : "Favorites"}
      </h2>
      {items.length === 0 ? (
        <p className="text-sm text-ink-secondary">
          {isAr
            ? "لسه ما عملتش لاف لأي منتج. اضغط القلب على أي منتج وهيظهر هنا."
            : "No favorites yet. Tap the heart on any product and it will show here."}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 rounded-xl bg-white/50 p-3"
            >
              <Link
                href={`/product/${item.slug}`}
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-transparent">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-contain"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-base font-bold text-ink-primary">
                    {(isAr ? item.name.ar : item.name.en).replace(/\s+\d+\s*GB.*$/, "")}
                  </span>
                  <span
                    className="block text-sm font-semibold tabular-nums text-ink-primary"
                    dir="ltr"
                  >
                    {formatMoney(item.price, locale)}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => toggleFavorite(item)}
                aria-label={
                  isAr
                    ? `إزالة ${item.name.ar} من المفضلة`
                    : `Remove ${item.name.en} from favorites`
                }
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-error"
              >
                <Heart size={20} weight="fill" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
