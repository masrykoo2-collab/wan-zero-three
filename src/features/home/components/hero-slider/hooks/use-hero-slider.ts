"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/routing";

export function useHeroSlider(total: number, locale: Locale) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (paused || prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [paused, total]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(delta) > 40) {
      const swipedNext = locale === "ar" ? delta > 0 : delta < 0;
      if (swipedNext) goNext();
      else goPrev();
    }
    setPaused(false);
  };

  return {
    activeIndex,
    setActiveIndex,
    paused,
    setPaused,
    goNext,
    goPrev,
    handleTouchStart,
    handleTouchEnd,
  };
}
