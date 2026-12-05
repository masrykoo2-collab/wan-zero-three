import type { LocalizedString } from "@/types/commerce";

export interface PromoTileItem {
  id: string;
  href: string;
  ctaLabel: LocalizedString;
  image: string;
  desktopImage: string;
  imageAlt: LocalizedString;
  variant: "dark" | "light" | "teal" | "slate";
}
