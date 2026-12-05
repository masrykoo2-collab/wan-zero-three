import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { BROWSE_CATEGORIES } from "@/lib/commerce/data/categories";
import { BRAND_PARTNERS } from "@/lib/commerce/data/brand-partners";
import { PRODUCTS } from "@/lib/commerce/data/products";
import { HERO_SLIDES } from "@/features/home/components/hero-slider/data/slides";
import { PROMO_TILES } from "@/features/home/components/promotional-banners/data/promo-tiles";
import { OFFER_CAMPAIGNS } from "@/features/offers/data";
import { INFO_PAGES } from "@/features/site-layout/data/info-pages";
import { IS_WHATSAPP_CONFIGURED } from "@/lib/commerce/config";
import { FOOTER_LINK_GROUPS } from "@/features/site-layout/data/footer-links";
import { BOTTOM_NAVIGATION_ITEMS } from "@/features/home/components/bottom-navigation/items";
import { WHITE_FRIDAY_BANNER } from "@/features/home/components/black-friday-banner/data";
import type { DashboardData, DashboardOffer } from "../types";

const offerByHref = Object.fromEntries(
  Object.values(OFFER_CAMPAIGNS).map((offer) => [`/offers/${offer.slug}`, offer])
);

function getOffers(): DashboardOffer[] {
  return PROMO_TILES.map((tile) => {
    const campaign = offerByHref[tile.href];
    return {
      id: tile.id,
      title: campaign?.title ?? { ar: "", en: "" },
      description: campaign?.description ?? { ar: "", en: "" },
      href: tile.href,
      image: tile.image,
      imageAlt: tile.imageAlt,
      ctaLabel: tile.ctaLabel,
      discountPercent: campaign?.discountPercent ?? 0,
      enabled: true,
    };
  });
}

export function getHomepageSource(): DashboardData {
  const infoSlugs = ["returns", "shipping", "after-sales", "contact", "about", "location"] as const;
  const footerLinks = FOOTER_LINK_GROUPS.flatMap((group) => group.links);
  const arFooter = ar.footer;
  const enFooter = en.footer;

  return {
    announcement: { text: { ar: "", en: "" }, href: "", enabled: false },
    slides: HERO_SLIDES.map((slide) => ({ ...slide, enabled: true })),
    identity: {
      brand: { ar: ar.statement.brand, en: en.statement.brand },
      headline: { ar: ar.statement.headline, en: en.statement.headline },
      subline: { ar: ar.statement.subline, en: en.statement.subline },
    },
    categories: BROWSE_CATEGORIES.map((category) => ({
      ...category,
      enabled: true,
      productCount: PRODUCTS.filter(
        (product) => product.categorySlug === (category.productCategorySlug ?? category.slug)
      ).length,
    })),
    banners: [{
      id: "white-friday",
      title: { ar: ar.blackFriday.title, en: en.blackFriday.title },
      subtitle: { ar: ar.blackFriday.subtitle, en: en.blackFriday.subtitle },
      image: WHITE_FRIDAY_BANNER.image,
      mobileImage: "",
      imageAlt: { ar: WHITE_FRIDAY_BANNER.imageAlt, en: WHITE_FRIDAY_BANNER.imageAlt },
      href: "",
      enabled: true,
      startsAt: "",
      endsAt: "",
    }],
    offers: getOffers(),
    informationPages: infoSlugs.map((slug) => ({
      id: slug,
      title: INFO_PAGES[slug].title,
      intro: INFO_PAGES[slug].intro,
      details: INFO_PAGES[slug].details,
      href: footerLinks.find((link) => link.href.endsWith(`/${slug}`))?.href ?? `/info/${slug}`,
      unavailable: Boolean(INFO_PAGES[slug].unavailable),
    })),
    contact: {
      footerTagline: { ar: arFooter.tagline, en: enFooter.tagline },
      whatsappConfigured: IS_WHATSAPP_CONFIGURED,
      socialLinks: [],
    },
    bottomNavigation: BOTTOM_NAVIGATION_ITEMS.map((item) => ({
      id: item.key,
      label: { ar: ar.bottomNav[item.key], en: en.bottomNav[item.key] },
      href: "href" in item ? item.href : "",
      icon: item.icon,
      action: "action" in item ? item.action : undefined,
      enabled: true,
    })),
    partners: BRAND_PARTNERS,
    homepageOrder: ["hero", "identity", "categories", "partners", "white-friday", "offers"],
    sectionVisibility: {
      hero: true,
      identity: true,
      categories: true,
      partners: true,
      "white-friday": true,
      offers: true,
    },
  };
}

export const homepageSourceFacts = {
  productCount: PRODUCTS.length,
  browseCategoryCount: BROWSE_CATEGORIES.length,
  offerCount: PROMO_TILES.length,
  partnerLogoCount: BRAND_PARTNERS.filter((partner) => Boolean(partner.logoPath)).length,
  hasAnnouncement: false,
  hasPersistenceBackend: false,
  hasDashboardAuthentication: false,
};
