"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/routing";
import { cn } from "@/lib/utils/cn";
import { localeHref } from "@/lib/i18n/locale-href";
import { BorderBeam } from "@/shared/ui";
import type { PromoTileItem } from "./types";

interface PromoCardProps {
  tile: PromoTileItem;
  locale: Locale;
}

export function PromoCard({ tile, locale }: PromoCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null);

  return (
    <Link
      ref={cardRef}
      href={localeHref(locale, tile.href)}
      aria-label={tile.imageAlt[locale]}
      className={cn(
        "group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl border shadow-[var(--shadow-card)] transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        tile.variant === "dark" && "border-creator-border bg-[#101418] hover:border-amber-500/50",
        tile.variant === "teal" && "border-accent bg-[#062f36] hover:border-amber-400/60",
        tile.variant === "light" && "border-card-border bg-black hover:border-amber-500/45",
        tile.variant === "slate" && "border-card-border bg-[#071827] hover:border-amber-500/45"
      )}
    >
      <BorderBeam containerRef={cardRef} />
      <Image
        src={tile.desktopImage}
        alt=""
        fill
        sizes="(max-width: 1023px) 50vw, 25vw"
        className="object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </Link>
  );
}
