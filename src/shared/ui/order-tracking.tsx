"use client";

/**
 * Order tracking card — design as sent by Ahmed (21st.dev
 * @emiralbayrak038/order-tracking), translated and wired to real
 * order data only. Demo parts (simulate/replay, fake courier
 * call/chat, default products) are removed. Uses the project's
 * installed `motion` + Phosphor icons instead of framer-motion /
 * lucide-react so no new dependency is added.
 *
 * Courier phone comes from get_order_courier_contact (migration
 * 0014), which only returns it to the owning customer while the
 * order is «في الطريق إليك» (out_for_delivery); the row additionally
 * keeps call/WhatsApp disabled at every other status.
 */
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Copy,
  Package,
  Phone,
  Truck,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils/cn";

export interface OrderTrackingItem {
  name: string;
  quantity: number;
}

export interface OrderTrackingProps {
  orderNumber: string;
  /** Formatted order date, e.g. «اتطلب 24/12/2026». */
  placedOn: string;
  /** Formatted total, e.g. «315 جنيه». */
  total: string;
  items?: OrderTrackingItem[];
  /** Raw orders.status value. */
  status: string;
  isAr?: boolean;
  /** Courier mobile; only ever passed while out for delivery. */
  courierPhone?: string | null;
  courierName?: string | null;
  className?: string;
}

const STEPS = [
  { key: "confirmed", ar: "تم التأكيد", en: "Confirmed", subAr: "أكدنا طلبك", subEn: "We confirmed your order" },
  { key: "preparing", ar: "التحضير", en: "Preparing", subAr: "بنجهز طلبك", subEn: "We're preparing your order" },
  { key: "shipped", ar: "في شركة الشحن", en: "With the shipping company", subAr: "طلبك مع شركة الشحن", subEn: "Your order is with the carrier" },
  { key: "out_for_delivery", ar: "في الطريق إليك", en: "Out for delivery", subAr: "المندوب في الطريق إليك", subEn: "The courier is on the way" },
  { key: "delivered", ar: "تم التوصيل ليك", en: "Delivered to you", subAr: "طلبك وصلك", subEn: "Your order arrived" },
] as const;

/**
 * Step index for a raw status: pending is before «تم التأكيد» (-1).
 * null for cancelled/returned/unknown (no timeline progress).
 */
export function orderTrackingStep(status: string): number | null {
  if (status === "pending") return -1;
  const index = STEPS.findIndex((step) => step.key === status);
  return index >= 0 ? index : null;
}

const ROW = 38;
const TILES = [
  "from-violet-100 to-violet-50 text-violet-600 dark:from-violet-500/20 dark:to-violet-500/5 dark:text-violet-300",
  "from-amber-100 to-amber-50 text-amber-600 dark:from-amber-500/20 dark:to-amber-500/5 dark:text-amber-300",
  "from-sky-100 to-sky-50 text-sky-600 dark:from-sky-500/20 dark:to-sky-500/5 dark:text-sky-300",
];

