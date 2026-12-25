"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  User,
  Warning,
  CreditCard,
  Truck,
  CheckCircle,
  Wallet,
  WhatsappLogo,
  Package,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils/cn";
import { useCart } from "@/store/cart";
import { formatMoney } from "@/lib/commerce/format";
import {
  createOrderReference,
  mapCartItemsToOrderLines,
  savePendingOrder,
  type PendingOrder,
} from "@/lib/commerce/orders";
import { IS_WHATSAPP_CONFIGURED } from "@/lib/commerce/config";
import { IS_DB_CHECKOUT, IS_RECORD_CHECKOUT } from "@/lib/supabase/env";
import { placeOrderAction } from "./actions";
import { localeHref } from "@/lib/i18n/locale-href";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  walletDiscountPreview,
  walletErrorMessage,
} from "@/lib/commerce/wallet";
import { Link } from "@/lib/i18n/navigation";
import {
  EGYPT_GOVERNORATES,
  areasForGovernorate,
} from "@/features/account/egypt-locations";
import {
  quoteShipping,
  shippingDeliveryLabel,
} from "@/lib/commerce/shipping";
import { buildCheckoutPrefill, hasPrefill } from "./checkout-prefill";

// ── Form shape ─────────────────────────────────────────────────────────────

interface CheckoutForm {
  fullName: string;
  phone: string;
  altPhone: string;
  governorate: string;
  city: string;
  address: string;
  notes: string;
}

type FieldKey = keyof CheckoutForm;
type FieldState = "idle" | "valid" | "error";

const REQUIRED_FIELDS: FieldKey[] = [
  "fullName",
  "phone",
  "governorate",
  "city",
  "address",
];

function validatePhone(val: string): boolean {
  return /^01[0125]\d{8}$/.test(val.replace(/[\s-]/g, ""));
}

function getFieldError(key: FieldKey, val: string, isAr: boolean): string {
  switch (key) {
    case "fullName":
      if (!val.trim()) return isAr ? "الاسم مطلوب" : "Name is required";
      if (val.trim().length < 3) return isAr ? "الاسم قصير جداً" : "Name is too short";
      return "";
    case "phone":
      if (!val.trim()) return isAr ? "رقم الهاتف مطلوب" : "Phone number is required";
      if (!validatePhone(val))
        return isAr
          ? "رقم هاتف مصري غير صحيح (01xxxxxxxxx)"
          : "Invalid Egyptian phone (01xxxxxxxxx)";
      return "";
    case "altPhone":
      if (val && !validatePhone(val))
        return isAr ? "رقم هاتف غير صحيح" : "Invalid phone number";
      return "";
    case "governorate":
      if (!val) return isAr ? "اختر المحافظة" : "Select a governorate";
      return "";
    case "city":
      if (!val.trim()) return isAr ? "اختر المنطقة" : "Select an area";
      return "";
    case "address":
      if (!val.trim()) return isAr ? "العنوان مطلوب" : "Address is required";
      if (val.trim().length < 10)
        return isAr
          ? "العنوان قصير جداً، اكتب عنواناً مفصلاً"
          : "Address is too short, please add more detail";
      return "";
    default:
      return "";
  }
}

/** Order-summary thumbnail: a designed placeholder replaces a missing or
 *  failed product image, so the browser broken-image icon never shows. */
