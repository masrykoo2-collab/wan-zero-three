"use client";
/**
 * Qty Stepper — compact +/− quantity control.
 * Minimum 1, maximum 99 (matches cart store limits).
 */

import { Minus, Plus } from "@phosphor-icons/react";
import { cn } from "@/lib/utils/cn";

interface QtyStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  locale?: string;
  className?: string;
  size?: "sm" | "md";
}

export function QtyStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  locale = "ar",
  className,
  size = "md",
}: QtyStepperProps) {
  const isAr = locale === "ar";
  const isMin = value <= min;
  const isMax = value >= max;

  const btnCls = cn(
    "flex items-center justify-center rounded-lg border border-[var(--border-interactive)] bg-card text-ink-primary transition-all",
    "hover:border-accent active:scale-90 disabled:cursor-not-allowed disabled:opacity-30",
    size === "sm" ? "h-8 w-8" : "h-11 w-11"
  );

  const valCls = cn(
    "select-none text-center font-mono font-semibold tabular-nums text-ink-primary",
    size === "sm" ? "min-w-[28px] text-sm" : "min-w-[36px] text-base"
  );

  return (
    <div
      className={cn("flex items-center gap-2", className)}
      role="group"
      aria-label={isAr ? "الكمية" : "Quantity"}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={isMin}
        aria-label={isAr ? "تقليل الكمية" : "Decrease quantity"}
        className={btnCls}
      >
        <Minus size={size === "sm" ? 14 : 16} weight="bold" aria-hidden />
      </button>

      <span className={valCls} dir="ltr" aria-live="polite">
        {value}
      </span>

      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={isMax}
        aria-label={isAr ? "زيادة الكمية" : "Increase quantity"}
        className={btnCls}
      >
        <Plus size={size === "sm" ? 14 : 16} weight="bold" aria-hidden />
      </button>
    </div>
  );
}
