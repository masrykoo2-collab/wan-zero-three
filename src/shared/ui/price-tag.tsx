/**
 * PriceTag — renders an EGP price with optional discount.
 * Numbers always rendered dir="ltr" to prevent RTL corruption.
 * Currency label is localized: "ج.م" (Arabic) / "EGP" (English).
 */

import { cn } from "@/lib/utils/cn";
import { currencyLabel, formatPrice } from "@/lib/commerce/format";

interface PriceTagProps {
  price: number;
  compareAt?: number; // original price (before discount)
  locale?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  dark?: boolean;
}

function discountPct(price: number, compareAt: number): number {
  return Math.round(((compareAt - price) / compareAt) * 100);
}

const sizeMap = {
  sm: { price: "text-sm", compare: "text-xs", badge: "text-[10px]" },
  md: { price: "text-base", compare: "text-sm", badge: "text-xs" },
  lg: { price: "text-xl font-bold", compare: "text-sm", badge: "text-xs" },
  xl: { price: "text-2xl font-bold", compare: "text-base", badge: "text-sm" },
};

export function PriceTag({
  price,
  compareAt,
  locale = "ar",
  size = "md",
  className,
  dark = false,
}: PriceTagProps) {
  const hasDiscount = compareAt !== undefined && compareAt > price;
  const pct = hasDiscount ? discountPct(price, compareAt!) : 0;
  const sz = sizeMap[size];
  const label = currencyLabel(locale);

  return (
    <div className={cn("flex flex-wrap items-baseline gap-1.5", className)}>
      {/* Current price */}
      <span
        className={cn(
          sz.price,
          "font-semibold tabular-nums",
          dark ? "text-accent-dark" : "text-ink-primary"
        )}
        dir="ltr"
      >
        {formatPrice(price, locale)}{" "}
        <span className="font-normal opacity-75">{label}</span>
      </span>

      {/* Strike-through compare price */}
      {hasDiscount && (
        <span
          className={cn(sz.compare, "line-through tabular-nums text-ink-muted")}
          dir="ltr"
        >
          {formatPrice(compareAt!, locale)} {label}
        </span>
      )}

      {/* Discount badge */}
      {hasDiscount && pct > 0 && (
        <span
          className={cn(
            sz.badge,
            "rounded-md bg-error px-1.5 py-0.5 font-mono font-semibold text-white"
          )}
          dir="ltr"
        >
          -{pct}%
        </span>
      )}
    </div>
  );
}

/** Backwards-compatible alias used by client components. */
const fmtPrice = formatPrice;
export { fmtPrice };
