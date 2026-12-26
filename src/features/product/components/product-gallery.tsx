"use client";

import { useState } from "react";
import Image from "next/image";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { cn } from "@/lib/utils/cn";

interface ProductGalleryProps {
  images: string[];
  alt: string;
  locale: string;
}

export function ProductGallery({ images, alt, locale }: ProductGalleryProps) {
  const [current, setCurrent] = useState(0);
  const isRtl = locale === "ar";
  const safeImages = images.length > 0 ? images : ["/images/hero-setup.jpg"];

  function prev() {
    setCurrent((c) => (c === 0 ? safeImages.length - 1 : c - 1));
  }
  function next() {
    setCurrent((c) => (c === safeImages.length - 1 ? 0 : c + 1));
  }

  const startLabel = isRtl ? "الصورة التالية" : "Previous image";
  const endLabel = isRtl ? "الصورة السابقة" : "Next image";

  return (
    <div className="flex w-full min-w-0 max-w-full flex-col gap-3">
      {/* Main image */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-transparent">
        <Image
          src={safeImages[current]}
          alt={
            isRtl ? `${alt} — صورة ${current + 1}` : `${alt} — image ${current + 1}`
          }
          fill
          priority
          sizes="(max-width: 768px) 100vw, 55vw"
          className="object-contain transition-opacity duration-300"
        />

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={isRtl ? next : prev}
              aria-label={startLabel}
              className="glass absolute start-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full shadow-md transition-transform active:scale-90"
            >
              <CaretLeft size={18} weight="bold" className="rtl:rotate-180" aria-hidden />
            </button>
            <button
              type="button"
              onClick={isRtl ? prev : next}
              aria-label={endLabel}
              className="glass absolute end-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full shadow-md transition-transform active:scale-90"
            >
              <CaretRight size={18} weight="bold" className="rtl:rotate-180" aria-hidden />
            </button>
          </>
        )}

        {/* Slide counter */}
        {safeImages.length > 1 && (
          <span
            className="absolute bottom-3 end-3 rounded-full bg-ink-primary/60 px-2.5 py-0.5 text-xs font-mono text-white"
            dir="ltr"
          >
            {current + 1}/{safeImages.length}
          </span>
        )}
      </div>

      {/* Thumbnails */}
      {safeImages.length > 1 && (
        <div className="flex w-full min-w-0 max-w-full gap-2 overflow-x-auto pb-1" role="list">
          {safeImages.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              role="listitem"
              onClick={() => setCurrent(i)}
              aria-current={i === current ? true : undefined}
              aria-label={isRtl ? `الصورة ${i + 1}` : `Image ${i + 1}`}
              className={cn(
                "relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                i === current
                  ? "border-accent shadow-sm"
                  : "border-transparent opacity-60 hover:opacity-100"
              )}
            >
              <Image
                src={src}
                alt={isRtl ? `${alt} مصغرة ${i + 1}` : `${alt} thumbnail ${i + 1}`}
                fill
                sizes="64px"
                className="object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
