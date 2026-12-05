"use client";

import { useState } from "react";
import { useCart } from "@/store/cart";
import { formatMoney } from "@/lib/commerce/format";

export function CouponField({ locale }: { locale: string }) {
  const ar = locale === "ar";
  const { items, couponCode, couponDiscount, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const result = await applyCoupon(code);
    setPending(false);
    setMessage(result.ok ? (ar ? "تم تطبيق كوبون Demo بخصم تجريبي 10%." : "Demo coupon applied: 10% sample discount.") : result.code === "EMPTY_CART" ? (ar ? "أضف منتجًا إلى السلة أولًا." : "Add an item to your cart first.") : result.code === "NO_ELIGIBLE_ITEMS" ? (ar ? "لا توجد منتجات مؤهلة." : "No eligible products.") : (ar ? "الكود غير صحيح." : "That code is not valid."));
  }
  return <section className="rounded-xl border border-[var(--surface-card-border)] bg-canvas p-3" aria-label={ar ? "كوبون الخصم" : "Discount coupon"}>
    {couponCode ? <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-ink-primary">{ar ? "الكوبون" : "Coupon"} <b dir="ltr">{couponCode}</b><span className="ms-2 text-xs text-accent">−{formatMoney(couponDiscount, locale)}</span></p><button type="button" onClick={() => { removeCoupon(); setMessage(ar ? "تمت إزالة الكوبون." : "Coupon removed."); }} className="min-h-9 rounded-lg px-3 text-sm text-error underline underline-offset-2">{ar ? "إزالة" : "Remove"}</button></div> : <form onSubmit={submit} className="flex gap-2"><label htmlFor="coupon-code" className="sr-only">{ar ? "كود الخصم" : "Coupon code"}</label><input id="coupon-code" value={code} onChange={(event) => setCode(event.target.value)} disabled={pending || items.length === 0} dir="ltr" placeholder="ONE003" className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-interactive)] bg-card px-3 text-sm uppercase outline-none focus:border-accent"/><button disabled={pending || items.length === 0} className="min-h-11 rounded-lg bg-accent px-4 text-sm font-semibold text-white disabled:opacity-50">{pending ? (ar ? "جارٍ التحقق" : "Checking") : (ar ? "تطبيق" : "Apply")}</button></form>}
    {message && <p role="status" className="mt-2 text-xs text-ink-secondary">{message}</p>}
    <p className="mt-2 text-[11px] leading-4 text-ink-muted">{ar ? "كوبون وخصم تجريبيان فقط، وغير صالحين لطلب حقيقي." : "Sample coupon and discount only; not valid for a real order."}</p>
  </section>;
}
