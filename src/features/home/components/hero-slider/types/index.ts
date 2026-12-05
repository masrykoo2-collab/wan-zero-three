import type { LocalizedString } from "@/types/commerce";

export interface HeroSlideItem {
  id: string;
  eyebrow: LocalizedString;
  title: LocalizedString;
  subtitle: LocalizedString;
  ctaLabel: LocalizedString;
  ctaHref: string;
  image: string;
  desktopImage: string;
  imageAlt: LocalizedString;
  theme: "light" | "slate" | "dark";
}
