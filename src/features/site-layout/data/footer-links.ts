import { INFO_PAGES, type InfoPageSlug } from "./info-pages";

const policies = ["returns", "shipping", "after-sales"] as const satisfies readonly InfoPageSlug[];
const about = ["contact", "about", "location"] as const satisfies readonly InfoPageSlug[];

export const FOOTER_LINK_GROUPS = [
  {
    id: "policies",
    title: { ar: "السياسات والخدمات", en: "Policies and services" },
    links: [
      ...policies.map((slug) => ({ href: `/info/${slug}`, label: INFO_PAGES[slug].title })),
      { href: "/privacy", label: INFO_PAGES.privacy.title },
      { href: "/data-deletion", label: INFO_PAGES["data-deletion"].title },
    ],
  },
  {
    id: "about",
    title: { ar: "عن المتجر", en: "About the store" },
    links: about.map((slug) => ({ href: `/info/${slug}`, label: INFO_PAGES[slug].title })),
  },
] as const;
