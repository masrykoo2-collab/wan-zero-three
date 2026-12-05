"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface ShinyButtonProps {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}

export function ShinyButton({
  href,
  onClick,
  children,
  className,
  ariaLabel,
}: ShinyButtonProps) {
  const classes = cn(
    "shiny-btn text-label relative inline-flex min-h-[46px] items-center justify-center gap-2.5 overflow-hidden rounded-full border border-white/25 bg-accent px-6 py-2.5 font-semibold text-accent-fg transition-transform duration-200 hover:bg-accent-hover active:scale-[0.97]",
    className
  );

  if (href) {
    return (
      <a href={href} aria-label={ariaLabel} className={classes}>
        {children}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className={classes}>
      {children}
    </button>
  );
}
