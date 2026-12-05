"use client";

import type { ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { cn } from "@/lib/utils/cn";

export type FlowButtonVariant = "default" | "on-dark" | "on-teal";

interface FlowButtonProps {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: FlowButtonVariant;
  className?: string;
  icon?: ReactNode;
}

export function FlowButton({
  href,
  onClick,
  children,
  variant = "default",
  className,
  icon,
}: FlowButtonProps) {
  const classes = cn(
    "flow-btn text-label-sm sm:text-label relative inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-full border-[1.5px] px-4 py-2 font-semibold transition-all duration-300 active:scale-[0.97] sm:px-5",
    variant === "default" && "border-accent text-accent hover:text-accent-fg",
    variant === "on-dark" &&
      "flow-on-dark border-accent-dark text-accent-dark hover:text-ink-primary",
    variant === "on-teal" &&
      "flow-on-teal border-white text-white hover:text-accent",
    className
  );

  const content = (
    <>
      <span className="flow-btn-fill" aria-hidden="true" />
      <span className="relative z-10">{children}</span>
      <span className="flow-btn-arrow relative z-10 inline-flex items-center">
        {icon ?? (
          <ArrowRight
            size={16}
            weight="bold"
            className="rtl:rotate-180"
            aria-hidden="true"
          />
        )}
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  );
}
