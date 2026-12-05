"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

/** Realistic layered scalloped Verified seal with animated pulse ring and stroke draw. */
function VerifiedSeal({ visible }: { visible: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-8 w-8 shrink-0 items-center justify-center sm:h-9 sm:w-9",
        visible && "verified-seal-enter"
      )}
    >
      {/* Outer verification pulse halo */}
      <span className="verified-pulse-ring absolute inset-0 rounded-full bg-[#2563EB]/25" />

      {/* Realistic multi-layer scalloped badge */}
      <svg
        viewBox="0 0 36 36"
        className="relative h-full w-full drop-shadow-[0_4px_10px_rgba(37,99,235,0.4)]"
      >
        <defs>
          <linearGradient id="verifiedSealGrad" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="verifiedRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.75)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.12)" />
          </linearGradient>
        </defs>

        {/* Scalloped 12-point star seal */}
        <path
          d="M18 2.2L21.3 4.8L25.4 4.1L27.1 7.9L31.1 9.1L30.8 13.3L33.8 16.2L31.6 19.8L32.8 23.8L29.1 25.9L28.5 30L24.3 30.3L21.8 33.7L18 32L14.2 33.7L11.7 30.3L7.5 30L6.9 25.9L3.2 23.8L4.4 19.8L2.2 16.2L5.2 13.3L4.9 9.1L8.9 7.9L10.6 4.1L14.7 4.8L18 2.2Z"
          fill="url(#verifiedSealGrad)"
          stroke="url(#verifiedRimGrad)"
          strokeWidth="1.2"
        />

        {/* Inner specular ring */}
        <circle
          cx="18"
          cy="18"
          r="10.5"
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="0.9"
        />

        {/* Top glass highlight */}
        <ellipse cx="18" cy="11.5" rx="6.5" ry="3" fill="rgba(255,255,255,0.16)" />

        {/* Crisp animated checkmark */}
        <path
          d="M13 18.4L16.3 21.7L23.4 14.4"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(visible && "verified-check-path")}
        />
      </svg>
    </span>
  );
}

export function BrandStatement() {
  const t = useTranslations("statement");
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="px-4 py-3 sm:px-6 sm:py-4">
      <div className="mx-auto max-w-[var(--max-width-content)]">
        <div
          ref={ref}
          className={cn(
            "glass-showcase glass-sheen-sweep group relative overflow-hidden rounded-2xl px-5 py-5 text-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 sm:px-8 sm:py-6",
            visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          )}
        >
          {/* Diffused ambient glass depth orbs (clipped inside container) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -start-10 h-36 w-36 rounded-full bg-accent/15 blur-2xl transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-125"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 -end-10 h-40 w-40 rounded-full bg-accent-dark/20 blur-2xl transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-125"
          />

          <div className="relative z-10 flex flex-col items-center justify-center gap-2">
            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <VerifiedSeal visible={visible} />
              <p className="text-heading-5 sm:text-heading-4 text-balance font-bold text-ink-primary">
                <bdi dir="ltr">{t("brand")}</bdi>{" "}
                <span className="text-accent">{t("headline")}</span>
              </p>
            </div>
            <p className="text-body-sm max-w-[680px] text-pretty text-ink-secondary">
              {t("subline")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
