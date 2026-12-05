/**
 * Spec Grid — 2-col grid of product specification key/value pairs.
 * Labels and values are localized; values use `dir="auto"` so Arabic prose
 * stays RTL while Latin technical values (65W, USB-C, 10,000mAh) stay LTR.
 */

import { cn } from "@/lib/utils/cn";
import type { LocalizedString } from "@/types/commerce";

interface SpecGridProps {
  specs: Record<string, LocalizedString>;
  locale: string;
  className?: string;
}

const SPEC_LABELS: Record<string, LocalizedString> = {
  display: { ar: "الشاشة", en: "Display" },
  battery: { ar: "البطارية", en: "Battery" },
  connectivity: { ar: "الاتصال", en: "Connectivity" },
  sensors: { ar: "السنسورات", en: "Sensors" },
  compatibility: { ar: "التوافق", en: "Compatibility" },
  charging: { ar: "الشحن", en: "Charging" },
  driver: { ar: "المشغّل الصوتي", en: "Driver" },
  anc: { ar: "عزل الضوضاء", en: "Noise Cancelling" },
  capacity: { ar: "السعة", en: "Capacity" },
  technology: { ar: "التقنية", en: "Technology" },
  power: { ar: "القدرة", en: "Power" },
  ports: { ar: "المنافذ", en: "Ports" },
  material: { ar: "المادة", en: "Material" },
  quantity: { ar: "العدد", en: "Quantity" },
  microphone: { ar: "المايكروفون", en: "Microphone" },
  foldable: { ar: "قابل للطي", en: "Foldable" },
  "case-size": { ar: "حجم العلبة", en: "Case Size" },
  "case-material": { ar: "مادة العلبة", en: "Case Material" },
  "water-resistance": { ar: "مقاومة الماء", en: "Water Resistance" },
  "magsafe-output": { ar: "خرج MagSafe", en: "MagSafe Output" },
  "usb-c-output": { ar: "خرج USB-C", en: "USB-C Output" },
  "usb-c-input": { ar: "دخل USB-C", en: "USB-C Input" },
  "fast-charge": { ar: "الشحن السريع", en: "Fast Charge" },
  "tripod-height": { ar: "ارتفاع الترايبود", en: "Tripod Height" },
  "ring-light": { ar: "الإضاءة الحلقية", en: "Ring Light" },
  "phone-holder": { ar: "حامل الموبايل", en: "Phone Holder" },
};

function specLabel(key: string, locale: "ar" | "en"): string {
  return SPEC_LABELS[key]?.[locale] ?? key.replace(/-/g, " ");
}

export function SpecGrid({ specs, locale, className }: SpecGridProps) {
  const entries = Object.entries(specs);
  if (entries.length === 0) return null;

  const lang: "ar" | "en" = locale === "ar" ? "ar" : "en";

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--surface-card-border)] bg-[var(--surface-card-border)] sm:grid-cols-2",
        className
      )}
    >
      {entries.map(([key, val]) => {
        const value = val[lang] ?? val.ar;
        return (
          <div key={key} className="flex flex-col gap-0.5 bg-card px-3 py-2.5">
            <span className="text-xs text-ink-muted">{specLabel(key, lang)}</span>
            <span className="text-sm font-medium text-ink-primary" dir="auto">
              {value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
