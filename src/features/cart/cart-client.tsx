"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Link } from "@/lib/i18n/navigation";
import {
  ShoppingBag,
  Trash,
  ArrowLeft,
  ShoppingCart,
  Truck,
} from "@phosphor-icons/react";
import { useCart, MAX_CART_QTY } from "@/store/cart";
import { QtyStepper, PriceTag } from "@/shared/ui";
import { formatMoney } from "@/lib/commerce/format";
import { localeHref } from "@/lib/i18n/locale-href";

interface CartClientProps {
  locale: string;
}

export function CartClient({ locale }: CartClientProps) {
  const router = useRouter();
  const { items, itemCount, subtotal, shipping, total, updateQty, removeItem } =
    useCart();

  const isAr = locale === "ar";

  if (itemCount === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas px-4 pb-32 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-ink-disabled/10">
          <ShoppingCart size={44} className="text-ink-muted" aria-hidden />
        </div>
        <div>
          <h1 className="text-xl font-bold text-ink-primary">
            {isAr ? "السلة فارغة" : "Your cart is empty"}
          </h1>
          <p className="mt-1 max-w-sm text-sm text-ink-secondary">
            {isAr
              ? "لم تضف أي منتجات بعد. تصفح فئات المتجر واختر ما يناسبك."
              : "You haven't added any products yet. Browse our categories and find what you need."}
          </p>
        </div>
        <div className="flex w-full max-w-xs flex-col gap-2">
          <Link
            href="/categories"
            className="flex min-h-[48px] items-center justify-center rounded-2xl bg-accent px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover active:scale-95"
          >
            {isAr ? "تصفح كل الفئات" : "Browse Categories"}
          </Link>
          <Link
            href="/category/smart-watches"
            className="flex min-h-[48px] items-center justify-center rounded-2xl border border-[var(--border-interactive)] bg-card px-4 py-3 text-sm font-semibold text-ink-primary active:scale-95"
          >
            {isAr ? "تصفح الساعات الذكية" : "Browse Smart Watches"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas pb-36 md:pb-16">
      {/* Header */}
      <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-[var(--surface-card-border)] glass px-4 py-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink-primary"
        >
          <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden />
          {isAr ? "رجوع" : "Back"}
        </button>
        <h1 className="text-base font-bold text-ink-primary">
          {isAr ? `السلة (${itemCount})` : `Cart (${itemCount})`}
        </h1>
      </div>

      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-6 lg:flex-row lg:gap-8">
        {/* Items list */}
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-accent/20 bg-accent/10 px-4 py-2.5 text-sm text-accent">
            <Truck size={16} aria-hidden />
            <span>
              {isAr
                ? "مصاريف الشحن حسب المحافظة والمنطقة وبتظهر في الإجمالي بعد اختيارهم في إتمام الطلب — ومفيش شحن مجاني"
                : "Shipping depends on your governorate and area and appears in the total at checkout — there is no free shipping"}
            </span>
          </div>

          {items.map((item) => {
            const name = item.name[isAr ? "ar" : "en"] ?? item.name.ar;
            const variantLabel =
              item.variantLabel?.[isAr ? "ar" : "en"] ?? item.variantLabel?.ar;
            const lineTotal = item.unitPrice * item.quantity;
            const lineKey = `${item.productId}-${item.variantId ?? ""}`;

            return (
              <div
                key={lineKey}
                className="flex gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-3"
              >
                {/* Image */}
                <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-canvas">
                  <Image
                    src={item.image}
                    alt={name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink-primary">
                    {name}
                  </p>
                  {variantLabel && (
                    <p className="text-xs text-ink-secondary">{variantLabel}</p>
                  )}
                  <PriceTag price={lineTotal} size="sm" locale={locale} />
                  {item.quantity > 1 && (
                    <p className="text-xs text-ink-muted" dir="auto">
                      {formatMoney(item.unitPrice, locale)} × {item.quantity}
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-1">
                    <QtyStepper
                      value={item.quantity}
                      max={MAX_CART_QTY}
                      locale={locale}
                      onChange={(qty) =>
                        updateQty(item.productId, item.variantId, qty)
                      }
                      size="sm"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.variantId)}
                      aria-label={
                        isAr ? `حذف ${name} من السلة` : `Remove ${name} from cart`
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-lg text-error transition-colors hover:bg-error/10"
                    >
                      <Trash size={16} aria-hidden />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary sidebar */}
        <div className="w-full flex-shrink-0 lg:w-72">
          <div className="sticky top-20 flex flex-col gap-4 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
            <h2 className="text-base font-bold text-ink-primary">
              {isAr ? "ملخص الطلب" : "Order Summary"}
            </h2>

            <div className="flex flex-col gap-2.5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-ink-secondary">
                  {isAr ? "المنتجات" : "Subtotal"}
                </span>
                <span className="text-end font-medium tabular-nums text-ink-primary" dir="ltr">
                  {formatMoney(subtotal, locale)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-secondary">
                  {isAr ? "الشحن" : "Shipping"}
                </span>
                <span className="text-end text-xs font-medium text-ink-secondary">
                  {shipping === null
                    ? isAr
                      ? "يُحسب في إتمام الطلب"
                      : "Calculated at checkout"
                    : formatMoney(shipping, locale)}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-t border-[var(--surface-card-border)] pt-2.5">
                <span className="font-bold text-ink-primary">
                  {shipping === null
                    ? isAr
                      ? "الإجمالي قبل الشحن"
                      : "Total before shipping"
                    : isAr
                      ? "الإجمالي"
                      : "Total"}
                </span>
                <span className="text-end font-bold tabular-nums text-ink-primary" dir="ltr">
                  {formatMoney(total, locale)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push(localeHref(locale, "/checkout"))}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-accent py-3.5 text-sm font-semibold text-white transition-all hover:bg-accent-hover active:scale-[.98]"
            >
              <ShoppingBag size={18} weight="fill" aria-hidden />
              {isAr ? "متابعة الطلب" : "Proceed to Checkout"}
            </button>

            <Link
              href="/categories"
              className="text-center text-xs text-accent underline underline-offset-2"
            >
              {isAr ? "متابعة التسوق" : "Continue Shopping"}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-[72px] z-20 border-t border-[var(--surface-card-border)] bg-canvas/90 px-4 py-3 backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between gap-3">
          <span className="text-center">
            <span className="block font-bold tabular-nums text-ink-primary" dir="ltr">
              {formatMoney(total, locale)}
            </span>
            {shipping === null ? (
              <span className="block text-[11px] text-ink-muted">
                {isAr ? "قبل الشحن" : "before shipping"}
              </span>
            ) : null}
          </span>
          <button
            type="button"
            onClick={() => router.push(localeHref(locale, "/checkout"))}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-accent py-3.5 text-sm font-semibold text-white transition-all active:scale-[.98]"
          >
            {isAr ? "متابعة الطلب" : "Proceed to Checkout"}
          </button>
        </div>
      </div>
    </div>
  );
}
