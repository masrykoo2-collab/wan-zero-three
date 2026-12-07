"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { WHITE_FRIDAY_BANNER } from "./data";

export function BlackFridayBanner() {
  return (
    <section id="black-friday" className="px-4 py-4 sm:px-6 lg:py-6">
      <div className="mx-auto w-full max-w-[var(--max-width-content)] md:max-w-[1728px]">
        <motion.figure
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="group relative aspect-[2.5/1] min-h-36 overflow-hidden rounded-2xl border border-card-border bg-[#03161f] shadow-[var(--shadow-card)] transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-emerald-400/50 hover:shadow-[0_22px_50px_-14px_rgba(16,185,129,0.35)] sm:aspect-[3.2/1] sm:min-h-56 md:aspect-[96/25] md:min-h-0"
        >
          <picture>
            <source media="(min-width: 768px)" srcSet={WHITE_FRIDAY_BANNER.desktopImage} />
            <Image
              src={WHITE_FRIDAY_BANNER.image}
              alt={WHITE_FRIDAY_BANNER.imageAlt}
              fill
              sizes="(max-width: 640px) 100vw, 1200px"
              className="object-contain object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
            />
          </picture>
          {/* Ambient glow + diagonal light sweep on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-emerald-500/0 via-cyan-300/10 to-emerald-400/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -start-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-all duration-1000 ease-out group-hover:start-[120%] group-hover:opacity-100 motion-reduce:hidden"
          />
        </motion.figure>
      </div>
    </section>
  );
}
