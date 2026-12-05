/**
 * CompatChip — displays a compatibility tag with a check icon.
 * Usage: <CompatChip tag="MagSafe" />
 */

import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/utils/cn";
import type { CompatibilityTag } from "@/types/commerce";

const tagLabels: Record<CompatibilityTag, { ar: string; en: string }> = {
  MagSafe: { ar: "ماجسيف", en: "MagSafe" },
  "USB-C": { ar: "USB-C", en: "USB-C" },
  Lightning: { ar: "لايتنينج", en: "Lightning" },
  iOS: { ar: "iOS", en: "iOS" },
  Android: { ar: "أندرويد", en: "Android" },
  Universal: { ar: "جميع الأجهزة", en: "Universal" },
  ANC: { ar: "عزل ضوضاء", en: "ANC" },
  Wireless: { ar: "لاسلكي", en: "Wireless" },
  Wired: { ar: "سلكي", en: "Wired" },
};

interface CompatChipProps {
  tag: CompatibilityTag;
  locale?: string;
  dark?: boolean;
  className?: string;
}

export function CompatChip({ tag, locale = "ar", dark = false, className }: CompatChipProps) {
  const label = tagLabels[tag]?.[locale as "ar" | "en"] ?? tag;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        dark
          ? "bg-white/10 text-white border border-white/20"
          : "bg-accent/10 text-accent border border-accent/20",
        className
      )}
    >
      <CheckCircle
        size={12}
        weight="fill"
        className={dark ? "text-accent-dark" : "text-accent"}
        aria-hidden
      />
      {label}
    </span>
  );
}
