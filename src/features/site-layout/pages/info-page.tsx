"use client";

import { ArrowUpRight, MapPin, NavigationArrow } from "@phosphor-icons/react";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import type { InfoPageSlug } from "../data/info-pages";
import { INFO_PAGES } from "../data/info-pages";
import { SOCIAL_LINKS, SocialIcon, STORE_LOCATION_URL } from "../components/social-links";

export function InfoPage({
  slug,
  locale,
  policyParagraphs,
}: {
  slug: InfoPageSlug;
  locale: string;
  /** DB policy body split into paragraphs; static INFO_PAGES when absent. */
  policyParagraphs?: string[];
}) {
  const isAr = locale === "ar";
  const content = INFO_PAGES[slug];

  return (
    <div className="min-h-[60vh] bg-canvas px-4 py-8 pb-32 sm:px-6 sm:py-12 md:pb-16">
      <article className="mx-auto max-w-3xl rounded-2xl border border-card-border bg-card p-5 shadow-[var(--shadow-card)] sm:p-8">
        <p className="text-label-sm font-semibold text-accent">
          {content.unavailable
            ? isAr ? "غير متاح حالياً" : "Not available yet"
            : isAr ? "معلومات المتجر" : "Store information"}
        </p>
        <h1 className="text-heading-4 mt-2 text-ink-primary sm:text-heading-3">
          {content.title[isAr ? "ar" : "en"]}
        </h1>
        {policyParagraphs?.length ? (
          <div className="mt-4 grid gap-3">
            {policyParagraphs.map((paragraph, index) => (
              <p
                key={index}
                className="text-body leading-relaxed whitespace-pre-line text-ink-secondary"
              >
                {paragraph}
              </p>
            ))}
          </div>
        ) : (
          <p className="text-body mt-4 leading-relaxed text-ink-secondary">
            {content.intro[isAr ? "ar" : "en"]}
          </p>
        )}

        {slug === "contact" && (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SOCIAL_LINKS.map((item) => {
              const label = item.label[isAr ? "ar" : "en"];
              const handle = item.handle[isAr ? "ar" : "en"];
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "group relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-card-border bg-canvas p-4 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]",
                    item.brandHoverClass
                  )}
                >
                  <span className="flex items-center gap-3.5">
                    <span
                      className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-card-border bg-card shadow-xs transition-transform duration-300 group-hover:scale-110",
                        item.iconColorClass
                      )}
                    >
                      <SocialIcon id={item.id} size={24} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-ink-primary">{label}</span>
                      <span className="block text-xs text-ink-muted">{handle}</span>
                    </span>
                  </span>
                  <ArrowUpRight
                    size={18}
                    weight="bold"
                    aria-hidden="true"
                    className="shrink-0 text-ink-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-current rtl:-scale-x-100"
                  />
                </a>
              );
            })}
          </div>
        )}

        {slug === "location" && (
          <a
            href={STORE_LOCATION_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={isAr ? "افتح موقع One Zero Three على خرائط جوجل" : "Open One Zero Three location on Google Maps"}
            className="group relative mt-6 block overflow-hidden rounded-2xl border border-card-border bg-[#0b1922] p-6 text-white shadow-[var(--shadow-card)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-accent hover:shadow-[0_20px_45px_-12px_rgba(13,148,136,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {/* Stylized map grid background */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(45,212,191,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(45,212,191,0.25) 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-accent/25 blur-3xl transition-opacity duration-500 group-hover:opacity-90"
            />
            <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent/20 text-emerald-300 ring-1 ring-emerald-400/40">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-2xl bg-emerald-400/25 motion-reduce:hidden" />
                  <MapPin size={28} weight="fill" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-base font-bold text-white sm:text-lg">
                    {isAr ? "موقع فرع One Zero Three" : "One Zero Three Branch"}
                  </p>
                  <p className="mt-0.5 text-xs text-white/75 sm:text-sm">
                    {isAr ? "اضغط هنا لفتح الموقع والاتجاهات على خرائط جوجل" : "Click here to open directions in Google Maps"}
                  </p>
                </div>
              </div>
              <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-md transition-transform duration-300 group-hover:scale-105 sm:text-sm">
                <NavigationArrow size={16} weight="fill" aria-hidden="true" />
                <span>{isAr ? "فتح الخريطة" : "Open Map"}</span>
                <ArrowUpRight size={16} weight="bold" aria-hidden="true" className="rtl:-scale-x-100" />
              </span>
            </div>
          </a>
        )}

        {!policyParagraphs?.length && content.details.length > 0 && (
          <ul className="mt-5 grid gap-3">
            {content.details.map((detail, index) => (
              <li
                key={index}
                className="rounded-xl border border-card-border bg-canvas p-4 text-sm leading-7 text-ink-secondary"
              >
                {detail[isAr ? "ar" : "en"]}
              </li>
            ))}
          </ul>
        )}

        <Link
          href="/"
          className="mt-7 inline-flex min-h-11 items-center rounded-xl bg-accent px-5 text-sm font-semibold text-white transition-all duration-200 hover:bg-accent-hover hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
        >
          {isAr ? "العودة للرئيسية" : "Back to home"}
        </Link>
      </article>
    </div>
  );
}
