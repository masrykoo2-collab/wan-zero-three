"use client";

import { ArrowRight } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/lib/i18n/routing";
import { ShinyButton } from "@/shared/ui";
import { HERO_SLIDES } from "./data/slides";
import type { HeroSlideItem } from "./types";
import { useHeroSlider } from "./hooks/use-hero-slider";
import { HeroSlide } from "./hero-slide";
import { SliderIndicators } from "./slider-indicators";

interface HeroSliderProps {
  locale: Locale;
  /** DB hero banners mapped by the server; static slides when absent/empty. */
  slides?: HeroSlideItem[];
}

export function HeroSlider({ locale, slides: slidesProp }: HeroSliderProps) {
  const slides = slidesProp?.length ? slidesProp : HERO_SLIDES;
  const tHero = useTranslations("hero");
  const {
    activeIndex,
    setActiveIndex,
    paused,
    setPaused,
    handleTouchStart,
    handleTouchEnd,
  } = useHeroSlider(slides.length, locale);

  const activeSlide = slides[activeIndex] ?? slides[0];

  return (
    <section
      id="top"
      className="px-4 pt-3 pb-4 sm:px-6 lg:pt-5 lg:pb-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative mx-auto w-full max-w-[var(--max-width-content)] md:max-w-[1728px]">
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative aspect-[4/4.6] w-full touch-pan-y overflow-hidden rounded-2xl border border-card-border bg-creator shadow-[var(--shadow-elevated)] select-none sm:aspect-[16/9] md:aspect-[16/5]"
        >
          {slides.map((slide, idx) => (
            <HeroSlide
              key={slide.id}
              slide={slide}
              locale={locale}
              active={idx === activeIndex}
            />
          ))}

          {/* Subtle bottom-edge scrim for CTA contrast without covering the subject */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-28 bg-gradient-to-t from-black/55 to-transparent sm:block"
          />

        </div>

        {/* CTA + dots below the banner on mobile so they never cover its
            artwork/prices; overlay only from sm up. */}
        <div className="mt-3 flex items-center justify-between gap-3 sm:pointer-events-none sm:absolute sm:inset-x-6 sm:bottom-6 sm:z-10 sm:mt-0">
            <div className="pointer-events-auto">
              <ShinyButton href={activeSlide.ctaHref}>
                <span>{tHero("viewOffer")}</span>
                <ArrowRight
                  size={16}
                  weight="bold"
                  className="rtl:rotate-180"
                  aria-hidden="true"
                />
              </ShinyButton>
            </div>

          <div className="pointer-events-auto">
            <SliderIndicators
                slides={slides}
                activeIndex={activeIndex}
                paused={paused}
                onSelect={setActiveIndex}
              />
          </div>
        </div>
      </div>
    </section>
  );
}