export function OrderTracking({
  orderNumber,
  placedOn,
  total,
  items = [],
  status,
  isAr = true,
  courierPhone = null,
  courierName = null,
  className,
}: OrderTrackingProps) {
  const [copied, setCopied] = useState(false);
  const current = orderTrackingStep(status);
  const last = STEPS.length - 1;
  const delivered = current === last;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(orderNumber);
    } catch {
      /* clipboard may be unavailable in sandboxed previews */
    }
    setCopied(true);
  };

  const statusText =
    status === "cancelled"
      ? isAr ? "ملغي" : "Cancelled"
      : status === "returned" || status === "return_requested"
        ? isAr ? "مرتجع" : "Returned"
        : current === -1
          ? isAr ? "جديد — قيد التأكيد" : "New — awaiting confirmation"
          : current !== null
            ? STEPS[current][isAr ? "ar" : "en"]
            : status;

  const statusTone = delivered
    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
    : current !== null && current >= last - 1
      ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
      : "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400";

  // Courier contact only while «في الطريق إليك» and a real number exists.
  const courierActive = current === 3 && Boolean(courierPhone);
  const courierDigits = (courierPhone ?? "").replace(/\D/g, "");
  const whatsappDigits = courierDigits.startsWith("0")
    ? `20${courierDigits.slice(1)}`
    : courierDigits;
  const courierLine = courierActive
    ? courierPhone
    : delivered
      ? isAr ? "تم توصيل الطلب" : "Order delivered"
      : current === 3
        ? isAr ? "رقم المندوب غير متاح حاليًا" : "Courier number unavailable"
        : isAr
          ? "رقم المندوب هيظهر لما الطلب يبقى في الطريق إليك"
          : "Courier number appears when out for delivery";

  const courierButtonCls = (active: boolean, filled: boolean) =>
    cn(
      "grid h-9 w-9 place-items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-white/30",
      filled
        ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
        : "border border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300",
      active
        ? filled
          ? "hover:bg-zinc-800 dark:hover:bg-zinc-200"
          : "hover:bg-zinc-50 dark:hover:bg-zinc-800"
        : "cursor-not-allowed opacity-40",
    );

  return (
    <div
      className={cn(
        "w-full rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="whitespace-nowrap text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              {isAr ? "طلب" : "Order"}{" "}
              <span dir="ltr">#{orderNumber}</span>
            </h3>
            <button
              type="button"
              onClick={copy}
              aria-label={
                copied
                  ? isAr ? "اتنسخ رقم الطلب" : "Order number copied"
                  : isAr ? "انسخ رقم الطلب" : "Copy order number"
              }
              className="grid h-6 w-6 place-items-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-white/30"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={copied ? "y" : "n"}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{placedOn}</p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={statusText}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-medium", statusTone)}
          >
            <span className="relative flex h-1.5 w-1.5">
              {!delivered && current !== null && (
                <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />
              )}
              <span className="relative h-1.5 w-1.5 rounded-full bg-current" />
            </span>
            {statusText}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Products + total */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-zinc-100 bg-zinc-50/70 p-2 dark:border-zinc-800 dark:bg-zinc-800/40">
        <div className="flex items-center gap-2.5">
          <div className="flex -space-x-2 rtl:space-x-reverse">
            {(items.length > 0 ? items.slice(0, 3) : [{ name: "", quantity: 0 }]).map((item, i) => (
              <motion.span
                key={`${item.name}-${i}`}
                title={item.name || undefined}
                whileHover={{ y: -3, zIndex: 10 }}
                style={{ zIndex: 3 - i }}
                className={cn(
                  "relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ring-2 ring-white dark:ring-zinc-900",
                  TILES[i % TILES.length],
                )}
              >
                <Package className="h-[18px] w-[18px]" />
              </motion.span>
            ))}
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-800 dark:text-zinc-100">
              {itemCount > 0
                ? isAr
                  ? `${itemCount} ${itemCount === 1 ? "منتج" : "منتجات"}`
                  : `${itemCount} item${itemCount === 1 ? "" : "s"}`
                : isAr ? "منتجات الطلب" : "Order items"}
            </p>
            <p className="max-w-[180px] truncate text-[11px] text-zinc-400 dark:text-zinc-500">
              {items.map((item) => `${item.name} × ${item.quantity}`).join("، ")}
            </p>
          </div>
        </div>
        <div className="text-end">
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            {isAr ? "الإجمالي" : "Total"}
          </p>
          <p className="text-sm font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50">
            {total}
          </p>
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          {isAr ? "تتبع الطلب" : "Tracking"}
        </p>
      </div>

      {current !== null ? (
        <ol className="relative mt-1" aria-label={isAr ? "تقدم الشحنة" : "Shipment progress"}>
          <span
            aria-hidden
            className="absolute start-[9px] w-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800"
            style={{ top: ROW / 2, height: last * ROW }}
          />
          <motion.span
            aria-hidden
            className="absolute start-[9px] w-0.5 origin-top rounded-full bg-gradient-to-b from-emerald-400 to-emerald-500"
            style={{ top: ROW / 2 }}
            initial={false}
            animate={{ height: Math.max(current, 0) * ROW }}
            transition={{ type: "spring", stiffness: 90, damping: 18 }}
          />
          {STEPS.map((s, i) => {
            const done = i < current || delivered;
            const isCurrent = i === current && !delivered;
            return (
              <li
                key={s.key}
                style={{ height: ROW }}
                aria-current={isCurrent ? "step" : undefined}
                className="relative flex items-center gap-3"
              >
                <span className="relative grid h-5 w-5 shrink-0 place-items-center">
                  {isCurrent && (
                    <motion.span
                      className="absolute inset-0 rounded-full bg-sky-400/40 dark:bg-sky-400/30"
                      animate={{ scale: [1, 1.9], opacity: [0.7, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                  <motion.span
                    initial={false}
                    animate={{ scale: isCurrent || done ? 1 : 0.6 }}
                    transition={{ type: "spring", stiffness: 500, damping: 24, delay: done || isCurrent ? 0.15 : 0 }}
                    className={cn(
                      "relative grid h-5 w-5 place-items-center rounded-full border-2 transition-colors duration-300",
                      done
                        ? "border-emerald-500 bg-emerald-500 dark:border-emerald-400 dark:bg-emerald-400"
                        : isCurrent
                          ? "border-sky-500 bg-white dark:border-sky-400 dark:bg-zinc-900"
                          : "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900",
                    )}
                  >
                    {done && <Check className="h-2.5 w-2.5 text-white dark:text-zinc-900" weight="bold" />}
                    {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-sky-500 dark:bg-sky-400" />}
                  </motion.span>
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "truncate text-[13px] font-medium leading-tight transition-colors",
                      done || isCurrent ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-400 dark:text-zinc-500",
                    )}
                  >
                    {isAr ? s.ar : s.en}
                  </p>
                  <p className="truncate text-[11px] leading-tight text-zinc-400 dark:text-zinc-500">
                    {done || isCurrent
                      ? isAr ? s.subAr : s.subEn
                      : isAr ? "لسه" : "Pending"}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="mt-2 text-[13px] text-zinc-500 dark:text-zinc-400">{statusText}</p>
      )}

      {/* Courier */}
      <div className="mt-3 flex items-center gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          <Truck className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {courierActive && courierName
              ? courierName
              : isAr ? "المندوب" : "Courier"}
          </p>
          <p
            aria-live="polite"
            className={cn(
              "text-[11px] leading-snug tabular-nums",
              courierActive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-zinc-400 dark:text-zinc-500",
            )}
            dir={courierActive ? "ltr" : undefined}
          >
            {courierLine}
          </p>
        </div>
        {courierActive ? (
          <>
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noreferrer"
              aria-label={isAr ? "واتساب المندوب" : "WhatsApp the courier"}
              className={courierButtonCls(true, false)}
            >
              <WhatsappLogo className="h-4 w-4" />
            </a>
            <a
              href={`tel:${courierPhone}`}
              aria-label={isAr ? "اتصال بالمندوب" : "Call the courier"}
              className={courierButtonCls(true, true)}
            >
              <Phone className="h-4 w-4" />
            </a>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled
              aria-label={isAr ? "واتساب المندوب غير متاح بعد" : "Courier WhatsApp not available yet"}
              className={courierButtonCls(false, false)}
            >
              <WhatsappLogo className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled
              aria-label={isAr ? "اتصال بالمندوب غير متاح بعد" : "Courier call not available yet"}
              className={courierButtonCls(false, true)}
            >
              <Phone className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default OrderTracking;
