import type { Locale } from "@/lib/i18n/routing";
import { HeroSlider } from "../components/hero-slider";
import { BrandStatement } from "../components/brand-statement";
import { CategorySection } from "../components/category-section";
import { BrandPartnersSlider } from "../components/brand-partners-slider";
import { BlackFridayBanner } from "../components/black-friday-banner";
import { PromoTiles } from "../components/promotional-banners";

interface HomePageContentProps {
  locale: Locale;
}

export async function HomePageContent({ locale }: HomePageContentProps) {
  return (
    <div className="flex flex-col">
        {/* B. Main Hero Slider (3 slides) */}
        <HeroSlider locale={locale} />

        {/* C. Brand Statement ("One Zero Three — أفضل سعر في مصر") */}
        <BrandStatement />

        {/* D. Four by four grid linking all sixteen categories */}
        <CategorySection locale={locale} />

        {/* E. Brand partners */}
        <BrandPartnersSlider locale={locale} />

        {/* F. Black Friday Promotional Banner */}
        <BlackFridayBanner />

        {/* G. Four Square Promotional Tiles (2-column grid) */}
        <PromoTiles locale={locale} />
    </div>
  );
}
