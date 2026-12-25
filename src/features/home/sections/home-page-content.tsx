import { connection } from "next/server";
import type { Locale } from "@/lib/i18n/routing";
import {
  getDbBanners,
  getHomeProductListSlugs,
  type DbBanner,
  type HomeListKey,
} from "@/lib/supabase/content-server";
import {
  IS_SUPABASE_CATALOG,
  listSupabaseBestSellers,
  listSupabaseFeaturedProducts,
  listSupabaseNewArrivals,
  listSupabaseProductsBySlugs,
} from "@/lib/supabase/catalog-server";
import { PRODUCTS } from "@/lib/commerce/data/products";
import type { Product } from "@/types/commerce";
import { HeroSlider } from "../components/hero-slider";
import type { HeroSlideItem } from "../components/hero-slider/types";
import { BrandStatement } from "../components/brand-statement";
import { CategorySection } from "../components/category-section";
import { FeaturedProducts } from "./featured-products";
import { ProductRail } from "./product-rail";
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

/**
 * One home rail: dashboard-curated order when home_product_lists has
 * active rows for it (migration 0019), otherwise the automatic
 * selection. Static catalog: newest by addedAt / real salesCount.
 */
async function homeRail(listKey: HomeListKey): Promise<Product[]> {
  if (!IS_SUPABASE_CATALOG) {
    return listKey === "new_arrivals"
      ? [...PRODUCTS]
          .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
          .slice(0, 8)
      : PRODUCTS.filter((p) => (p.salesCount ?? 0) > 0)
          .sort((a, b) => (b.salesCount ?? 0) - (a.salesCount ?? 0))
          .slice(0, 8);
  }
  const slugs = await getHomeProductListSlugs(listKey);
  if (slugs) {
    const curated = await listSupabaseProductsBySlugs(slugs);
    if (curated.length > 0) return curated;
  }
  return listKey === "new_arrivals"
    ? listSupabaseNewArrivals(8)
    : listSupabaseBestSellers(8);
}

export async function HomePageContent({ locale }: HomePageContentProps) {
  // CATALOG_SOURCE=supabase: render per-request so dashboard banner /
  // featured edits show immediately (caller wraps this in Suspense).
  if (IS_SUPABASE_CATALOG) await connection();

  const [banners, featured, newArrivals, bestSellers] = IS_SUPABASE_CATALOG
    ? await Promise.all([
        getDbBanners("hero"),
        listSupabaseFeaturedProducts(8),
        homeRail("new_arrivals"),
        homeRail("best_sellers"),
      ])
    : [[], undefined, await homeRail("new_arrivals"), await homeRail("best_sellers")];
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

        {/* H. New arrivals, then best sellers (curated from the
            dashboard when set, automatic otherwise; hidden when empty) */}
        <ProductRail
          locale={locale}
          id="new-arrivals"
          eyebrow={{ ar: "لسه واصل", en: "JUST LANDED" }}
          title={{ ar: "وصل حديثًا", en: "New Arrivals" }}
          products={newArrivals}
        />
        <ProductRail
          locale={locale}
          id="best-sellers"
          eyebrow={{ ar: "اختيار عملائنا", en: "CUSTOMER FAVOURITES" }}
          title={{ ar: "الأكثر مبيعًا", en: "Best Sellers" }}
          products={bestSellers}
        />
    </div>
  );
}
