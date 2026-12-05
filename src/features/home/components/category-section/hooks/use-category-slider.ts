"use client";

import { useEffect, useRef, useState } from "react";

export function useCategorySlider() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);

  const goNext = () => setSlideIndex((prev) => (prev + 1) % 2);
  const goPrev = () => setSlideIndex((prev) => (prev - 1 + 2) % 2);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || reduced) return;

    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % 2);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [paused]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(delta) > 36) {
      setSlideIndex((prev) => (prev + 1) % 2);
    }
    setPaused(false);
  };

  return {
    slideIndex,
    setSlideIndex,
    setPaused,
    selectedId,
    setSelectedId,
    goNext,
    goPrev,
    handleTouchStart,
    handleTouchEnd,
  };
}
