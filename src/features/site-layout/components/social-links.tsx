"use client";

import {
  FacebookLogo,
  InstagramLogo,
  MapPin,
  TiktokLogo,
  WhatsappLogo,
  YoutubeLogo,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils/cn";

export interface SocialLinkItem {
  id: "whatsapp" | "facebook" | "instagram" | "tiktok" | "youtube" | "location";
  href: string;
  label: { ar: string; en: string };
  handle: { ar: string; en: string };
  brandHoverClass: string;
  iconColorClass: string;
}

export const STORE_LOCATION_URL = "https://share.google/ivPTpwgs3GdcCU1I7";

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "whatsapp",
    href: "https://wa.me/message/OQYJTNUZRIOOB1",
    label: { ar: "واتساب", en: "WhatsApp" },
    handle: { ar: "تواصل مباشر", en: "Direct Chat" },
    brandHoverClass:
      "hover:border-[#25D366]/60 hover:bg-[#25D366]/10 hover:text-[#25D366] hover:shadow-[0_10px_24px_-6px_rgba(37,211,102,0.45)]",
    iconColorClass: "text-[#25D366]",
  },
  {
    id: "facebook",
    href: "https://web.facebook.com/oneoth3/",
    label: { ar: "فيسبوك", en: "Facebook" },
    handle: { ar: "الصفحة الرسمية", en: "Official Page" },
    brandHoverClass:
      "hover:border-[#1877F2]/60 hover:bg-[#1877F2]/10 hover:text-[#1877F2] hover:shadow-[0_10px_24px_-6px_rgba(24,119,242,0.4)]",
    iconColorClass: "text-[#1877F2]",
  },
  {
    id: "instagram",
    href: "https://www.instagram.com/oneoth3",
    label: { ar: "إنستجرام", en: "Instagram" },
    handle: { ar: "@oneoth3", en: "@oneoth3" },
    brandHoverClass:
      "hover:border-[#E4405F]/60 hover:bg-[#E4405F]/10 hover:text-[#E4405F] hover:shadow-[0_10px_24px_-6px_rgba(228,64,95,0.4)]",
    iconColorClass: "text-[#E4405F]",
  },
  {
    id: "tiktok",
    href: "https://www.tiktok.com/@oneoth3?is_from_webapp=1&sender_device=pc",
    label: { ar: "تيك توك", en: "TikTok" },
    handle: { ar: "@oneoth3", en: "@oneoth3" },
    brandHoverClass:
      "hover:border-ink-primary/40 hover:bg-ink-primary/10 hover:text-ink-primary hover:shadow-[0_10px_24px_-6px_rgba(15,23,42,0.28)]",
    iconColorClass: "text-ink-primary",
  },
  {
    id: "youtube",
    href: "https://www.youtube.com/@oneoth",
    label: { ar: "يوتيوب", en: "YouTube" },
    handle: { ar: "@oneoth", en: "@oneoth" },
    brandHoverClass:
      "hover:border-[#FF0033]/60 hover:bg-[#FF0033]/10 hover:text-[#FF0033] hover:shadow-[0_10px_24px_-6px_rgba(255,0,51,0.4)]",
    iconColorClass: "text-[#FF0033]",
  },
  {
    id: "location",
    href: STORE_LOCATION_URL,
    label: { ar: "موقع الفرع", en: "Branch Location" },
    handle: { ar: "خرائط جوجل", en: "Google Maps" },
    brandHoverClass:
      "hover:border-accent/60 hover:bg-accent/10 hover:text-accent hover:shadow-[0_10px_24px_-6px_rgba(13,148,136,0.4)]",
    iconColorClass: "text-accent",
  },
];

export function SocialIcon({ id, size = 20 }: { id: SocialLinkItem["id"]; size?: number }) {
  switch (id) {
    case "whatsapp":
      return <WhatsappLogo size={size} weight="fill" aria-hidden="true" />;
    case "facebook":
      return <FacebookLogo size={size} weight="fill" aria-hidden="true" />;
    case "instagram":
      return <InstagramLogo size={size} weight="fill" aria-hidden="true" />;
    case "tiktok":
      return <TiktokLogo size={size} weight="fill" aria-hidden="true" />;
    case "youtube":
      return <YoutubeLogo size={size} weight="fill" aria-hidden="true" />;
    case "location":
      return <MapPin size={size} weight="fill" aria-hidden="true" />;
  }
}

export function FooterSocialBar({
  isAr,
  urls,
}: {
  isAr: boolean;
  /** DB store_settings social URLs by link id; static hrefs when absent. */
  urls?: Partial<Record<SocialLinkItem["id"], string>>;
}) {
  const footerItems = SOCIAL_LINKS.filter((item) => item.id !== "location").map(
    (item) => ({ ...item, href: urls?.[item.id]?.trim() || item.href }),
  );

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5" aria-label={isAr ? "حسابات التواصل الاجتماعي" : "Social media links"}>
      {footerItems.map((item) => {
        const label = item.label[isAr ? "ar" : "en"];
        return (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className={cn(
              "group inline-flex h-10 w-10 items-center justify-center rounded-xl border border-card-border bg-canvas shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-95 sm:h-11 sm:w-11",
              item.iconColorClass,
              item.brandHoverClass
            )}
          >
            <span className="transition-transform duration-300 group-hover:scale-110">
              <SocialIcon id={item.id} size={20} />
            </span>
          </a>
        );
      })}
    </div>
  );
}
