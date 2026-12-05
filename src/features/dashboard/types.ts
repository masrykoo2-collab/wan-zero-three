import type { CategoryIconKey, LocalizedString } from "@/types/commerce";

export interface DashboardSlide {
  id: string;
  eyebrow: LocalizedString;
  title: LocalizedString;
  subtitle: LocalizedString;
  ctaLabel: LocalizedString;
  ctaHref: string;
  image: string;
  imageAlt: LocalizedString;
  theme: "light" | "slate" | "dark";
  enabled: boolean;
}

export interface DashboardCategory {
  id: string;
  slug: string;
  name: LocalizedString;
  description: LocalizedString;
  image: string;
  navigationName: LocalizedString;
  bannerImage: string;
  icon?: CategoryIconKey;
  productCategorySlug?: string;
  comingSoon?: boolean;
  sortOrder: number;
  enabled: boolean;
  productCount: number;
}

export interface DashboardBanner {
  id: string;
  title: LocalizedString;
  subtitle: LocalizedString;
  image: string;
  mobileImage: string;
  imageAlt: LocalizedString;
  href: string;
  enabled: boolean;
  startsAt: string;
  endsAt: string;
}

export interface DashboardOffer {
  id: string;
  title: LocalizedString;
  description: LocalizedString;
  href: string;
  image: string;
  imageAlt: LocalizedString;
  ctaLabel: LocalizedString;
  discountPercent: number;
  enabled: boolean;
}

export interface DashboardLink {
  id: string;
  label: LocalizedString;
  href: string;
  enabled: boolean;
}

export interface DashboardInfoPage {
  id: string;
  title: LocalizedString;
  intro: LocalizedString;
  details: LocalizedString[];
  href: string;
  unavailable: boolean;
}

export interface DashboardNavItem extends DashboardLink {
  icon: string;
  action?: "category-sheet" | "whatsapp";
}

export interface DashboardPartner {
  id: string;
  name: string;
  logoPath?: string;
}

export interface DashboardData {
  announcement: { text: LocalizedString; href: string; enabled: boolean };
  slides: DashboardSlide[];
  identity: { brand: LocalizedString; headline: LocalizedString; subline: LocalizedString };
  categories: DashboardCategory[];
  banners: DashboardBanner[];
  offers: DashboardOffer[];
  informationPages: DashboardInfoPage[];
  contact: { footerTagline: LocalizedString; whatsappConfigured: boolean; socialLinks: DashboardLink[] };
  bottomNavigation: DashboardNavItem[];
  partners: DashboardPartner[];
  homepageOrder: string[];
  sectionVisibility: Record<string, boolean>;
}

