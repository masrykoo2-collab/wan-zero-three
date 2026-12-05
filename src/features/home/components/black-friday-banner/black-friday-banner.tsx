import Image from "next/image";
import { WHITE_FRIDAY_BANNER } from "./data";

export function BlackFridayBanner() {
  return (
    <section id="black-friday" className="px-4 py-4 sm:px-6 lg:py-6">
      <div className="mx-auto w-full max-w-[var(--max-width-content)] md:max-w-[1728px]">
        <figure className="relative aspect-[2.5/1] min-h-36 overflow-hidden rounded-2xl border border-card-border bg-card shadow-[var(--shadow-card)] sm:aspect-[3.2/1] sm:min-h-56 md:aspect-[96/25] md:min-h-0">
          <picture>
            <source media="(min-width: 768px)" srcSet={WHITE_FRIDAY_BANNER.desktopImage} />
            <Image
              src={WHITE_FRIDAY_BANNER.image}
              alt={WHITE_FRIDAY_BANNER.imageAlt}
              fill
              sizes="(max-width: 640px) 100vw, 1200px"
              className="object-contain object-center"
            />
          </picture>
        </figure>
      </div>
    </section>
  );
}
