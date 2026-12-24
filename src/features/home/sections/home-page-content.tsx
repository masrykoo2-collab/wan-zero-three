import { connection } from "next/server";
import type { Locale } from "@/lib/i18n/routing";
import { getDbBanners, type DbBanner } from "@/lib/supabase/content-server";
import {
  IS_SUPABASE_CATALOG,
  listSupabaseFeaturedProducts,
} from "@/lib/supabase/catalog-server";
import { HeroSlider } from "../components/hero-slider";
import type { HeroSlideItem } from "../components/hero-slider/types";
import { BrandStatement } from "../components/brand-statement";
import { CategorySection } from "../components/category-section";
import { FeaturedProducts } from "./featured-products";
import { BrandPartnersSlider } from "../components/brand-partners-slider";
import { BlackFridayBanner } from "../components/black-friday-banner";
import { PromoTiles } from "../components/promotional-banners";

interface HomePageContentProps {
  locale: Locale;
}

/** DB hero banners -> slider slides; banners without any image are skipped. */
function bannerSlides(banners: DbBanner[]): HeroSlideItem[] {
  return banners.flatMap((banner) => {
    const image = banner.mobileImageUrl ?? banner.imageUrl;
    const desktopImage = banner.imageUrl ?? banner.mobileImageUrl;
    if (!image || !desktopImage) return [];
    const title = {
      ar: banner.title.ar ?? banner.title.en ?? "",
      en: banner.title.en ?? banner.title.ar ?? "",
    };
    return [
      {
        id: banner.id,
        eyebrow: { ar: "", en: "" },
        title,
        subtitle: {
          ar: banner.subtitle.ar ?? banner.subtitle.en ?? "",
          en: banner.subtitle.en ?? banner.subtitle.ar ?? "",
        },
        ctaLabel: { ar: "", en: "" },
        ctaHref: banner.href?.trim() || "#categories",
        image,
        desktopImage,
        imageAlt: {
          ar: title.ar || "One Zero Three",
          en: title.en || "One Zero Three",
        },
        theme: "dark" as const,
      },
    ];
  });
}

export async function HomePageContent({ locale }: HomePageContentProps) {
  // CATALOG_SOURCE=supabase: render per-request so dashboard banner /
  // featured edits show immediately (caller wraps this in Suspense).
  if (IS_SUPABASE_CATALOG) await connection();

  const [banners, featured] = IS_SUPABASE_CATALOG
    ? await Promise.all([getDbBanners("hero"), listSupabaseFeaturedProducts(8)])
    : [[], undefined];
  const slides = bannerSlides(banners);

  return (
    <div className="flex flex-col pb-10 md:pb-0">
        {/* B. Main Hero Slider (DB banners when present, else static slides) */}
        <HeroSlider locale={locale} slides={slides.length ? slides : undefined} />

        {/* C. Brand Statement ("One Zero Three — أفضل سعر في مصر") */}
        <BrandStatement />

        {/* D. Four by four grid linking all sixteen categories */}
        <CategorySection locale={locale} />

        {/* D2. Featured / best-seller products (hidden when none) */}
        <FeaturedProducts locale={locale} products={featured} />

        {/* E. Brand partners */}
        <BrandPartnersSlider locale={locale} />

        {/* F. Black Friday Promotional Banner */}
        <BlackFridayBanner />

        {/* G. Four Square Promotional Tiles (2-column grid) */}
        <PromoTiles locale={locale} />
    </div>
  );
}
