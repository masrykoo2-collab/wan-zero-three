/* From Uiverse.io by gharsh11032000 - https://uiverse.io/gharsh11032000/loud-chicken-53 */
/* MIT License, Copyright (c) gharsh11032000 (Harsh Gupta) */

"use client";

import type { ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { cn } from "@/lib/utils/cn";

export type PromoActionVariant = "default" | "on-dark" | "on-teal";

interface PromoActionButtonProps {
  href?: string;
  onClick?: () => void;
  ariaLabel?: string;
  children: ReactNode;
  variant?: PromoActionVariant;
  className?: string;
}

export function PromoActionButton({
  href,
  onClick,
  ariaLabel,
  children,
  variant = "default",
  className,
}: PromoActionButtonProps) {
  const classes = cn(
    "uiverse-cta-btn text-label-sm sm:text-label whitespace-nowrap",
    variant === "on-dark" && "uiverse-cta-on-dark",
    variant === "on-teal" && "uiverse-cta-on-teal",
    className
  );

  const inner = (
    <>
      <ArrowRight
        size={18}
        weight="bold"
        className="uiverse-cta-arr uiverse-cta-arr-2 rtl:rotate-180"
        aria-hidden="true"
      />
      <span className="uiverse-cta-text">{children}</span>
      <span className="uiverse-cta-circle" aria-hidden="true" />
      <ArrowRight
        size={18}
        weight="bold"
        className="uiverse-cta-arr uiverse-cta-arr-1 rtl:rotate-180"
        aria-hidden="true"
      />
    </>
  );

  if (href) {
    return (
      <a href={href} aria-label={ariaLabel} className={classes}>
        {inner}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className={classes}>
      {inner}
    </button>
  );
}
