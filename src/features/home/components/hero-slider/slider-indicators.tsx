"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import type { HeroSlideItem } from "./types";

interface SliderIndicatorsProps {
  slides: HeroSlideItem[];
  activeIndex: number;
  paused?: boolean;
  onSelect: (index: number) => void;
}

export function SliderIndicators({
  slides,
  activeIndex,
  paused = false,
  onSelect,
}: SliderIndicatorsProps) {
  const tA11y = useTranslations("a11y");

  return (
    <div
      role="tablist"
      aria-label="Hero Slides"
      className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-2.5 py-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-xl saturate-150 sm:gap-2 sm:px-3 sm:py-2"
    >
      {slides.map((slide, idx) => {
        const selected = idx === activeIndex;
        return (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelect(idx)}
            aria-label={`${tA11y("goToSlide")} ${idx + 1}`}
            className="group inline-flex min-h-[28px] cursor-pointer items-center rounded-full px-0.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95"
          >
            <span
              className={cn(
                "relative block h-2 overflow-hidden rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                selected
                  ? "w-9 bg-white/30 shadow-[0_0_12px_rgba(45,212,191,0.45)] sm:w-11"
                  : "w-2 bg-white/45 group-hover:scale-125 group-hover:bg-white/85"
              )}
            >
              {selected && (
                <span
                  key={`${slide.id}-${activeIndex}`}
                  className="hero-indicator-progress absolute inset-0 rounded-full bg-accent-dark shadow-[0_0_10px_rgba(45,212,191,0.8)]"
                  style={{
                    animationPlayState: paused ? "paused" : "running",
                  }}
                />
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
