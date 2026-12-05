import { Link } from "@/lib/i18n/navigation";
import type { InfoPageSlug } from "../data/info-pages";
import { INFO_PAGES } from "../data/info-pages";

export function InfoPage({ slug, locale }: { slug: InfoPageSlug; locale: string }) {
  const isAr = locale === "ar";
  const content = INFO_PAGES[slug];

  return (
    <div className="min-h-[60vh] bg-canvas px-4 py-8 pb-32 sm:px-6 sm:py-12 md:pb-16">
      <article className="mx-auto max-w-3xl rounded-2xl border border-card-border bg-card p-5 shadow-[var(--shadow-card)] sm:p-8">
        <p className="text-label-sm font-semibold text-accent">
          {content.unavailable ? isAr ? "غير متاح حالياً" : "Not available yet" : isAr ? "معلومات المتجر" : "Store information"}
        </p>
        <h1 className="text-heading-4 mt-2 text-ink-primary sm:text-heading-3">
          {content.title[isAr ? "ar" : "en"]}
        </h1>
        <p className="text-body mt-4 text-ink-secondary">
          {content.intro[isAr ? "ar" : "en"]}
        </p>
        <ul className="mt-5 grid gap-3">
          {content.details.map((detail, index) => (
            <li key={index} className="rounded-xl border border-card-border bg-canvas p-4 text-sm leading-7 text-ink-secondary">
              {detail[isAr ? "ar" : "en"]}
            </li>
          ))}
        </ul>
        <Link
          href="/"
          className="mt-7 inline-flex min-h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {isAr ? "العودة للرئيسية" : "Back to home"}
        </Link>
      </article>
    </div>
  );
}
