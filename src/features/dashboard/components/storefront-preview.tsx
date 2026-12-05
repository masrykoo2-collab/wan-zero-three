"use client";

import { useState } from "react";
import Image from "next/image";
import type { DashboardData } from "../types";
import styles from "../styles/class-names";

const sectionLabel: Record<string, string> = {
  hero: "السلايدر الرئيسي",
  identity: "هوية One Zero Three",
  categories: "الفئات",
  partners: "العلامات المتعاونة",
  "white-friday": "بانر الجمعة البيضاء",
  offers: "العروض",
};

export function StorefrontPreview({ data, onOpenPreview }: { data: DashboardData; onOpenPreview: () => void }) {
  const [mobile, setMobile] = useState(false);
  const activeSlide = data.slides.find((slide) => slide.enabled);
  const banner = data.banners.find((item) => item.enabled);
  const offer = data.offers.find((item) => item.enabled);
  const shownSections = data.homepageOrder.filter((id) => data.sectionVisibility[id] !== false);

  return (
    <aside className={styles.previewCol}>
      <div className={styles.previewCard}>
        <div className={styles.previewHead}>
          <strong>معاينة من بيانات المتجر</strong>
          <div className={styles.segmented} role="group" aria-label="حجم المعاينة">
            <button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)}>Desktop</button>
            <button type="button" aria-pressed={mobile} onClick={() => setMobile(true)}>Mobile</button>
          </div>
        </div>
        <div className={styles.previewStage}>
          <div className={`${styles.device} ${mobile ? styles.deviceMobile : ""}`}>
            <div className={styles.deviceTop}>ONE ZERO THREE</div>
            {shownSections.map((id) => {
              if (id === "hero" && activeSlide) return (
                <div className={styles.deviceHero} key={id}>
                  <Image src={activeSlide.image} alt={activeSlide.imageAlt.ar} fill sizes="(max-width: 850px) 90vw, 355px" />
                  <span>{activeSlide.eyebrow.ar} · {activeSlide.title.ar}</span>
                </div>
              );
              if (id === "identity") return (
                <div className={styles.deviceIdentity} key={id}>
                  <bdi dir="ltr">{data.identity.brand.ar}</bdi><br />
                  <strong>{data.identity.headline.ar}</strong><br />
                  <span>{data.identity.subline.ar}</span>
                </div>
              );
              if (id === "categories") return (
                <div className={styles.deviceCategories} key={id}>
                  {data.categories.filter((item) => item.enabled).slice(0, 8).map((item) => (
                    <span className={styles.deviceCategory} key={item.id}>{item.navigationName.ar}</span>
                  ))}
                </div>
              );
              if (id === "partners") return (
                <div className={styles.deviceIdentity} key={id}>
                  {data.partners.slice(0, 4).map((partner) => partner.name).join("　·　")}
                </div>
              );
              if (id === "white-friday" && banner) return (
                <div className={styles.deviceOffer} key={id}>
                  <Image src={banner.mobileImage || banner.image} alt={banner.imageAlt.ar} fill sizes="(max-width: 850px) 90vw, 355px" />
                </div>
              );
              if (id === "offers" && offer) return (
                <div className={styles.deviceOffer} key={id}>
                  <Image src={offer.image} alt={offer.imageAlt.ar} fill sizes="(max-width: 850px) 90vw, 355px" />
                  <span>{offer.ctaLabel.ar}</span>
                </div>
              );
              return null;
            })}
            <div className={styles.deviceFooter}>
              {data.bottomNavigation.filter((item) => item.enabled).map((item) => <span key={item.id}>{item.label.ar}</span>)}
            </div>
          </div>
        </div>
        <p className={styles.previewFootnote}>
          معاينة مبسطة؛ الصور والبيانات من ملفات المتجر، والتعديلات تظهر هنا كمسودة فقط.
        </p>
        <div className={styles.previewButtons}>
          <button type="button" className={styles.button} onClick={onOpenPreview}>معاينة مكبّرة</button>
          <button type="button" className={`${styles.button} ${styles.buttonQuiet}`} onClick={() => setMobile((value) => !value)}>تبديل العرض</button>
        </div>
        <div className={styles.previewFootnote}>
          ترتيب الأقسام الظاهر: {shownSections.map((id) => sectionLabel[id] ?? id).join(" ← ") || "لا توجد أقسام ظاهرة"}
        </div>
      </div>
    </aside>
  );
}
