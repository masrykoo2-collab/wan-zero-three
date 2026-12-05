"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { ProductVariant } from "@/types/commerce";

interface VariantSelectorProps {
  variants: ProductVariant[];
  locale: string;
  onSelect?: (variant: ProductVariant) => void;
}

export function VariantSelector({ variants, locale, onSelect }: VariantSelectorProps) {
  const [selected, setSelected] = useState<string>(
    variants.find((v) => v.inStock)?.id ?? variants[0]?.id ?? ""
  );

  if (variants.length === 0) return null;

  const hasColors = variants.some((v) => v.colorHex);

  function select(v: ProductVariant) {
    if (!v.inStock) return;
    setSelected(v.id);
    onSelect?.(v);
  }

  if (hasColors) {
    return (
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={locale === "ar" ? "اختر اللون" : "Choose color"}>
        {variants.map((v) => {
          const isSelected = v.id === selected;
          const label = v.label[locale as "ar" | "en"] ?? v.label.ar;
          return (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={label}
              disabled={!v.inStock}
              onClick={() => select(v)}
              title={label}
              className={cn(
                "relative h-9 w-9 rounded-full border-2 transition-all active:scale-90",
                isSelected ? "border-accent ring-2 ring-accent ring-offset-1" : "border-transparent hover:border-ink-muted",
                !v.inStock && "opacity-40 cursor-not-allowed"
              )}
              style={{ backgroundColor: v.colorHex }}
            >
              {!v.inStock && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="h-0.5 w-6 rotate-45 rounded bg-ink-muted/80" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // Edition / size pills
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={locale === "ar" ? "اختر الإصدار" : "Choose edition"}>
      {variants.map((v) => {
        const isSelected = v.id === selected;
        const label = v.label[locale as "ar" | "en"] ?? v.label.ar;
        return (
          <button
            key={v.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={!v.inStock}
            onClick={() => select(v)}
            className={cn(
              "rounded-xl border px-3 py-1.5 text-sm font-medium transition-all active:scale-95",
              isSelected
                ? "border-accent bg-accent/10 text-accent"
                : "border-[var(--border-interactive)] bg-card text-ink-primary hover:border-accent/60",
              !v.inStock && "opacity-40 cursor-not-allowed line-through"
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
