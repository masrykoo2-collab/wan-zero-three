"use client";

import Image from "next/image";
import type { Locale } from "@/lib/i18n/routing";
import { cn } from "@/lib/utils/cn";
import type { HeroSlideItem } from "./types";

interface HeroSlideProps {
  slide: HeroSlideItem;
  locale: Locale;
  active: boolean;
}

export function HeroSlide({ slide, locale, active }: HeroSlideProps) {
  return (
    <div
      aria-hidden={!active}
      className={cn(
        "absolute inset-0 transition-all duration-700",
        active
          ? "pointer-events-auto scale-100 opacity-100"
          : "pointer-events-none scale-[1.04] opacity-0"
      )}
      style={{ transitionTimingFunction: "var(--motion-curve)" }}
    >
      <picture>
        <source media="(min-width: 768px)" srcSet={slide.desktopImage} />
        <Image
          src={slide.image}
          alt={slide.imageAlt[locale]}
          fill
          priority={active}
          loading={active ? "eager" : "lazy"}
          sizes="(max-width: 1024px) 100vw, 1280px"
          className="object-contain object-center"
        />
      </picture>
    </div>
  );
}
