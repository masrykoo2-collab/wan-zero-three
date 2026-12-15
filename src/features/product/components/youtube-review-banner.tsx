"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play, X, YoutubeLogo } from "@phosphor-icons/react";

interface YouTubeReviewBannerProps {
  videoUrl?: string;
  coverImage?: string;
  fallbackImage: string;
  productName: string;
  locale: string;
}

export function getYouTubeVideoId(videoUrl?: string): string | null {
  if (!videoUrl) return null;

  try {
    const url = new URL(videoUrl);
    if (url.protocol !== "https:") return null;

    const host = url.hostname.toLowerCase();
    let videoId: string | null = null;

    if (host === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)) {
      videoId = url.pathname === "/watch"
        ? url.searchParams.get("v")
        : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] ?? null;
    }

    return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId) ? videoId : null;
  } catch {
    return null;
  }
}

function ReviewCoverImage({ sources }: { sources: string[] }) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const src = sources[Math.min(sourceIndex, sources.length - 1)];

  return (
    <Image
      src={src}
      alt=""
      fill
      sizes="(max-width: 640px) 100vw, 1152px"
      className="object-cover"
      onError={() => setSourceIndex((index) => Math.min(index + 1, sources.length - 1))}
    />
  );
}

export function YouTubeReviewBanner({ videoUrl, coverImage, fallbackImage, productName, locale }: YouTubeReviewBannerProps) {
  const isAr = locale === "ar";
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const videoId = getYouTubeVideoId(videoUrl);

  useEffect(() => {
    if (!open) return;

    const returnFocusTarget = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      requestAnimationFrame(() => returnFocusTarget?.focus());
    };
  }, [open]);

  const title = isAr ? "شاهد فتح العلبة والمراجعة الكاملة" : "Watch the unboxing and full review";

  // No own explanation video yet: the cover/button opens the One Zero Three
  // YouTube channel (owner request 2026-12-15).
  if (!videoId) {
    return (
      <section aria-label={isAr ? "فيديو شرح المنتج" : "Product explanation video"}>
        <h2 className="mb-2 text-sm font-semibold text-ink-primary">
          {isAr ? "فيديو شرح المنتج" : "Product explanation video"}
        </h2>
        <a
          href="https://www.youtube.com/@onezerothreee"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={isAr ? "شاهد على قناة One Zero Three على YouTube" : "Watch on the One Zero Three YouTube channel"}
          className="group relative mb-6 block aspect-video w-full overflow-hidden rounded-2xl border border-card-border bg-[#181818] shadow-[var(--shadow-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ReviewCoverImage sources={[coverImage ?? fallbackImage]} />
          <span className="absolute inset-0 bg-black/55" aria-hidden="true" />
          <span className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-white sm:start-4 sm:top-4" aria-hidden="true">
            <YoutubeLogo size={16} weight="fill" className="text-[#FF0033]" />
            <span className="text-xs font-medium">YouTube</span>
          </span>
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white" aria-hidden="true">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/50 bg-black/45 backdrop-blur-sm sm:h-16 sm:w-16">
              <Play size={26} weight="fill" />
            </span>
            <span className="text-sm font-medium">
              {isAr ? "شاهد على قناة One Zero Three" : "Watch on the One Zero Three channel"}
            </span>
          </span>
        </a>
      </section>
    );
  }

  // Cover priority: the product's own uploaded cover (1280x720) always wins,
  // then YouTube's high-res thumbnail, then the standard one, then the product image.
  const coverSources = [
    coverImage,
    `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    fallbackImage,
  ].filter((src): src is string => Boolean(src));

  return (
    <>
      <h2 className="mb-2 text-sm font-semibold text-ink-primary">
        {isAr ? "فيديو شرح المنتج" : "Product explanation video"}
      </h2>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${title}، ${productName}`}
        className="group relative mb-6 block aspect-video w-full overflow-hidden rounded-2xl border border-card-border bg-[#181818] text-start shadow-[var(--shadow-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <ReviewCoverImage sources={coverSources} />
        <span className="absolute inset-0 bg-black/15 transition-colors group-hover:bg-black/30" aria-hidden="true" />
        <span className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-white sm:start-4 sm:top-4" aria-hidden="true">
          <YoutubeLogo size={16} weight="fill" className="text-[#FF0033]" />
          <span className="text-xs font-medium">YouTube</span>
        </span>
        <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/75 bg-black/45 text-white shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16">
            <Play size={26} weight="fill" />
          </span>
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-3 sm:p-8">
          <button
            type="button"
            aria-label={isAr ? "إغلاق نافذة الفيديو" : "Close video preview"}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/75"
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="youtube-review-title"
            tabIndex={-1}
            className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#181818] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-white sm:px-5">
              <h2 id="youtube-review-title" className="text-sm font-semibold sm:text-base">{title}</h2>
              <button
                ref={closeRef}
                type="button"
                aria-label={isAr ? "إغلاق" : "Close"}
                onClick={() => setOpen(false)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="relative aspect-video w-full overflow-hidden bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
                title={title}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
