"use client";

import { useState } from "react";
import { Package, Warning } from "@phosphor-icons/react";

interface TrackResult {
  referenceId: string;
  status: string;
  totalEgp: string;
  createdAt: string;
}

/**
 * Guest tracking form: order reference + phone. The API answer is
 * deliberately generic — a wrong reference and a wrong phone look
 * identical, so this page never confirms whether an order exists.
 */
export function TrackOrderClient({ locale }: { locale: string }) {
  const isAr = locale === "ar";
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TrackResult | null>(null);
  const [notFound, setNotFound] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    setNotFound(false);
    try {
      const response = await fetch("/api/guest-tracking", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reference, phone }),
      });
      const data = (await response.json()) as {
        found: boolean;
        order?: TrackResult;
      };
      if (data.found && data.order) setResult(data.order);
      else setNotFound(true);
    } catch {
      setNotFound(true);
    } finally {
      setBusy(false);
    }
  }

  const inputCls =
    "w-full rounded-xl border border-[var(--border-interactive)] bg-canvas px-3 py-3 text-sm text-ink-primary placeholder:text-ink-muted outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";

  return (
    <div className="min-h-screen bg-canvas pb-40 md:pb-16">
      <div className="mx-auto flex max-w-lg flex-col gap-5 px-4 py-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-ink-disabled/10">
            <Package size={40} className="text-ink-muted" aria-hidden />
          </div>
          <h1 className="text-xl font-bold text-ink-primary">
            {isAr ? "تتبع طلبك" : "Track your order"}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {isAr
              ? "اكتب رقم الطلب ورقم التليفون اللي طلبت بيه."
              : "Enter the order reference and the phone you ordered with."}
          </p>
        </div>

        <form
          onSubmit={submit}
          className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5"
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-primary">
            {isAr ? "رقم الطلب" : "Order reference"}
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              required
              dir="ltr"
              placeholder="OZT-…"
              className={inputCls}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-primary">
            {isAr ? "رقم الهاتف" : "Phone number"}
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              inputMode="tel"
              dir="ltr"
              placeholder="01xxxxxxxxx"
              className={inputCls}
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="min-h-[52px] rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {busy
              ? isAr
                ? "جاري البحث..."
                : "Searching..."
              : isAr
                ? "تتبع الطلب"
                : "Track order"}
          </button>

          {notFound ? (
            <p
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-error/30 bg-error/5 p-3 text-sm text-error"
            >
              <Warning size={16} aria-hidden />
              {isAr
                ? "لم نجد طلباً بهذه البيانات. تأكد من رقم الطلب ورقم التليفون وحاول مرة أخرى."
                : "No order matches these details. Check the reference and phone, then try again."}
            </p>
          ) : null}

          {result ? (
            <div className="rounded-xl bg-canvas p-4">
              <p className="text-sm font-semibold text-ink-primary" dir="ltr">
                {result.referenceId}
              </p>
              <p className="mt-1 text-sm text-ink-secondary">
                {isAr ? "الحالة" : "Status"}: {result.status}
              </p>
              <p className="text-sm text-ink-secondary">
                {isAr ? "الإجمالي عند الاستلام" : "Total on delivery"}:{" "}
                <span dir="ltr">
                  {result.totalEgp} {isAr ? "جنيه" : "EGP"}
                </span>
              </p>
              <p className="text-xs text-ink-muted">
                {new Date(result.createdAt).toLocaleString(
                  isAr ? "ar-EG-u-nu-latn" : "en-GB",
                )}
              </p>
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
}
