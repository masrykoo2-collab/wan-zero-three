"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { FOOTER_LINK_GROUPS } from "@/features/site-layout/data/footer-links";

export function FooterLinks() {
  const locale = useLocale();
  const pathname = usePathname();
  if (pathname !== "/") return null;

  const isAr = locale === "ar";

  return (
    <div className="grid grid-cols-2 items-start gap-x-4 gap-y-4 border-b border-card-border pb-5 sm:gap-x-10 sm:gap-y-6 sm:pb-7">
      {FOOTER_LINK_GROUPS.map((group) => <FooterLinkGroup key={group.id} title={group.title[isAr ? "ar" : "en"]} links={group.links} isAr={isAr} />)}
    </div>
  );
}

function FooterLinkGroup({
  title,
  links,
  isAr,
}: {
  title: string;
  links: readonly { href: string; label: { ar: string; en: string } }[];
  isAr: boolean;
}) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-semibold text-ink-primary">{title}</h2>
      <ul className="mt-1 grid gap-0.5 lg:mt-2 lg:grid-cols-3 lg:gap-1">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex min-h-11 min-w-0 items-center rounded-lg px-1 py-1 text-xs leading-snug text-ink-secondary transition-colors hover:bg-canvas hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-2 sm:text-sm"
            >
              {item.label[isAr ? "ar" : "en"]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