export function CheckoutItemThumb({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!src.trim() || failed) {
    return (
      <div
        data-testid="checkout-item-placeholder"
        role="img"
        aria-label={alt}
        className="flex h-full w-full items-center justify-center bg-[linear-gradient(145deg,rgba(15,118,110,0.16),rgba(255,255,255,0.65)_55%,rgba(100,116,139,0.14))] text-accent"
      >
        <Package size={22} weight="duotone" aria-hidden />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="48px"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

// ── Field wrapper (module scope so inputs keep their identity) ─────────────

function Field({
  id,
  label,
  required = false,
  state,
  error,
  successText,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  state: FieldState;
  error: string;
  successText: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-ink-primary">
        {label}
        {required && (
          <span className="ms-0.5 text-error" aria-hidden>
            *
          </span>
        )}
      </label>
      {children}
      {state === "error" && error && (
        <p id={`${id}-error`} className="flex items-center gap-1 text-xs text-error" role="alert">
          <Warning size={12} aria-hidden />
          {error}
        </p>
      )}
      {state === "valid" && (
        <p className="flex items-center gap-1 text-xs text-success">
          <CheckCircle size={12} weight="fill" aria-hidden />
          {successText}
        </p>
      )}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

interface CheckoutClientProps {
  locale: string;
}

export function CheckoutClient({ locale }: CheckoutClientProps) {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const isAr = locale === "ar";

  const [form, setForm] = useState<CheckoutForm>({
    fullName: "",
    phone: "",
    altPhone: "",
    governorate: "",
    city: "",
    address: "",
    notes: "",
  });
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // Wallet option: null hides it (guest, or wallet tables not applied
  // yet); a number is the signed-in customer's balance (0 = empty).
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [useWallet, setUseWallet] = useState(false);
  // Default-address prefill (signed-in only). Editing the form never
  // changes the saved default unless the explicit checkbox is ticked.
  const [signedIn, setSignedIn] = useState(false);
  const [prefilled, setPrefilled] = useState(false);
  const [saveAsDefault, setSaveAsDefault] = useState(false);
  const [defaultAddressId, setDefaultAddressId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    let cancelled = false;
    void (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session || cancelled) return;
      setSignedIn(true);
      const userId = session.user.id;
      const metadata = (session.user.user_metadata ?? {}) as Record<
        string,
        unknown
      >;
      const metaText = (key: string) =>
        typeof metadata[key] === "string" ? (metadata[key] as string) : null;
      const [wallet, profile, addresses] = await Promise.all([
        supabase.from("customer_wallets").select("balance_egp").maybeSingle(),
        supabase
          .from("profiles")
          .select("full_name,phone,governorate,area")
          .eq("id", userId)
          .maybeSingle(),
        supabase
          .from("customer_addresses")
          .select(
            "id,full_name,phone,alt_phone,governorate_code,city,address_line1,is_default",
          )
          .eq("customer_id", userId)
          .order("is_default", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(5),
      ]);
      if (cancelled) return;
      if (!wallet.error) {
        setWalletBalance(Number(wallet.data?.balance_egp ?? 0));
      }
      const defaultAddress =
        (addresses.data ?? []).find((a) => a.is_default) ?? null;
      if (defaultAddress) setDefaultAddressId(defaultAddress.id);
      const prefill = buildCheckoutPrefill({
        profile: {
          fullName:
            profile.data?.full_name ?? metaText("full_name") ?? metaText("name"),
          phone: profile.data?.phone ?? metaText("phone"),
          governorate: profile.data?.governorate ?? metaText("governorate"),
          area: profile.data?.area ?? metaText("area"),
        },
        address: defaultAddress
          ? {
              fullName: defaultAddress.full_name,
              phone: defaultAddress.phone,
              altPhone: defaultAddress.alt_phone,
              governorateCode: defaultAddress.governorate_code,
              city: defaultAddress.city,
              addressLine1: defaultAddress.address_line1,
            }
          : null,
      });
      if (!hasPrefill(prefill)) return;
      setPrefilled(true);
      // Fill only fields the customer has not typed in yet.
      setForm((f) => ({
        fullName: f.fullName || prefill.fullName,
        phone: f.phone || prefill.phone,
        altPhone: f.altPhone || prefill.altPhone,
        governorate: f.governorate || prefill.governorate,
        city: f.city || prefill.city,
        address: f.address || prefill.address,
        notes: f.notes,
      }));
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Shipping shows as soon as governorate + area are chosen and the
  // total follows it (RN Express rates by governorate/area, no free
  // shipping — shipping.ts). costEgp is null until priced.
  const shippingQuote = quoteShipping({
    governorate: form.governorate,
    area: form.city,
  });
  const shippingCost = shippingQuote.costEgp;
  const shippingUnavailable = shippingQuote.status === "unavailable";
  const orderTotal = subtotal + (shippingCost ?? 0);
  const areas = areasForGovernorate(form.governorate);

  const expectedWalletDiscount =
    walletBalance === null
      ? 0
      : walletDiscountPreview(walletBalance, subtotal, shippingCost ?? 0);

  const getState = useCallback(
    (key: FieldKey): FieldState => {
      if (!touched[key] || !form[key].trim()) return "idle";
      return getFieldError(key, form[key], isAr) ? "error" : "valid";
    },
    [form, touched, isAr]
  );

  const getError = useCallback(
    (key: FieldKey): string => {
      if (!touched[key]) return "";
      return getFieldError(key, form[key], isAr);
    },
    [form, touched, isAr]
  );

  function update(key: FieldKey, val: string) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  function updateGovernorate(governorate: string) {
    setForm((f) => ({
      ...f,
      governorate,
      // The area list depends on the governorate; a stale area from
      // another governorate must not survive the change.
      city: areasForGovernorate(governorate).includes(f.city) ? f.city : "",
    }));
  }

  /** Explicit opt-in only: save this form as the default address. */
  async function saveDefaultAddress(): Promise<boolean> {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return false;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return false;
    const row = {
      customer_id: session.user.id,
      full_name: form.fullName.trim(),
      phone: form.phone.replace(/[\s-]/g, ""),
      alt_phone: form.altPhone.trim() || null,
      governorate_code: form.governorate,
      city: form.city,
      address_line1: form.address.trim(),
      is_default: true,
    };
    if (defaultAddressId) {
      const { error } = await supabase
        .from("customer_addresses")
        .update(row)
        .eq("id", defaultAddressId)
        .eq("customer_id", session.user.id);
      return !error;
    }
    await supabase
      .from("customer_addresses")
      .update({ is_default: false })
      .eq("customer_id", session.user.id);
    const { error } = await supabase.from("customer_addresses").insert(row);
    return !error;
  }

  function blur(key: FieldKey) {
    setTouched((t) => ({ ...t, [key]: true }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(Object.fromEntries(REQUIRED_FIELDS.map((k) => [k, true])));

    const hasErrors = REQUIRED_FIELDS.some((k) =>
      getFieldError(k, form[k], isAr)
    );
    if (hasErrors || items.length === 0) return;
    if (shippingCost === null) {
      // No rate for this governorate: block instead of guessing one.
      setSubmitError(
        isAr
          ? "هيتم تأكيد مصاريف الشحن لمحافظتك قبل إتمام الطلب. كلمنا واتساب لإتمام طلبك."
          : "Shipping for your governorate will be confirmed before completing the order. Message us on WhatsApp to finish your order.",
      );
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    if (saveAsDefault && signedIn) {
      const saved = await saveDefaultAddress();
      if (!saved) {
        setSubmitting(false);
        setSubmitError(
          isAr
            ? "تعذر حفظ العنوان الافتراضي. شيل علامة الحفظ وحاول تاني، أو راجع بياناتك."
            : "Could not save the default address. Untick the save option and try again.",
        );
        return;
      }
    }

    // Phase 5 DB checkout: save server-side first (prices/shipping
    // recomputed there), clear the cart only after a saved order.
    // Any failure keeps the cart and form exactly as they are.
    if (IS_DB_CHECKOUT || IS_RECORD_CHECKOUT || useWallet) {
      const KEY = "ozt_checkout_idempotency_key";
      let idempotencyKey = "";
      try {
        idempotencyKey = window.sessionStorage.getItem(KEY) ?? "";
        if (!idempotencyKey) {
          idempotencyKey = crypto.randomUUID();
          window.sessionStorage.setItem(KEY, idempotencyKey);
        }
      } catch {
        idempotencyKey = crypto.randomUUID();
      }
      const result = await placeOrderAction({
        idempotencyKey,
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
        customer: {
          fullName: form.fullName.trim(),
          phone: form.phone,
          altPhone: form.altPhone.trim() || undefined,
          governorate: form.governorate,
          city: form.city.trim(),
          address: form.address.trim(),
          notes: form.notes.trim().slice(0, 500) || undefined,
        },
        locale: isAr ? "ar" : "en",
        useWallet,
      });
      if (!result.ok && useWallet) {
        // Wallet failure never falls back to WhatsApp/legacy: the
        // customer chose to spend wallet money, so show the error and
        // keep the cart exactly as it is.
        setSubmitting(false);
        setSubmitError(walletErrorMessage(result.code, isAr));
        return;
      }
      if (!result.ok && result.code === "SHIPPING_UNAVAILABLE") {
        setSubmitting(false);
        setSubmitError(
          isAr
            ? "هيتم تأكيد مصاريف الشحن لمحافظتك قبل إتمام الطلب. كلمنا واتساب لإتمام طلبك."
            : "Shipping for your governorate will be confirmed before completing the order. Message us on WhatsApp to finish your order.",
        );
        return;
      }
      if (!result.ok && IS_RECORD_CHECKOUT) {
        // Record-only mode: saving failed for any reason — fall through
        // to the legacy WhatsApp flow below so buying never breaks.
      } else if (!result.ok) {
        setSubmitting(false);
        setSubmitError(
          result.code === "OUT_OF_STOCK"
            ? isAr
              ? "أحد المنتجات نفد من المخزون. راجع سلتك وحاول مرة أخرى."
              : "One of the items is out of stock. Review your cart and try again."
            : isAr
              ? "تعذر حفظ الطلب. سلتك كما هي — حاول مرة أخرى."
              : "Could not save the order. Your cart is untouched — please try again.",
        );
        return;
      }
      if (result.ok) {
      const savedOrder: PendingOrder = {
        referenceId: result.referenceId,
        createdAt: new Date().toISOString(),
        locale: isAr ? "ar" : "en",
        customer: {
          fullName: form.fullName.trim(),
          phone: form.phone.replace(/[\s-]/g, ""),
          altPhone: form.altPhone.trim() || undefined,
          governorate: form.governorate,
          city: form.city.trim(),
          address: form.address.trim(),
          notes: form.notes.trim().slice(0, 500) || undefined,
        },
        items: mapCartItemsToOrderLines(items),
        subtotal: result.subtotal,
        shipping: result.shipping,
        walletDiscount: result.walletDiscount,
        total: result.total,
        whatsappUrl: result.whatsappUrl,
      };
      savePendingOrder(savedOrder);
      try {
        window.sessionStorage.removeItem(KEY);
      } catch {
        // ignore
      }
      clearCart();
      router.push(
        localeHref(
          locale,
          `/order/success?ref=${encodeURIComponent(result.referenceId)}`,
        ),
      );
      return;
      }
    }

    const referenceId = createOrderReference();
    const order: PendingOrder = {
      referenceId,
      createdAt: new Date().toISOString(),
      locale: isAr ? "ar" : "en",
      customer: {
        fullName: form.fullName.trim(),
        phone: form.phone.replace(/[\s-]/g, ""),
        altPhone: form.altPhone.trim() || undefined,
        governorate: form.governorate,
        city: form.city.trim(),
        address: form.address.trim(),
        notes: form.notes.trim().slice(0, 500) || undefined,
      },
      items: mapCartItemsToOrderLines(items),
      subtotal,
      shipping: shippingCost,
      total: orderTotal,
    };

    // Phase 1: the request is stored for this tab and handed to the store team
    // through WhatsApp from the confirmation screen. A commerce backend will
    // later persist the same object through /api/orders.
    savePendingOrder(order);
    clearCart();
    router.push(localeHref(locale, `/order/success?ref=${encodeURIComponent(referenceId)}`));
  }

  const inputCls = (state: FieldState) =>
    cn(
      "w-full rounded-xl border px-3 py-2.5 text-base text-ink-primary placeholder:text-ink-muted sm:text-sm",
      "glass-input outline-none transition-all",
      state === "idle" &&
        "border-[var(--border-interactive)] focus:border-accent focus:ring-2 focus:ring-accent/20",
      state === "valid" && "border-success bg-success/5 focus:ring-2 focus:ring-success/20",
      state === "error" && "border-error bg-error/5 focus:ring-2 focus:ring-error/20"
    );

  const successText = isAr ? "تم التحقق" : "Looks good";

  if (items.length === 0) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center gap-4 px-4 pb-28 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-ink-disabled/10">
          <Truck size={36} className="text-ink-muted" aria-hidden />
        </div>
        <div>
          <h1 className="text-xl font-bold text-ink-primary">
            {isAr ? "لا يوجد ما يمكن طلبه" : "Nothing to check out"}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {isAr
              ? "سلتك فارغة. أضف منتجات أولاً ثم أكمل الطلب."
              : "Your cart is empty. Add products first, then complete your order."}
          </p>
        </div>
        <Link
          href="/categories"
          className="flex min-h-[48px] items-center justify-center rounded-2xl bg-accent px-6 py-3 text-sm font-semibold text-white active:scale-95"
        >
          {isAr ? "تصفح الفئات" : "Browse Categories"}
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-28 md:pb-10">
      {/* Header */}
      <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-[var(--surface-card-border)] glass px-4 py-3">
        <button
          type="button"
          onClick={() => router.push(localeHref(locale, "/cart"))}
          className="flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink-primary"
        >
          <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden />
          {isAr ? "رجوع للسلة" : "Back to cart"}
        </button>
        <h1 className="text-base font-bold text-ink-primary">
          {isAr ? "إتمام الطلب" : "Checkout"}
        </h1>
      </div>

      <form onSubmit={submit} noValidate>
        <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 py-4 lg:flex-row-reverse lg:gap-8 lg:py-6">
          {/* Order summary sidebar */}
          <div className="w-full flex-shrink-0 lg:w-72">
            <div className="glass-surface-strong flex flex-col gap-4 rounded-2xl p-4">
              <h2 className="text-sm font-bold text-ink-primary">
                {isAr ? "ملخص الطلب" : "Order Summary"}
              </h2>
              <div className="flex flex-col gap-2">
                {items.map((item) => {
                  const name = item.name[isAr ? "ar" : "en"] ?? item.name.ar;
                  const variant =
                    item.variantLabel?.[isAr ? "ar" : "en"] ?? item.variantLabel?.ar;
                  return (
                    <div
                      key={`${item.productId}-${item.variantId ?? ""}`}
                      className="flex items-center gap-2"
                    >
                      <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-canvas">
                        <CheckoutItemThumb src={item.image} alt={name} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-xs font-medium text-ink-primary">{name}</p>
                        {variant && <p className="line-clamp-1 text-[11px] text-ink-muted">{variant}</p>}
                        <p className="text-xs text-ink-secondary" dir="ltr">
                          × {item.quantity}
                        </p>
                      </div>
                      <span className="whitespace-nowrap text-xs font-medium tabular-nums text-ink-primary" dir="ltr">
                        {formatMoney(item.unitPrice * item.quantity, locale)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-col gap-1.5 border-t border-[var(--surface-card-border)] pt-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-ink-secondary">{isAr ? "المنتجات" : "Subtotal"}</span>
                  <span className="tabular-nums" dir="ltr">{formatMoney(subtotal, locale)}</span>
                </div>
                <div className="flex justify-between gap-3" aria-live="polite">
                  <span className="text-ink-secondary">{isAr ? "مصاريف الشحن" : "Shipping"}</span>
                  {shippingCost !== null ? (
                    <span className="tabular-nums" dir="ltr">{formatMoney(shippingCost, locale)}</span>
                  ) : (
                    <span className="text-xs text-ink-muted">
                      {shippingUnavailable
                        ? isAr
                          ? "هيتم تأكيد مصاريف الشحن"
                          : "Shipping to be confirmed"
                        : isAr
                          ? "تظهر بعد اختيار المحافظة والمنطقة"
                          : "Shown after choosing governorate and area"}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex justify-between gap-3 border-t border-[var(--surface-card-border)] pt-2 font-bold text-ink-primary">
                  <span>
                    {shippingCost !== null
                      ? isAr
                        ? "الإجمالي"
                        : "Total"
                      : isAr
                        ? "الإجمالي قبل الشحن"
                        : "Total before shipping"}
                  </span>
                  <span className="tabular-nums" dir="ltr">
                    {formatMoney(
                      shippingCost !== null ? orderTotal : subtotal,
                      locale,
                    )}
                  </span>
                </div>
                {useWallet && expectedWalletDiscount > 0 ? (
                  <>
                    <div className="flex justify-between gap-3">
                      <span className="text-ink-secondary">
                        {isAr ? "خصم المحفظة" : "Wallet discount"}
                      </span>
                      <span className="tabular-nums font-semibold text-success" dir="ltr">
                        -{formatMoney(expectedWalletDiscount, locale)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3 font-bold text-ink-primary">
                      <span>{isAr ? "الإجمالي بعد الخصم" : "Total after discount"}</span>
                      <span className="tabular-nums" dir="ltr">
                        {formatMoney(orderTotal - expectedWalletDiscount, locale)}
                      </span>
                    </div>
                  </>
                ) : null}
              </div>

              {walletBalance !== null ? (
                <div
                  className={`flex items-center gap-3 rounded-xl border-2 p-3 ${
                    useWallet
                      ? "border-accent bg-accent/5"
                      : "border-[#5f726c] bg-white/70 shadow"
                  } ${expectedWalletDiscount <= 0 ? "cursor-not-allowed opacity-60" : ""}`}
                >
                  <button
                    type="button"
                    role="switch"
                    aria-checked={useWallet}
                    aria-label={isAr ? "استخدام رصيد المحفظة" : "Use wallet balance"}
                    disabled={expectedWalletDiscount <= 0}
                    onClick={() => setUseWallet(!useWallet)}
                    className={`relative h-11 w-[92px] shrink-0 rounded-full border-[2.5px] shadow-md ring-1 ring-black/10 transition-colors ${useWallet ? "border-accent bg-accent" : "border-[#5f726c] bg-[#e3e8e6]"}`}
                  >
                    <span className={`absolute top-1/2 -translate-y-1/2 text-xs font-extrabold ${useWallet ? "start-3 text-white" : "end-3 text-[#51635e]"}`}>
                      {useWallet ? (isAr ? "مفعّل" : "On") : (isAr ? "مقفول" : "Off")}
                    </span>
                    <span className={`absolute top-1 flex h-[34px] w-[34px] items-center justify-center rounded-full bg-white shadow transition-all ${useWallet ? "end-1 text-accent" : "start-1 text-[#7a8b86]"}`}>
                      {useWallet ? "✓" : "✕"}
                    </span>
                  </button>
                  <span className="flex-1">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                      <Wallet size={16} className="text-accent" aria-hidden />
                      {isAr ? "استخدام رصيد المحفظة" : "Use wallet balance"}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-ink-secondary">
                      {isAr
                        ? `رصيدك ${formatMoney(walletBalance, locale)}`
                        : `Your balance is ${formatMoney(walletBalance, locale)}`}
                      {expectedWalletDiscount > 0
                        ? isAr
                          ? ` — هيتخصم ${formatMoney(expectedWalletDiscount, locale)} من الطلب ده`
                          : ` — ${formatMoney(expectedWalletDiscount, locale)} will be deducted from this order`
                        : isAr
                          ? " — مفيش رصيد متاح للخصم"
                          : " — no balance available to deduct"}
                    </span>
                  </span>
                </div>
              ) : null}

              <div className="flex gap-2 rounded-xl border border-[#5f726c] bg-white/70 shadow p-3">
                <Truck size={16} className="mt-0.5 flex-shrink-0 text-ink-secondary" aria-hidden />
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {isAr
                    ? "مصاريف الشحن حسب المحافظة والمنطقة ومفيش شحن مجاني مهما كان إجمالي الطلب. السعر ومدة التوصيل بيظهروا بعد اختيار المحافظة والمنطقة."
                    : "Shipping depends on your governorate and area, with no free shipping whatever the order total. The fee and delivery time appear after you choose them."}
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="flex flex-1 flex-col gap-3 sm:gap-4">
            {/* Personal info section */}
            <div className="glass-surface flex flex-col gap-3 rounded-2xl p-4">
              <div className="flex items-center gap-2">
                <User size={18} className="text-accent" aria-hidden />
                <h2 className="text-sm font-bold text-ink-primary">
                  {isAr ? "البيانات الشخصية" : "Personal Info"}
                </h2>
              </div>

              <Field
                id="fullName"
                label={isAr ? "الاسم بالكامل" : "Full Name"}
                required
                state={getState("fullName")}
                error={getError("fullName")}
                successText={successText}
              >
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  value={form.fullName}
                  onChange={(e) => update("fullName", e.target.value)}
                  onBlur={() => blur("fullName")}
                  aria-invalid={getState("fullName") === "error"}
                  aria-describedby={getError("fullName") ? "fullName-error" : undefined}
                  placeholder={isAr ? "مثال: أحمد محمد علي" : "e.g. Ahmed Mohamed Ali"}
                  className={inputCls(getState("fullName"))}
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  id="phone"
                  label={isAr ? "رقم الهاتف" : "Phone Number"}
                  required
                  state={getState("phone")}
                  error={getError("phone")}
                  successText={successText}
                >
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    enterKeyHint="next"
                    dir="ltr"
                    maxLength={11}
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    onBlur={() => blur("phone")}
                    aria-invalid={getState("phone") === "error"}
                    aria-describedby={getError("phone") ? "phone-error" : undefined}
                    placeholder="01xxxxxxxxx"
                    className={cn(inputCls(getState("phone")), "text-start")}
                  />
                </Field>
                <Field
                  id="altPhone"
                  label={isAr ? "رقم هاتف بديل (اختياري)" : "Alt Phone (optional)"}
                  state={getState("altPhone")}
                  error={getError("altPhone")}
                  successText={successText}
                >
                  <input
                    id="altPhone"
                    type="tel"
                    inputMode="numeric"
                    dir="ltr"
                    maxLength={11}
                    value={form.altPhone}
                    onChange={(e) => update("altPhone", e.target.value)}
                    onBlur={() => blur("altPhone")}
                    aria-invalid={getState("altPhone") === "error"}
                    aria-describedby={getError("altPhone") ? "altPhone-error" : undefined}
                    placeholder="01xxxxxxxxx"
                    className={cn(inputCls(getState("altPhone")), "text-start")}
                  />
                </Field>
              </div>
            </div>

            {/* Address section */}
            <div className="glass-surface flex flex-col gap-3 rounded-2xl p-4">
              <div className="flex items-center gap-2">
                <MapPin size={18} className="text-accent" aria-hidden />
                <h2 className="text-sm font-bold text-ink-primary">
                  {isAr ? "عنوان التوصيل" : "Delivery Address"}
                </h2>
              </div>

              {prefilled ? (
                <p className="rounded-xl bg-white/50 p-3 text-xs leading-relaxed text-ink-secondary">
                  {isAr
                    ? "عبّينا بياناتك من عنوانك الافتراضي. تعديلها هنا للطلب ده بس ومش هيغيّر عنوانك الافتراضي، إلا لو علّمت على اختيار الحفظ تحت."
                    : "We filled this in from your default address. Editing here affects this order only and does not change your default address, unless you tick the save option below."}
                </p>
              ) : null}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  id="governorate"
                  label={isAr ? "المحافظة" : "Governorate"}
                  required
                  state={getState("governorate")}
                  error={getError("governorate")}
                  successText={successText}
                >
                  <select
                    id="governorate"
                    value={form.governorate}
                    onChange={(e) => updateGovernorate(e.target.value)}
                    onBlur={() => blur("governorate")}
                    aria-invalid={getState("governorate") === "error"}
                    aria-describedby={getError("governorate") ? "governorate-error" : undefined}
                    className={cn(inputCls(getState("governorate")), "cursor-pointer")}
                  >
                    <option value="">
                      {isAr ? "— اختر المحافظة —" : "— Select Governorate —"}
                    </option>
                    {EGYPT_GOVERNORATES.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  id="city"
                  label={isAr ? "المنطقة" : "Area"}
                  required
                  state={getState("city")}
                  error={getError("city")}
                  successText={successText}
                >
                  <select
                    id="city"
                    value={form.city}
                    disabled={!form.governorate}
                    onChange={(e) => update("city", e.target.value)}
                    onBlur={() => blur("city")}
                    aria-invalid={getState("city") === "error"}
                    aria-describedby={getError("city") ? "city-error" : undefined}
                    className={cn(
                      inputCls(getState("city")),
                      "cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
                    )}
                  >
                    <option value="">
                      {form.governorate
                        ? isAr
                          ? "— اختر المنطقة —"
                          : "— Select Area —"
                        : isAr
                          ? "— اختر المحافظة الأول —"
                          : "— Choose governorate first —"}
                    </option>
                    {areas.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <div
                aria-live="polite"
                className="flex items-center gap-2 rounded-xl border border-accent/20 bg-accent/5 p-3 text-sm text-ink-primary"
              >
                <Truck size={16} className="flex-shrink-0 text-accent" aria-hidden />
                {shippingCost !== null ? (
                  <span>
                    {isAr
                      ? `مصاريف الشحن لـ${form.governorate} — ${form.city}: `
                      : `Shipping to ${form.governorate} — ${form.city}: `}
                    <strong className="tabular-nums" dir="ltr">
                      {formatMoney(shippingCost, locale)}
                    </strong>
                    {shippingQuote.deliveryHours !== null
                      ? isAr
                        ? ` والتوصيل ${shippingDeliveryLabel(shippingQuote.deliveryHours, true)}`
                        : `, delivery ${shippingDeliveryLabel(shippingQuote.deliveryHours, false)}`
                      : ""}
                    {isAr
                      ? " واتحسبت في الإجمالي. مفيش شحن مجاني مهما كان إجمالي الطلب."
                      : ", included in the total. No free shipping whatever the order total."}
                  </span>
                ) : shippingUnavailable ? (
                  <span>
                    {isAr
                      ? "هيتم تأكيد مصاريف الشحن لمحافظتك قبل إتمام الطلب. كلمنا واتساب لإتمام طلبك."
                      : "Shipping for your governorate will be confirmed before completing the order. Message us on WhatsApp to finish your order."}
                  </span>
                ) : (
                  <span>
                    {isAr
                      ? "مصاريف الشحن حسب المحافظة والمنطقة ومفيش شحن مجاني — اختر المحافظة والمنطقة وهتظهر فورًا مع مدة التوصيل وتتحسب في الإجمالي."
                      : "Shipping depends on your governorate and area, with no free shipping — choose them and the fee appears immediately with the delivery time, included in the total."}
                  </span>
                )}
              </div>

              <Field
                id="address"
                label={isAr ? "العنوان بالتفصيل" : "Detailed Address"}
                required
                state={getState("address")}
                error={getError("address")}
                successText={successText}
              >
                <textarea
                  id="address"
                  rows={2}
                  autoComplete="street-address"
                  enterKeyHint="next"
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                  onBlur={() => blur("address")}
                  aria-invalid={getState("address") === "error"}
                  aria-describedby={getError("address") ? "address-error" : undefined}
                  placeholder={
                    isAr
                      ? "اكتب الشارع ورقم العمارة والشقة وأقرب علامة مميزة — مثال: شارع التحرير، عمارة 15، شقة 4، بجوار مسجد الرحمن"
                      : "Street, building, apartment and nearest landmark — e.g. 15 El-Tahrir St, Apt 4, next to Al-Rahman Mosque"
                  }
                  className={cn(inputCls(getState("address")), "resize-none")}
                />
              </Field>

              <Field
                id="notes"
                label={
                  isAr
                    ? "ملحوظة للمندوب (اختياري)"
                    : "Note for the courier (optional)"
                }
                state="idle"
                error=""
                successText={successText}
              >
                <textarea
                  id="notes"
                  rows={1}
                  maxLength={500}
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  placeholder={
                    isAr
                      ? "مثال: كلمني قبل ما توصل بنص ساعة، أو اتصل على رقم تاني لو مردتش"
                      : "e.g. Call me half an hour before arriving, or try another number if I do not answer"
                  }
                  className={cn(inputCls("idle"), "resize-none")}
                />
              </Field>

              {signedIn ? (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#5f726c] bg-white/70 shadow p-3">
                  <input
                    type="checkbox"
                    checked={saveAsDefault}
                    onChange={(e) => setSaveAsDefault(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]"
                  />
                  <span className="text-sm text-ink-primary">
                    {isAr
                      ? "احفظ العنوان ده كعنواني الافتراضي"
                      : "Save this as my default address"}
                    <span className="mt-0.5 block text-xs leading-relaxed text-ink-secondary">
                      {isAr
                        ? "من غير العلامة دي، عنوانك الافتراضي هيفضل زي ما هو."
                        : "Without this tick, your default address stays unchanged."}
                    </span>
                  </span>
                </label>
              ) : null}
            </div>

            {/* Payment method notice */}
            <div className="glass-surface flex gap-3 rounded-2xl p-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-accent/10">
                <CreditCard size={20} className="text-accent" aria-hidden />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink-primary">
                  {isAr ? "طريقة الدفع: الدفع عند الاستلام" : "Payment: Cash on Delivery"}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                  {isAr
                    ? "لا توجد بوابة دفع إلكتروني في المرحلة الأولى. سيتواصل معك فريقنا لتأكيد الطلب قبل الشحن."
                    : "No online payment gateway in Phase 1. Our team will contact you to confirm the order before shipping."}
                </p>
              </div>
            </div>

            {/* Handoff notice */}
            <div className="flex gap-3 rounded-2xl border border-accent/20 bg-accent/5 p-4">
              <WhatsappLogo size={20} className="mt-0.5 flex-shrink-0 text-[#25D366]" aria-hidden />
              <p className="text-xs leading-relaxed text-ink-secondary">
                {IS_WHATSAPP_CONFIGURED
                  ? isAr
                    ? "بعد التأكيد ستظهر لك صفحة الطلب مع زر إرسال الطلب عبر واتساب إلى فريق المتجر."
                    : "After confirming, you will get the order page with a button to send the order to our team on WhatsApp."
                  : isAr
                    ? "بعد التأكيد ستظهر لك صفحة الطلب مع ملخص جاهز. ربط واتساب الرسمي سيُفعّل قبل الإطلاق."
                    : "After confirming, the order page shows your full summary. The official WhatsApp handoff is enabled before launch."}
              </p>
            </div>

            {submitError ? (
              <p
                role="alert"
                className="flex items-center gap-2 rounded-2xl border border-error/30 bg-error/5 p-4 text-sm text-error"
              >
                <Warning size={16} aria-hidden />
                {submitError}
              </p>
            ) : null}

            {/* Submit: يفضل باين فوق الكيبورد أثناء الكتابة */}
            <div className="checkout-submit-sticky">
            <button
              type="submit"
              disabled={submitting || shippingUnavailable}
              className={cn(
                "flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-bold text-white transition-all active:scale-[.98]",
                submitting
                  ? "cursor-wait bg-accent/70"
                  : shippingUnavailable
                    ? "cursor-not-allowed bg-accent/50"
                    : "bg-accent hover:bg-accent-hover"
              )}
            >
              {submitting
                ? isAr
                  ? "جاري تجهيز الطلب..."
                  : "Preparing order..."
                : isAr
                  ? "تأكيد الطلب"
                  : "Confirm Order"}
            </button>
            </div>
            <p className="text-center text-xs text-ink-muted">
              {isAr
                ? "بالتأكيد أنت توافق على أن يتم التواصل معك هاتفياً لتأكيد الطلب."
                : "By confirming, you agree to be contacted by phone to confirm the order."}
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
