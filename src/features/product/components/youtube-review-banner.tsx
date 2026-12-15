"use client";

import { useState } from "react";
import Image from "next/image";
import { Play, YoutubeLogo } from "@phosphor-icons/react";

interface YouTubeReviewBannerProps {
  videoUrl?: string;
  coverImage?: string;
  fallbackImage: string;
  productName: string;
  locale: string;
}

// Default when a product has no own explanation video yet: the channel's
// published Short, embedded in the same box (owner request 2026-12-15:
// never open an external page). Channel: https://www.youtube.com/@oneoth
export const DEFAULT_CHANNEL_VIDEO_ID = "r0rasI_V_IU";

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
  const [playing, setPlaying] = useState(false);
  const ownVideoId = getYouTubeVideoId(videoUrl);
  const videoId = ownVideoId ?? DEFAULT_CHANNEL_VIDEO_ID;
  const title = isAr ? "شاهد فتح العلبة والمراجعة الكاملة" : "Watch the unboxing and full review";
  const coverSources = [
    coverImage,
    ownVideoId ? `https://i.ytimg.com/vi/${ownVideoId}/maxresdefault.jpg` : null,
    ownVideoId ? `https://i.ytimg.com/vi/${ownVideoId}/hqdefault.jpg` : null,
    fallbackImage,
  ].filter((src): src is string => Boolean(src));

  return (
    <section aria-label={isAr ? "فيديو شرح المنتج" : "Product explanation video"}>
      <h2 className="mb-2 text-sm font-semibold text-ink-primary">
        {isAr ? "فيديو شرح المنتج" : "Product explanation video"}
      </h2>
      <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-2xl border border-card-border bg-[#181818] shadow-[var(--shadow-card)]">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`${title}، ${productName}`}
            className="group absolute inset-0 block h-full w-full text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ReviewCoverImage sources={coverSources} />
            <span className="absolute inset-0 bg-black/15 transition-colors group-hover:bg-black/30" aria-hidden="true" />
            <span className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-white sm:start-4 sm:top-4" aria-hidden="true">
              <YoutubeLogo size={16} weight="fill" className="text-[#FF0033]" />
              <span className="text-xs font-medium">YouTube</span>
            </span>
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white" aria-hidden="true">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/75 bg-black/45 shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16">
                <Play size={26} weight="fill" />
              </span>
              {!ownVideoId && (
                <span className="text-sm font-medium">
                  {isAr ? "شاهد على قناة One Zero Three" : "Watch on the One Zero Three channel"}
                </span>
              )}
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
