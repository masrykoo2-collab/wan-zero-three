import Image from "next/image";
import type { Locale } from "@/lib/i18n/routing";
import { BRAND_PARTNERS } from "@/lib/commerce/data/brand-partners";

interface BrandPartnersSliderProps {
  locale: Locale;
}

export function BrandPartnersSlider({ locale }: BrandPartnersSliderProps) {
  const isAr = locale === "ar";

  return (
    <section aria-labelledby="brand-partners-title" className="px-4 py-6 sm:px-6 lg:py-8">
      <div className="mx-auto max-w-[var(--max-width-content)]">
        <div className="mb-4 text-center">
          <h2 id="brand-partners-title" className="text-heading-5 text-ink-primary sm:text-heading-4">
            {isAr ? "شركاء النجاح" : "Partner brands"}
          </h2>
          <p className="text-caption mt-1 text-ink-secondary" dir="ltr">
            Selected brands
          </p>
        </div>

        <div
          className="partner-marquee-viewport rounded-2xl border border-card-border bg-card px-3 py-4 sm:px-5"
          dir="ltr"
          aria-label={isAr ? "علامات تجارية مشاركة" : "Partner brands"}
        >
          <div className={`partner-marquee-track ${isAr ? "partner-marquee-rtl" : "partner-marquee-ltr"}`}>
            {[false, true].map((duplicate) => (
              <div
                key={duplicate ? "duplicate" : "primary"}
                className={`partner-marquee-group ${duplicate ? "partner-marquee-duplicate" : ""}`}
                role="list"
                aria-label={duplicate ? undefined : isAr ? "شركاء النجاح" : "Partner brands"}
                aria-hidden={duplicate || undefined}
              >
                {BRAND_PARTNERS.map((brand) => (
                  <div
                    key={`${duplicate ? "duplicate-" : ""}${brand.id}`}
                    role="listitem"
                    aria-label={brand.name}
                    className="flex h-20 w-36 shrink-0 items-center justify-center rounded-xl border border-card-border bg-canvas px-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 sm:h-24 sm:w-44"
                  >
                    {brand.logoPath ? (
                      <Image
                        src={brand.logoPath}
                        alt={brand.name}
                        width={160}
                        height={64}
                        sizes="176px"
                        className="max-h-14 w-full object-contain"
                      />
                    ) : (
                      <span className="flex flex-col items-center gap-1 text-center">
                        <span className="text-caption font-semibold text-ink-primary" dir="ltr">
                          {brand.name}
                        </span>
                        <span className="text-[10px] text-ink-muted">
                          {isAr ? "الشعار الرسمي قيد الإضافة" : "Official logo pending"}
                        </span>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
