"use client";

import { useEffect, useState } from "react";
import { MagnifyingGlass, Globe, User } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/routing";
import { BrandMark } from "@/shared/components";
import { localeHref } from "@/lib/i18n/locale-href";
import { HOME_CATEGORIES } from "../category-section";
import { SearchModal } from "./search-modal";

interface HomeHeaderProps {
  locale: Locale;
  /** DB store_settings.logo_url; static logo when absent. */
  logoUrl?: string | null;
}

export function HomeHeader({ locale, logoUrl }: HomeHeaderProps) {
  const t = useTranslations("header");
  const tA11y = useTranslations("a11y");
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const nextLocale: Locale = locale === "ar" ? "en" : "ar";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header id="top" className="sticky top-0 z-[var(--z-sticky)] px-4 pt-3 sm:px-6">
        <div className="mx-auto max-w-[var(--max-width-content)]">
          <nav
            aria-label="Primary"
            className="glass flex h-16 items-center justify-between gap-2 rounded-2xl px-3.5 shadow-[var(--shadow-card)] sm:px-6"
          >
            {/* Brand Logo */}
            <a
              href={localeHref(locale, "/#top")}
              className="inline-flex min-h-[44px] items-center rounded-xl px-1"
            >
              <BrandMark logoUrl={logoUrl} />
            </a>

            {/* Desktop intentional section navigation */}
            <ul className="hidden items-center gap-1 md:flex">
              <li>
                <a
                  href={localeHref(locale, "/#categories")}
                  className="text-label inline-flex min-h-[44px] items-center rounded-xl px-4 text-ink-secondary transition-colors duration-200 hover:bg-card hover:text-ink-primary active:scale-[0.98]"
                >
                  {t("categories")}
                </a>
              </li>
              <li>
                <a
                  href={localeHref(locale, "/#black-friday")}
                  className="text-label inline-flex min-h-[44px] items-center rounded-xl px-4 text-ink-secondary transition-colors duration-200 hover:bg-card hover:text-ink-primary active:scale-[0.98]"
                >
                  {t("blackFriday")}
                </a>
              </li>
              <li>
                <a
                  href={localeHref(locale, "/#promo-tiles")}
                  className="text-label inline-flex min-h-[44px] items-center rounded-xl px-4 text-ink-secondary transition-colors duration-200 hover:bg-card hover:text-ink-primary active:scale-[0.98]"
                >
                  {t("offers")}
                </a>
              </li>
            </ul>

            {/* Search Icon + Account + Language Switcher */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={tA11y("searchOpen")}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-card-border bg-card text-ink-primary transition-all duration-200 hover:border-border-interactive active:scale-[0.98]"
              >
                <MagnifyingGlass size={20} weight="bold" aria-hidden="true" />
              </button>

              <Link
                href="/account"
                aria-label={tA11y("accountOpen")}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-card-border bg-card text-ink-primary transition-all duration-200 hover:border-border-interactive active:scale-[0.98]"
              >
                <User size={20} weight="bold" aria-hidden="true" />
              </Link>

              <Link
                href={pathname || "/"}
                locale={nextLocale}
                aria-label={tA11y("switchLanguage")}
                className="text-label-sm sm:text-label inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-card-border bg-card px-3 text-ink-primary transition-all duration-200 hover:border-border-interactive active:scale-[0.98] sm:px-3.5"
              >
                <Globe size={18} className="text-accent" aria-hidden="true" />
                <span>{tA11y("switchLanguage")}</span>
              </Link>
            </div>
          </nav>
        </div>
      </header>

      <SearchModal
        open={searchOpen}
        query={query}
        onQueryChange={setQuery}
        onClose={() => setSearchOpen(false)}
        categories={HOME_CATEGORIES}
        locale={locale}
      />
    </>
  );
}
