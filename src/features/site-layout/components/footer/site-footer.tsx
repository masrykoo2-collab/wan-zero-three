import { Suspense } from "react";
import { useLocale, useTranslations } from "next-intl";
import { BrandMark } from "@/shared/components";
import { FooterLinks } from "./footer-links";
import { FooterSocialBar, type SocialLinkItem } from "../social-links";

export function SiteFooter({
  logoUrl,
  socialUrls,
}: {
  logoUrl?: string | null;
  socialUrls?: Partial<Record<SocialLinkItem["id"], string>>;
} = {}) {
  const t = useTranslations("footer");
  const locale = useLocale();
  const isAr = locale === "ar";

  return (
    <footer className="border-t border-card-border bg-card px-4 pt-8 pb-28 sm:px-6 md:py-10">
      <div className="mx-auto max-w-[var(--max-width-content)]">
        <Suspense fallback={null}>
          <FooterLinks />
        </Suspense>
        <div className="flex flex-col items-start justify-between gap-5 pt-7 sm:flex-row sm:items-center">
          <div>
            <BrandMark logoUrl={logoUrl} />
            <p className="text-body-sm mt-2 text-ink-secondary">{t("tagline")}</p>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <FooterSocialBar isAr={isAr} urls={socialUrls} />
            <p className="text-caption text-ink-muted">{t("copyright")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
