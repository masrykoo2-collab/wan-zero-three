import { useTranslations } from "next-intl";
import type { Locale } from "@/lib/i18n/routing";
import { PROMO_TILES } from "./data/promo-tiles";
import { PromoCard } from "./promo-card";

interface PromoTilesProps {
  locale: Locale;
}

export function PromoTiles({ locale }: PromoTilesProps) {
  const t = useTranslations("promoTiles");

  return (
    <section id="promo-tiles" className="px-4 py-6 sm:px-6 lg:py-10">
      <div className="mx-auto w-full max-w-[var(--max-width-content)] md:max-w-[1728px]">
        <div>
          <p className="text-label-sm font-semibold text-accent">{t("eyebrow")}</p>
          <h2 className="text-heading-3 sm:text-heading-2 mt-1 text-ink-primary">
            {t("title")}
          </h2>
        </div>

        {/* Two columns on small screens, expanding to four cards across on desktop. */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {PROMO_TILES.map((tile) => (
            <PromoCard key={tile.id} tile={tile} locale={locale} />
          ))}
        </div>
      </div>
    </section>
  );
}
