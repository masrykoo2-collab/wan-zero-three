"use client";

import { useRef } from "react";
import Image from "next/image";
import type { Locale } from "@/lib/i18n/routing";
import { cn } from "@/lib/utils/cn";
import { localeHref } from "@/lib/i18n/locale-href";
import { BorderBeam, PromoActionButton } from "@/shared/ui";
import type { PromoTileItem } from "./types";

interface PromoCardProps {
  tile: PromoTileItem;
  locale: Locale;
}

export function PromoCard({ tile, locale }: PromoCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const isDark = tile.variant === "dark";
  const isTeal = tile.variant === "teal";

  const flowVariant = isDark ? "on-dark" : isTeal ? "on-teal" : "default";

  return (
    <article
      ref={cardRef}
      className={cn(
        "group relative flex aspect-[4/5.2] flex-col justify-end overflow-hidden rounded-2xl border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:aspect-square md:aspect-auto md:justify-start",
        isDark &&
          "border-creator-border bg-creator text-creator-text shadow-[var(--shadow-elevated)] hover:border-amber-500/50",
        isTeal &&
          "border-accent bg-accent text-accent-fg shadow-[var(--shadow-elevated)] hover:border-amber-400/60",
        tile.variant === "light" &&
          "border-card-border bg-card text-ink-primary shadow-[var(--shadow-card)] hover:border-amber-500/45",
        tile.variant === "slate" &&
          "border-card-border bg-card text-ink-primary shadow-[var(--shadow-card)] hover:border-amber-500/45"
      )}
    >
      <BorderBeam containerRef={cardRef} />

      {/* Full-Bleed Product Photography filling the entire square */}
      <picture className="contents md:relative md:block md:aspect-[4/3] md:w-full">
        <source media="(min-width: 768px)" srcSet={tile.desktopImage} />
        <Image
          src={tile.image}
          alt={tile.imageAlt[locale]}
          fill
          sizes="(max-width: 640px) 50vw, 45vw"
          className="object-contain object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 md:group-hover:scale-100"
        />
      </picture>

      {/* Quiet bottom scrim keeps the single action legible over any photo. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-1/3 md:hidden",
          isDark && "bg-gradient-to-t from-[#121417]/82 via-[#121417]/35 to-transparent",
          isTeal && "bg-gradient-to-t from-[#0F766E]/85 via-[#0F766E]/35 to-transparent",
          !isDark && !isTeal && "bg-gradient-to-t from-white/90 via-white/45 to-transparent"
        )}
      />

      <div className="relative z-10 flex items-center justify-center p-3.5 sm:p-6 md:p-3">
        <PromoActionButton href={localeHref(locale, tile.href)} variant={flowVariant} className="min-w-36">
          {tile.ctaLabel[locale]}
        </PromoActionButton>
      </div>
    </article>
  );
}
