"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  CheckCircle,
  XCircle,
  House,
  ShoppingBag,
  WhatsappLogo,
  Info,
} from "@phosphor-icons/react";
import { Link } from "@/lib/i18n/navigation";
import { formatMoney } from "@/lib/commerce/format";
import { PRODUCTS } from "@/lib/commerce/data/products";
import { IS_WHATSAPP_CONFIGURED } from "@/lib/commerce/config";
import {
  getOrderWhatsAppUrl,
  getPendingOrderServerSnapshot,
  getPendingOrderSnapshot,
  subscribePendingOrder,
} from "@/lib/commerce/orders";
import { cn } from "@/lib/utils/cn";
import { ReceiptPrinter } from "./receipt-printer";
import { localeHref } from "@/lib/i18n/locale-href";

interface OrderSuccessClientProps {
  locale: string;
}

// Stable store callbacks (required by useSyncExternalStore).
const subscribeNoop = () => () => {};
const getMounted = () => true;
const getNotMounted = () => false;

export function OrderSuccessClient({ locale }: OrderSuccessClientProps) {
  const params = useSearchParams();
  const ref = params.get("ref");
  const isAr = locale === "ar";

  // Avoids a server/client hydration mismatch: the server renders the
  // loading state, then the client reads sessionStorage after hydration.
  const mounted = useSyncExternalStore(
    subscribeNoop,
    getMounted,
    getNotMounted
  );
  const order = useSyncExternalStore(
    subscribePendingOrder,
    getPendingOrderSnapshot,
    getPendingOrderServerSnapshot
  );

  const whatsappUrl = order ? (order.whatsappUrl ?? getOrderWhatsAppUrl(order)) : null;
  const router = useRouter();
  const [stage, setStage] = useState<"receipt" | "confirmed">("receipt");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  function handleTear() {
    // 5 seconds after tearing: confirmation step, then account page.
    timers.current.push(window.setTimeout(() => {
      setStage("confirmed");
      timers.current.push(window.setTimeout(() => {
        router.push(localeHref(locale, "/account"));
      }, 3000));
    }, 5000));
  }

  if (!mounted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas px-4 pb-32">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-accent border-t-transparent" />
        <p className="text-sm font-medium text-ink-secondary">
          {isAr ? "جاري تحميل الطلب..." : "Loading your order..."}
        </p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas px-4 pb-32 text-center">
        <XCircle size={60} weight="fill" className="text-error" aria-hidden />
        <div className="max-w-sm">
          <h1 className="text-xl font-bold text-ink-primary">
            {isAr ? "لا توجد تفاصيل طلب" : "No order details found"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            {isAr
              ? "تفاصيل الطلب محفوظة في هذه الجلسة فقط. إذا فتحت الصفحة في تبويب آخر أو أغلقت المتصفح، فلن تكون البيانات متاحة. يمكنك إعادة الطلب من جديد."
              : "Order details are kept only in this browser session. If you opened this page in another tab or restarted the browser, the data is no longer available. You can place the order again."}
          </p>
          {ref && (
            <p className="mt-3 font-mono text-xs text-ink-muted" dir="ltr">
              {ref}
            </p>
          )}
        </div>
        <div className="flex w-full max-w-xs flex-col gap-2">
          <Link
            href="/categories"
            className="flex min-h-[48px] items-center justify-center rounded-2xl bg-accent px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover active:scale-95"
          >
            {isAr ? "تصفح المنتجات" : "Browse Products"}
          </Link>
          <Link
            href="/"
            className="flex min-h-[48px] items-center justify-center rounded-2xl border border-[var(--border-interactive)] bg-card px-4 py-3 text-sm font-semibold text-ink-primary active:scale-95"
          >
            {isAr ? "العودة للرئيسية" : "Back to Home"}
          </Link>
        </div>
      </div>
    );
  }

  if (stage === "receipt") {
    return (
      <div className="flex min-h-screen flex-col items-center bg-canvas px-4 pb-40 pt-8 md:pb-16">
        <h1 className="mb-2 text-center text-2xl font-bold text-ink-primary">
          {isAr ? "إيصال طلبك" : "Your order receipt"}
        </h1>
        <p className="mb-6 text-center text-sm text-ink-secondary">
          {isAr ? "اسحب الإيصال واقطعه عشان تأكد الأوردر" : "Pull and tear the receipt to confirm your order"}
        </p>
        <ReceiptPrinter
          store="One Zero Three"
          address={`${order.customer.governorate} — ${order.customer.city}`}
          date={new Date(order.createdAt).toLocaleString(isAr ? "ar-EG-u-nu-latn" : "en-GB")}
          orderNumber={order.referenceId}
          table={order.customer.phone}
          message={isAr ? "شكرًا لطلبك من One Zero Three" : "Thanks for ordering from One Zero Three"}
          items={order.items.map((item) => ({
            name: `${item.name[isAr ? "ar" : "en"] ?? item.name.ar}${item.variantLabel ? ` (${item.variantLabel[isAr ? "ar" : "en"] ?? item.variantLabel.ar})` : ""}`,
            quantity: item.quantity,
            price: item.unitPrice,
          }))}
          shipping={order.shipping}
          walletDiscount={order.walletDiscount ?? 0}
          customerLines={[
            `${isAr ? "الاسم" : "Name"}: ${order.customer.fullName}`,
            `${isAr ? "الهاتف" : "Phone"}: ${order.customer.phone}`,
            ...(order.customer.altPhone ? [`${isAr ? "هاتف بديل" : "Alt phone"}: ${order.customer.altPhone}`] : []),
            `${isAr ? "العنوان" : "Address"}: ${order.customer.address}`,
            ...(order.customer.landmark ? [`${isAr ? "علامة مميزة" : "Landmark"}: ${order.customer.landmark}`] : []),
            ...(order.customer.notes ? [`${isAr ? "ملحوظة للمندوب" : "Courier note"}: ${order.customer.notes}`] : []),
            isAr ? "الدفع: عند الاستلام" : "Payment: cash on delivery",
          ]}
          locale={locale}
          onTear={handleTear}
        />
        {whatsappUrl && (IS_WHATSAPP_CONFIGURED || order.whatsappUrl) && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex min-h-[52px] w-full max-w-[340px] items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3 text-base font-bold text-white transition-colors hover:bg-[#1ebe5a] active:scale-[.98]"
          >
            <WhatsappLogo size={22} weight="fill" aria-hidden />
            {isAr ? "إرسال الطلب عبر واتساب" : "Send Order via WhatsApp"}
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas pb-40 md:pb-16">
      <div className="mx-auto flex max-w-lg flex-col gap-5 px-4 py-8">
        {/* Success hero */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div
            className={cn(
              "flex h-20 w-20 items-center justify-center rounded-full bg-success/15",
              "animate-[success-pop_.5s_cubic-bezier(0.22,1,0.36,1)_both]"
            )}
          >
            <CheckCircle
              size={48}
              weight="fill"
              className="text-success"
              aria-hidden
            />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-ink-primary">
              {isAr ? "تم تأكيد الأوردر" : "Order confirmed"}
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
              {isAr
                ? "تم إنشاء الطلب وحفظه في هذه الجلسة. أرسله إلى فريق المتجر عبر واتساب لتأكيده وترتيب التوصيل."
                : "Your request has been created and saved in this session. Send it to our team on WhatsApp to confirm and arrange delivery."}
            </p>
          </div>

          <div className="w-full rounded-2xl border border-[var(--surface-card-border)] bg-card px-6 py-3 text-center">
            <p className="text-xs text-ink-secondary">
              {isAr ? "رقم الطلب" : "Order Reference"}
            </p>
            <p
              className="font-mono text-lg font-bold tracking-wide text-accent"
              dir="ltr"
            >
              {order.referenceId}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              {isAr ? "احتفظ بهذا الرقم للمتابعة" : "Keep this number for follow-up"}
            </p>
          </div>
        </div>

        {/* WhatsApp handoff */}
        {whatsappUrl && (IS_WHATSAPP_CONFIGURED || order.whatsappUrl) ? (
          <div className="flex flex-col gap-2 rounded-2xl border border-[#25D366]/30 bg-[#25D366]/5 p-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3 text-base font-bold text-white transition-colors hover:bg-[#1ebe5a] active:scale-[.98]"
            >
              <WhatsappLogo size={22} weight="fill" aria-hidden />
              {isAr ? "إرسال الطلب عبر واتساب" : "Send Order via WhatsApp"}
            </a>
            <p className="text-center text-xs leading-relaxed text-ink-secondary">
              {isAr
                ? "سيفتح واتساب برسالة جاهزة تحتوي على تفاصيل الطلب. راجعها ثم اضغط إرسال."
                : "WhatsApp opens with a pre-filled message containing your order details. Review it, then press send."}
            </p>
          </div>
        ) : (
          <div className="flex gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4">
            <Info
              size={20}
              className="mt-0.5 flex-shrink-0 text-warning"
              aria-hidden
            />
            <div className="text-start">
              <p className="text-sm font-semibold text-ink-primary">
                {isAr ? "قناة واتساب قيد التفعيل" : "WhatsApp handoff is being set up"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                {isAr
                  ? "لم يتم إعداد رقم واتساب المتجر الرسمي بعد. احتفظ برقم الطلب أدناه، وسيتم تفعيل الإرسال المباشر قبل الإطلاق. لا يتم إرسال أي بيانات تلقائياً في الوقت الحالي."
                  : "The store's official WhatsApp number is not configured yet. Keep the order reference below — direct sending will be enabled before launch. No data is sent automatically right now."}
              </p>
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-4">
          <h2 className="text-sm font-bold text-ink-primary">
            {isAr ? "المنتجات المطلوبة" : "Ordered Items"}
          </h2>

          {order.items.map((item) => {
            const name = item.name[isAr ? "ar" : "en"] ?? item.name.ar;
            const variant =
              item.variantLabel?.[isAr ? "ar" : "en"] ?? item.variantLabel?.ar;
            return (
              <div
                key={`${item.productId}-${item.variantId ?? ""}`}
                className="flex items-center gap-3"
              >
                <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-canvas">
                  <Image
                    src={itemImage(item.productId)}
                    alt={name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-medium leading-snug text-ink-primary">
                    {name}
                  </p>
                  {variant && (
                    <p className="line-clamp-1 text-xs text-ink-secondary">
                      {variant}
                    </p>
                  )}
                  <p className="text-xs text-ink-muted" dir="ltr">
                    × {item.quantity}
                  </p>
                </div>
                <span
                  className="whitespace-nowrap text-sm font-semibold tabular-nums text-ink-primary"
                  dir="ltr"
                >
                  {formatMoney(item.unitPrice * item.quantity, locale)}
                </span>
              </div>
            );
          })}

          <div className="mt-1 flex flex-col gap-1.5 border-t border-[var(--surface-card-border)] pt-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-ink-secondary">
                {isAr ? "المنتجات" : "Subtotal"}
              </span>
              <span className="tabular-nums text-ink-primary" dir="ltr">
                {formatMoney(order.subtotal, locale)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-ink-secondary">
                {isAr ? "الشحن" : "Shipping"}
              </span>
              <span className="tabular-nums text-ink-primary" dir="ltr">
                {formatMoney(order.shipping, locale)}
              </span>
            </div>
            {(order.walletDiscount ?? 0) > 0 ? (
              <div className="flex justify-between gap-3">
                <span className="text-ink-secondary">
                  {isAr ? "خصم المحفظة" : "Wallet discount"}
                </span>
                <span className="tabular-nums font-semibold text-success" dir="ltr">
                  -{formatMoney(order.walletDiscount ?? 0, locale)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between gap-3 border-t border-[var(--surface-card-border)] pt-2 font-bold text-ink-primary">
              <span>{isAr ? "الإجمالي" : "Total"}</span>
              <span className="tabular-nums" dir="ltr">
                {formatMoney(order.total, locale)}
              </span>
            </div>
          </div>
        </div>

        {/* Customer */}
        <div className="flex flex-col gap-2 rounded-2xl border border-[var(--surface-card-border)] bg-card p-4">
          <h2 className="text-sm font-bold text-ink-primary">
            {isAr ? "بيانات التوصيل" : "Delivery Details"}
          </h2>
          <dl className="flex flex-col gap-1.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-secondary">{isAr ? "الاسم" : "Name"}</dt>
              <dd className="text-end font-medium text-ink-primary">
                {order.customer.fullName}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-secondary">{isAr ? "الهاتف" : "Phone"}</dt>
              <dd className="text-end font-medium text-ink-primary" dir="ltr">
                {order.customer.phone}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-secondary">
                {isAr ? "المحافظة" : "Governorate"}
              </dt>
              <dd className="text-end font-medium text-ink-primary">
                {order.customer.governorate} — {order.customer.city}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-secondary">{isAr ? "العنوان" : "Address"}</dt>
              <dd className="max-w-[65%] text-end font-medium leading-snug text-ink-primary">
                {order.customer.address}
              </dd>
            </div>
            {order.customer.landmark && (
              <div className="flex justify-between gap-3">
                <dt className="text-ink-secondary">
                  {isAr ? "علامة مميزة" : "Landmark"}
                </dt>
                <dd className="max-w-[65%] text-end font-medium text-ink-primary">
                  {order.customer.landmark}
                </dd>
              </div>
            )}
            {order.customer.notes && (
              <div className="flex justify-between gap-3">
                <dt className="text-ink-secondary">
                  {isAr ? "ملاحظات" : "Notes"}
                </dt>
                <dd className="max-w-[65%] text-end font-medium text-ink-primary">
                  {order.customer.notes}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* What happens next */}
        <div className="flex flex-col gap-2 rounded-2xl border border-accent/20 bg-accent/5 p-4">
          <h2 className="text-sm font-bold text-accent">
            {isAr ? "ماذا يحدث الآن؟" : "What happens next?"}
          </h2>
          <ul className="list-inside list-disc space-y-1 text-sm leading-relaxed text-ink-secondary marker:text-accent">
            <li>
              {isAr
                ? "أرسل الطلب عبر واتساب (أو احتفظ برقم الطلب) ليتواصل معك الفريق."
                : "Send the request on WhatsApp (or keep the reference) so the team can reach you."}
            </li>
            <li>
              {isAr
                ? "سيتصل بك فريقنا لتأكيد الطلب والعنوان قبل الشحن."
                : "Our team will call to confirm the order and address before shipping."}
            </li>
            <li>
              {isAr
                ? "الدفع نقداً عند الاستلام — لا توجد بوابة دفع إلكتروني في المرحلة الحالية."
                : "Cash on delivery — there is no online payment gateway in this phase."}
            </li>
            <li>
              {isAr
                ? "لا يتم حفظ الطلب في قاعدة بيانات تلقائياً بعد؛ هذه نسخة محفوظة في جلسة المتصفح فقط."
                : "The request is not stored in an order database automatically yet; it lives only in this browser session."}
            </li>
          </ul>
        </div>

        {/* CTAs */}
        <div className="flex flex-col gap-3">
          <Link
            href="/categories"
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-accent py-4 text-base font-bold text-white transition-all hover:bg-accent-hover active:scale-[.98]"
          >
            <ShoppingBag size={18} weight="fill" aria-hidden />
            {isAr ? "متابعة التسوق" : "Continue Shopping"}
          </Link>
          <Link
            href="/"
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[var(--border-interactive)] bg-card py-4 text-base font-semibold text-ink-primary transition-all active:scale-[.98]"
          >
            <House size={18} weight="fill" aria-hidden />
            {isAr ? "العودة للرئيسية" : "Back to Home"}
          </Link>
        </div>
      </div>
    </div>
  );
}

// The order model does not snapshot images, so resolve the catalog image by id.
function itemImage(productId: string): string {
  return (
    PRODUCTS.find((p) => p.id === productId)?.image ?? "/images/hero-setup.jpg"
  );
}
