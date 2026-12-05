"use client";

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeSlash,
  ImageSquare,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import Image from "next/image";
import { useMemo, useState } from "react";
import type { CategoryIconKey, LocalizedString } from "@/types/commerce";
import type { DashboardData } from "../types";
import styles from "../styles/class-names";

const imageOptions = [
  ["/images/hero-setup.jpg", "إعداد صوت وطاقة"],
  ["/images/smartwatch-pro.jpg", "ساعة ذكية"],
  ["/images/earbuds-pro.jpg", "إيربودز"],
  ["/images/headphones-studio.jpg", "هيدفون"],
  ["/images/powerbank-magsafe.jpg", "باور بانك"],
  ["/images/creator-rig.jpg", "معدات صناعة المحتوى"],
  ["/images/projector-mini.jpg", "بروجيكتور"],
  ["/images/white-friday.svg", "بانر الجمعة البيضاء"],
  ["/images/phone-case-banner.svg", "جراب موبايل"],
] as const;

const categoryIcons: CategoryIconKey[] = [
  "earbuds", "smartwatch", "headphones", "charger", "powerbank", "android-case", "iphone-case", "mic",
  "lighting", "tripod", "android-tv", "projector", "gaming-stick", "led-strip", "airpods-case", "speaker",
];

const sectionNames: Record<string, string> = {
  hero: "السلايدر الرئيسي",
  identity: "هوية المتجر",
  categories: "الفئات",
  partners: "العلامات المتعاونة",
  "white-friday": "بانر الجمعة البيضاء",
  offers: "العروض",
};

function Field({ label, value, onChange, dir, placeholder, type = "text", min }: {
  label: string; value: string | number; onChange: (value: string) => void; dir?: "rtl" | "ltr"; placeholder?: string; type?: string; min?: string;
}) {
  return <label className={styles.field}><span>{label}</span><input className={styles.input} type={type} min={min} value={value} dir={dir} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} /></label>;
}

function LocalizedFields({ label, value, onChange, multiline = false }: {
  label: string; value: LocalizedString; onChange: (next: LocalizedString) => void; multiline?: boolean;
}) {
  return <div className={`${styles.field} ${styles.fieldWide}`}><span>{label}</span><div className={styles.localizedGrid}>{(["ar", "en"] as const).map((locale) => <label className={styles.localizedField} key={locale}><span className={styles.localizedTag}>{locale.toUpperCase()}</span>{multiline ? <textarea className={styles.textarea} dir={locale === "ar" ? "rtl" : "ltr"} value={value[locale]} onChange={(event) => onChange({ ...value, [locale]: event.target.value })} /> : <input className={styles.input} dir={locale === "ar" ? "rtl" : "ltr"} value={value[locale]} onChange={(event) => onChange({ ...value, [locale]: event.target.value })} />}</label>)}</div></div>;
}

function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className={styles.field}><span>{label}</span><div className={styles.imageControl}><span className={styles.itemThumb}>{value ? <Image src={value} alt="" fill sizes="48px" /> : <ImageSquare size={18} />}</span><select className={styles.select} value={value} onChange={(event) => onChange(event.target.value)}><option value="">اختر صورة من أصول المتجر</option>{imageOptions.map(([src, title]) => <option value={src} key={src}>{title}</option>)}</select></div><small className={styles.fieldHint}>{value || "لا توجد صورة محددة"}</small></label>;
}

function Icon({ children }: { children: React.ReactNode }) { return <span className={styles.cardIcon}>{children}</span>; }

function SectionCard({ id, title, description, enabled, onEnabled, icon, children }: {
  id?: string; title: string; description: string; enabled?: boolean; onEnabled?: (value: boolean) => void; icon: React.ReactNode; children: React.ReactNode;
}) {
  return <section className={styles.card} id={id}><header className={styles.cardHead}><Icon>{icon}</Icon><div className={styles.cardHeading}><h2>{title}</h2><p>{description}</p></div>{onEnabled && <label className={styles.cardControls}><span className={styles.stateLabel}>{enabled ? "ظاهر في المعاينة" : "مخفي عن المعاينة"}</span><input className={styles.sectionSwitch} type="checkbox" checked={Boolean(enabled)} onChange={(event) => onEnabled(event.target.checked)} aria-label={`إظهار ${title}`} /></label>}</header><div className={styles.cardBody}>{children}</div></section>;
}

function ItemActions({ enabled, onToggle, onMoveUp, onMoveDown, onDelete, canDelete = true }: {
  enabled?: boolean; onToggle?: (value: boolean) => void; onMoveUp?: () => void; onMoveDown?: () => void; onDelete?: () => void; canDelete?: boolean;
}) {
  return <div className={styles.itemActions}>{onMoveUp && <button className={styles.iconButton} type="button" onClick={onMoveUp} aria-label="تحريك لأعلى"><ArrowUp /></button>}{onMoveDown && <button className={styles.iconButton} type="button" onClick={onMoveDown} aria-label="تحريك لأسفل"><ArrowDown /></button>}{onToggle && <button className={styles.iconButton} type="button" onClick={() => onToggle(!enabled)} aria-label={enabled ? "إخفاء" : "إظهار"}>{enabled ? <Eye /> : <EyeSlash />}</button>}{onDelete && <button className={`${styles.iconButton} ${styles.buttonDanger}`} type="button" disabled={!canDelete} onClick={onDelete} aria-label="حذف"><Trash /></button>}</div>;
}

export function HomepageEditor({ data, update, confirm, onDirty }: {
  data: DashboardData;
  update: (recipe: (current: DashboardData) => DashboardData) => void;
  confirm: (title: string, message: string, action: () => void) => void;
  onDirty: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const activeProducts = useMemo(() => data.categories.reduce((total, category) => total + category.productCount, 0), [data.categories]);

  const toggleSection = (id: string, enabled: boolean) => {
    update((current) => ({
      ...current,
      sectionVisibility: { ...current.sectionVisibility, [id]: enabled },
      ...(id === "white-friday" ? { banners: current.banners.map((banner) => ({ ...banner, enabled })) } : {}),
    }));
    onDirty();
  };
  const patchSlide = (id: string, patch: Partial<DashboardData["slides"][number]>) => { update((c) => ({ ...c, slides: c.slides.map((x) => x.id === id ? { ...x, ...patch } : x) })); onDirty(); };
  const patchCategory = (id: string, patch: Partial<DashboardData["categories"][number]>) => { update((c) => ({ ...c, categories: c.categories.map((x) => x.id === id ? { ...x, ...patch } : x) })); onDirty(); };
  const patchBanner = (id: string, patch: Partial<DashboardData["banners"][number]>) => { update((c) => ({ ...c, banners: c.banners.map((x) => x.id === id ? { ...x, ...patch } : x) })); onDirty(); };
  const patchOffer = (id: string, patch: Partial<DashboardData["offers"][number]>) => { update((c) => ({ ...c, offers: c.offers.map((x) => x.id === id ? { ...x, ...patch } : x) })); onDirty(); };

  return <>
    <SectionCard title="شريط الإعلان العلوي" description="لا يوجد شريط إعلان مستقل في واجهة المتجر الحالية. هذه إعدادات مسودة مستقبلية فقط." icon={<span>▤</span>} enabled={data.announcement.enabled} onEnabled={(enabled) => { update((c) => ({ ...c, announcement: { ...c.announcement, enabled } })); onDirty(); }}>
      <div className={styles.contactStatus}><b>غير موجود في مصدر الواجهة الحالي</b>تفعيل هذا الخيار لا يضيف شريطًا إلى المتجر. يلزم ربطه بمكون الواجهة وخدمة الحفظ قبل النشر.</div>
      <div className={styles.divider} />
      <div className={styles.fieldGrid}><LocalizedFields label="نص الإعلان" value={data.announcement.text} onChange={(text) => { update((c) => ({ ...c, announcement: { ...c.announcement, text } })); onDirty(); }} /><Field label="الرابط" dir="ltr" value={data.announcement.href} onChange={(href) => { update((c) => ({ ...c, announcement: { ...c.announcement, href } })); onDirty(); }} placeholder="اختياري" /></div>
    </SectionCard>

    <SectionCard id="editor-hero" title="السلايدر الرئيسي" description={`${data.slides.length} شرائح من HERO_SLIDES · التعديل محفوظ كمسودة محلية فقط`} icon={<span>▧</span>} enabled={data.sectionVisibility.hero} onEnabled={(v) => toggleSection("hero", v)}>
      <div className={styles.itemList}>{data.slides.map((slide, index) => <article className={styles.itemCard} key={slide.id}>
        <div className={styles.itemSummary} role="group" aria-label={slide.title.ar || `الشريحة ${index + 1}`}>
          <span className={styles.itemThumb}>{slide.image ? <Image src={slide.image} alt="" fill sizes="48px" /> : <ImageSquare />}</span><div className={styles.itemCopy}><strong>{slide.title.ar || "شريحة بلا عنوان"}</strong><small>{slide.ctaHref || "لا يوجد رابط انتقال"}</small></div>
          <ItemActions enabled={slide.enabled} onToggle={(enabled) => patchSlide(slide.id, { enabled })} onMoveUp={() => moveItem(data.slides, index, -1, (slides) => update((c) => ({ ...c, slides })))} onMoveDown={() => moveItem(data.slides, index, 1, (slides) => update((c) => ({ ...c, slides })))} onDelete={() => confirm("حذف الشريحة؟", "سيُحذف العنصر من المسودة المحلية فقط. لا توجد تغييرات على واجهة المتجر.", () => update((c) => ({ ...c, slides: c.slides.filter((item) => item.id !== slide.id) })))} />
          <button className={styles.iconButton} type="button" onClick={() => setExpanded(expanded === slide.id ? null : slide.id)} aria-expanded={expanded === slide.id} aria-label="تحرير الشريحة">{expanded === slide.id ? "−" : "✎"}</button>
        </div>
        {expanded === slide.id && <div className={styles.itemEditor}><div className={styles.fieldGrid}>
          <LocalizedFields label="العنوان" value={slide.title} onChange={(title) => patchSlide(slide.id, { title })} />
          <LocalizedFields label="النص" value={slide.subtitle} onChange={(subtitle) => patchSlide(slide.id, { subtitle })} multiline />
          <LocalizedFields label="عنوان الزر" value={slide.ctaLabel} onChange={(ctaLabel) => patchSlide(slide.id, { ctaLabel })} />
          <LocalizedFields label="النص البديل للصورة" value={slide.imageAlt} onChange={(imageAlt) => patchSlide(slide.id, { imageAlt })} />
          <ImageField label="صورة Desktop وMobile الحالية" value={slide.image} onChange={(image) => patchSlide(slide.id, { image })} />
          <Field label="رابط الانتقال" dir="ltr" value={slide.ctaHref} onChange={(ctaHref) => patchSlide(slide.id, { ctaHref })} />
          <label className={styles.field}><span>معالجة اللون</span><select className={styles.select} value={slide.theme} onChange={(e) => patchSlide(slide.id, { theme: e.target.value as typeof slide.theme })}><option value="light">فاتح</option><option value="slate">رمادي</option><option value="dark">داكن</option></select></label>
        </div></div>}
      </article>)}</div>
      <button type="button" className={`${styles.button} ${styles.buttonQuiet} ${styles.buttonSmall}`} onClick={() => { const id = `draft-slide-${Date.now()}`; update((c) => ({ ...c, slides: [...c.slides, { id, eyebrow: { ar: "", en: "" }, title: { ar: "", en: "" }, subtitle: { ar: "", en: "" }, ctaLabel: { ar: "", en: "" }, ctaHref: "", image: "", imageAlt: { ar: "", en: "" }, theme: "light", enabled: false }] })); onDirty(); setExpanded(id); }}><Plus size={15} /> إضافة شريحة فارغة</button>
    </SectionCard>

    <SectionCard id="editor-identity" title="هوية One Zero Three" description="نصوص صفحة الهوية من ملفات الترجمة الحالية" icon={<span>◫</span>} enabled={data.sectionVisibility.identity} onEnabled={(v) => toggleSection("identity", v)}>
      <div className={styles.fieldGrid}><LocalizedFields label="اسم العلامة" value={data.identity.brand} onChange={(brand) => { update((c) => ({ ...c, identity: { ...c.identity, brand } })); onDirty(); }} /><LocalizedFields label="العبارة الرئيسية" value={data.identity.headline} onChange={(headline) => { update((c) => ({ ...c, identity: { ...c.identity, headline } })); onDirty(); }} /><LocalizedFields label="النص التعريفي" value={data.identity.subline} onChange={(subline) => { update((c) => ({ ...c, identity: { ...c.identity, subline } })); onDirty(); }} multiline /></div>
    </SectionCard>

    <SectionCard id="editor-categories" title="فئات المتجر" description={`${data.categories.length} فئة تصفح فعلية · ${activeProducts} ارتباطًا مع منتجات الكتالوج`} icon={<span>▦</span>} enabled={data.sectionVisibility.categories} onEnabled={(v) => toggleSection("categories", v)}>
      <div className={styles.contactStatus}><b>الحذف مرتبط بسلامة الكتالوج</b>الفئات المتصلة بمنتجات لا يمكن حذفها من المسودة؛ يمكن إخفاؤها بدلًا من ذلك. أسماء الفئات وروابطها هنا من بيانات BROWSE_CATEGORIES.</div>
      <div className={`${styles.itemList}`} style={{ marginTop: 10 }}>{data.categories.map((category, index) => <article className={styles.itemCard} key={category.id}>
        <div className={styles.itemSummary}><span className={styles.itemThumb}>{category.image ? <Image src={category.image} alt="" fill sizes="48px" /> : <ImageSquare />}</span><div className={styles.itemCopy}><strong>{category.navigationName.ar || "فئة بلا اسم"}</strong><small dir="ltr">{category.slug || "بدون مسار"} · {category.productCount} منتج</small></div><ItemActions enabled={category.enabled} onToggle={(enabled) => patchCategory(category.id, { enabled })} onMoveUp={() => moveItem(data.categories, index, -1, (categories) => update((c) => ({ ...c, categories })))} onMoveDown={() => moveItem(data.categories, index, 1, (categories) => update((c) => ({ ...c, categories })))} onDelete={() => {
          if (category.productCount > 0) { confirm("لا يمكن حذف هذه الفئة", `ترتبط هذه الفئة بـ ${category.productCount} منتج من الكتالوج (${category.productCategorySlug || category.slug}). أخفِها بدلًا من حذفها لتجنب روابط أو منتجات يتيمة.`, () => {}); return; }
          confirm("حذف الفئة من المسودة؟", "لن يُحذف أي منتج. قد يبقى رابط الصفحة بلا فئة بعد الربط الفعلي، لذا تأكد من مراجعة مسارات المتجر.", () => update((c) => ({ ...c, categories: c.categories.filter((item) => item.id !== category.id) })));
        }} />
        <button className={styles.iconButton} type="button" onClick={() => setExpanded(expanded === category.id ? null : category.id)} aria-label="تحرير الفئة">{expanded === category.id ? "−" : "✎"}</button></div>
        {expanded === category.id && <div className={styles.itemEditor}><div className={styles.fieldGrid}>
          <LocalizedFields label="اسم بطاقة الفئة والواجهة" value={category.navigationName} onChange={(navigationName) => patchCategory(category.id, { navigationName })} />
          <LocalizedFields label="اسم صفحة الفئة" value={category.name} onChange={(name) => patchCategory(category.id, { name })} />
          <LocalizedFields label="وصف الفئة" value={category.description} onChange={(description) => patchCategory(category.id, { description })} multiline />
          <Field label="مسار الفئة" dir="ltr" value={category.slug} onChange={(slug) => patchCategory(category.id, { slug })} />
          <ImageField label="الصورة الحالية" value={category.image} onChange={(image) => patchCategory(category.id, { image, bannerImage: image })} />
          <label className={styles.field}><span>أيقونة التنقل</span><select className={styles.select} value={category.icon ?? ""} onChange={(e) => patchCategory(category.id, { icon: (e.target.value || undefined) as CategoryIconKey | undefined })}><option value="">اختر أيقونة</option>{categoryIcons.map((icon) => <option key={icon} value={icon}>{icon}</option>)}</select></label>
        </div><p className={styles.fieldHint}>{category.productCategorySlug ? `المنتجات تأتي من التصنيف الأصلي: ${category.productCategorySlug}` : "لا يوجد ربط بمنتجات في مصدر الكتالوج الحالي."}{category.comingSoon ? " · الفئة قادمة لاحقًا" : ""}</p></div>}
      </article>)}</div>
      <button type="button" className={`${styles.button} ${styles.buttonQuiet} ${styles.buttonSmall} ${styles.addButton}`} onClick={() => { const id = `draft-category-${Date.now()}`; const empty = { ar: "", en: "" }; const last = Math.max(0, ...data.categories.map((category) => category.sortOrder)); update((c) => ({ ...c, categories: [...c.categories, { id, slug: "", name: { ...empty }, navigationName: { ...empty }, description: { ...empty }, image: "", bannerImage: "", sortOrder: last + 1, productCount: 0, enabled: false, comingSoon: true }] })); onDirty(); setExpanded(id); }}><Plus size={15} /> إضافة تصنيف فارغ</button>
    </SectionCard>

    <SectionCard id="editor-banner" title="بانرات الصفحة الرئيسية" description={`${data.banners.length} بانر فعلي · الصورة الحالية فقط، ولا توجد إعدادات موبايل أو تواريخ في المصدر`} icon={<ImageSquare />} enabled={data.banners.some((b) => b.enabled)} onEnabled={(v) => toggleSection("white-friday", v)}>
      {data.banners.length === 0 ? <div className={styles.emptyState}><strong>لا توجد بانرات معرفة.</strong>أضف بانرًا فارغًا إلى المسودة عند ربط نظام المحتوى.</div> : data.banners.map((banner) => <div className={styles.itemCard} key={banner.id}>
        <div className={styles.itemSummary}><span className={styles.itemThumb}><Image src={banner.image} alt="" fill sizes="48px" /></span><div className={styles.itemCopy}><strong>{banner.title.ar}</strong><small>{banner.href || "لا يوجد رابط مستهدف في المصدر"}</small></div><ItemActions enabled={banner.enabled} onToggle={(enabled) => { patchBanner(banner.id, { enabled }); update((c) => ({ ...c, sectionVisibility: { ...c.sectionVisibility, "white-friday": enabled } })); }} /><button className={styles.iconButton} type="button" onClick={() => setExpanded(expanded === banner.id ? null : banner.id)} aria-label="تحرير البانر">{expanded === banner.id ? "−" : "✎"}</button></div>
        {expanded === banner.id && <div className={styles.itemEditor}><div className={styles.fieldGrid}><LocalizedFields label="العنوان" value={banner.title} onChange={(title) => patchBanner(banner.id, { title })} /><LocalizedFields label="النص" value={banner.subtitle} onChange={(subtitle) => patchBanner(banner.id, { subtitle })} multiline /><LocalizedFields label="النص البديل" value={banner.imageAlt} onChange={(imageAlt) => patchBanner(banner.id, { imageAlt })} /><div className={styles.imagePair}><ImageField label="صورة Desktop" value={banner.image} onChange={(image) => patchBanner(banner.id, { image })} /><ImageField label="صورة Mobile" value={banner.mobileImage} onChange={(mobileImage) => patchBanner(banner.id, { mobileImage })} /></div><Field label="رابط مستهدف" dir="ltr" value={banner.href} onChange={(href) => patchBanner(banner.id, { href })} /><Field label="بداية العرض (اختياري)" type="datetime-local" value={banner.startsAt} onChange={(startsAt) => patchBanner(banner.id, { startsAt })} /><Field label="نهاية العرض (اختياري)" type="datetime-local" value={banner.endsAt} onChange={(endsAt) => patchBanner(banner.id, { endsAt })} /></div></div>}
      </div>)}
      <div className={styles.divider} /><div className={styles.contactStatus}>تاريخ انتهاء حملة العروض الحالي محدد في <bdi dir="ltr">src/features/offers/data.ts</bdi> فقط؛ البانر نفسه لا يقرأ تواريخ من إعدادات مستقلة.</div>
    </SectionCard>

    <SectionCard id="editor-offers" title="عروض الصفحة الرئيسية" description={`${data.offers.length} عروض فعلية من PROMO_TILES وOFFER_CAMPAIGNS`} icon={<span>◇</span>} enabled={data.sectionVisibility.offers} onEnabled={(v) => toggleSection("offers", v)}>
      <div className={styles.itemList}>{data.offers.map((offer, index) => <article className={styles.itemCard} key={offer.id}>
        <div className={styles.itemSummary}><span className={styles.itemThumb}>{offer.image && <Image src={offer.image} alt="" fill sizes="48px" />}</span><div className={styles.itemCopy}><strong>{offer.title.ar || "عرض بلا عنوان"}</strong><small>{offer.discountPercent ? `خصم ${offer.discountPercent}%` : "لا توجد نسبة في المصدر"} · {offer.href}</small></div><ItemActions enabled={offer.enabled} onToggle={(enabled) => patchOffer(offer.id, { enabled })} onMoveUp={() => moveItem(data.offers, index, -1, (offers) => update((c) => ({ ...c, offers })))} onMoveDown={() => moveItem(data.offers, index, 1, (offers) => update((c) => ({ ...c, offers })))} onDelete={() => confirm("حذف العرض من المسودة؟", "هذا لا يغير صفحة العرض أو بيانات الخصم في مصدرها.", () => update((c) => ({ ...c, offers: c.offers.filter((item) => item.id !== offer.id) })))} /><button className={styles.iconButton} type="button" onClick={() => setExpanded(expanded === offer.id ? null : offer.id)} aria-label="تحرير العرض">{expanded === offer.id ? "−" : "✎"}</button></div>
        {expanded === offer.id && <div className={styles.itemEditor}><div className={styles.fieldGrid}><LocalizedFields label="عنوان الحملة" value={offer.title} onChange={(title) => patchOffer(offer.id, { title })} /><LocalizedFields label="وصف الحملة" value={offer.description} onChange={(description) => patchOffer(offer.id, { description })} multiline /><LocalizedFields label="نص الزر والنص البديل" value={offer.ctaLabel} onChange={(ctaLabel) => patchOffer(offer.id, { ctaLabel })} /><LocalizedFields label="وصف الصورة" value={offer.imageAlt} onChange={(imageAlt) => patchOffer(offer.id, { imageAlt })} /><ImageField label="صورة العرض" value={offer.image} onChange={(image) => patchOffer(offer.id, { image })} /><Field label="رابط العرض" dir="ltr" value={offer.href} onChange={(href) => patchOffer(offer.id, { href })} /><Field label="نسبة الخصم من مصدر الحملة" type="number" min="0" value={offer.discountPercent} onChange={(v) => patchOffer(offer.id, { discountPercent: Number(v) })} /></div></div>}
      </article>)}</div>
      <button type="button" className={`${styles.button} ${styles.buttonQuiet} ${styles.buttonSmall} ${styles.addButton}`} onClick={() => { const id = `draft-offer-${Date.now()}`; update((c) => ({ ...c, offers: [...c.offers, { id, title: { ar: "", en: "" }, description: { ar: "", en: "" }, href: "", image: "", imageAlt: { ar: "", en: "" }, ctaLabel: { ar: "", en: "" }, discountPercent: 0, enabled: false }] })); onDirty(); setExpanded(id); }}><Plus size={15} /> إضافة عرض فارغ</button>
      <p className={styles.fieldHint} style={{ marginTop: 9 }}>نسبة الخصم مأخوذة من بيانات الحملة. تحريرها هنا يغير مسودة لوحة التحكم فقط ولا يغير أسعار المنتجات أو السعر النهائي.</p>
    </SectionCard>

    <SectionCard id="editor-info" title="الشروط ومعلومات التواصل" description="روابط ومحتوى INFO_PAGES والنصوص من ملفات المشروع" icon={<span>▤</span>}>
      <div className={styles.field}><span>وصف التذييل</span><div className={styles.fieldGrid}><LocalizedFields label="النص" value={data.contact.footerTagline} onChange={(footerTagline) => { update((c) => ({ ...c, contact: { ...c.contact, footerTagline } })); onDirty(); }} multiline /></div></div>
      <div className={styles.divider} />
      <div className={styles.contactStatus}><b>واتساب: {data.contact.whatsappConfigured ? "رقم مهيأ في البيئة الحالية" : "غير مهيأ"}</b>{data.contact.whatsappConfigured ? "رقم الدعم لا يظهر هنا حفاظًا على إعدادات البيئة." : "لا يوجد رقم أو حساب سوشيال رسمي في مصدر المشروع؛ لن نضيف رابطًا افتراضيًا."}</div>
      {data.contact.socialLinks.length > 0 && <div className={styles.itemList} style={{ marginTop: 10 }}>{data.contact.socialLinks.map((link) => <article className={styles.itemCard} key={link.id}><div className={styles.itemEditor}><div className={styles.fieldGrid}><LocalizedFields label="قناة التواصل" value={link.label} onChange={(label) => update((c) => ({ ...c, contact: { ...c.contact, socialLinks: c.contact.socialLinks.map((x) => x.id === link.id ? { ...x, label } : x) } }))} /><Field label="الرابط" dir="ltr" value={link.href} onChange={(href) => update((c) => ({ ...c, contact: { ...c.contact, socialLinks: c.contact.socialLinks.map((x) => x.id === link.id ? { ...x, href } : x) } }))} /></div></div></article>)}</div>}
      <button className={`${styles.button} ${styles.buttonSmall}`} type="button" style={{ marginTop: 9 }} onClick={() => { const id = `draft-contact-${Date.now()}`; update((c) => ({ ...c, contact: { ...c.contact, socialLinks: [...c.contact.socialLinks, { id, label: { ar: "", en: "" }, href: "", enabled: false }] } })); onDirty(); }}>＋ إضافة قناة تواصل فارغة</button>
      <div className={styles.divider} /><h3 className={styles.subheading}>روابط السياسات والصفحات</h3>
      <div className={styles.itemList}>{data.informationPages.map((page, index) => <article className={styles.itemCard} key={page.id}><div className={styles.itemSummary}><span className={styles.itemCopy}><strong>{page.title.ar}</strong><small>{page.href}{page.unavailable ? " · غير متاحة حاليًا" : ""}</small></span><ItemActions onMoveUp={() => moveItem(data.informationPages, index, -1, (informationPages) => update((c) => ({ ...c, informationPages })))} onMoveDown={() => moveItem(data.informationPages, index, 1, (informationPages) => update((c) => ({ ...c, informationPages })))} /><button className={styles.iconButton} type="button" onClick={() => setExpanded(expanded === page.id ? null : page.id)} aria-label="تعديل الصفحة">{expanded === page.id ? "−" : "✎"}</button></div>{expanded === page.id && <div className={styles.itemEditor}><div className={styles.fieldGrid}><LocalizedFields label="العنوان" value={page.title} onChange={(title) => update((c) => ({ ...c, informationPages: c.informationPages.map((x) => x.id === page.id ? { ...x, title } : x) }))} /><Field label="مسار الصفحة" dir="ltr" value={page.href} onChange={(href) => update((c) => ({ ...c, informationPages: c.informationPages.map((x) => x.id === page.id ? { ...x, href } : x) }))} /><LocalizedFields label="المقدمة" value={page.intro} onChange={(intro) => update((c) => ({ ...c, informationPages: c.informationPages.map((x) => x.id === page.id ? { ...x, intro } : x) }))} multiline />{page.details.map((detail, detailIndex) => <LocalizedFields key={detailIndex} label={`التفصيل ${detailIndex + 1}`} value={detail} onChange={(next) => update((c) => ({ ...c, informationPages: c.informationPages.map((x) => x.id === page.id ? { ...x, details: x.details.map((d, i) => i === detailIndex ? next : d) } : x) }))} multiline />)}</div></div>}</article>)}</div>
      <button className={`${styles.button} ${styles.buttonSmall} ${styles.addButton}`} type="button" onClick={() => { const id = `draft-policy-${Date.now()}`; update((c) => ({ ...c, informationPages: [...c.informationPages, { id, title: { ar: "", en: "" }, intro: { ar: "", en: "" }, details: [], href: "", unavailable: true }] })); onDirty(); setExpanded(id); }}>＋ إضافة صفحة سياسة فارغة</button>
    </SectionCard>

    <SectionCard id="editor-bottom" title="شريط التنقل السفلي" description={`${data.bottomNavigation.length} عناصر من مكون التنقل الحالي`} icon={<span>▱</span>}>
      <div className={styles.itemList}>{data.bottomNavigation.map((item, index) => <article className={styles.itemCard} key={item.id}><div className={styles.itemSummary}><span className={styles.cardIcon}>{item.icon.slice(0, 1)}</span><div className={styles.itemCopy}><strong>{item.label.ar}</strong><small>{item.action ? `إجراء: ${item.action}` : item.href}</small></div><ItemActions enabled={item.enabled} onToggle={(enabled) => update((c) => ({ ...c, bottomNavigation: c.bottomNavigation.map((x) => x.id === item.id ? { ...x, enabled } : x) }))} onMoveUp={() => moveItem(data.bottomNavigation, index, -1, (bottomNavigation) => update((c) => ({ ...c, bottomNavigation })))} onMoveDown={() => moveItem(data.bottomNavigation, index, 1, (bottomNavigation) => update((c) => ({ ...c, bottomNavigation })))} /><button className={styles.iconButton} type="button" onClick={() => setExpanded(expanded === item.id ? null : item.id)} aria-label="تعديل عنصر التنقل">{expanded === item.id ? "−" : "✎"}</button></div>{expanded === item.id && <div className={styles.itemEditor}><div className={styles.fieldGrid}><LocalizedFields label="الاسم" value={item.label} onChange={(label) => update((c) => ({ ...c, bottomNavigation: c.bottomNavigation.map((x) => x.id === item.id ? { ...x, label } : x) }))} /><Field label="الرابط" dir="ltr" value={item.href} onChange={(href) => update((c) => ({ ...c, bottomNavigation: c.bottomNavigation.map((x) => x.id === item.id ? { ...x, href } : x) }))} /><label className={styles.field}><span>اسم الأيقونة الحالية</span><select className={styles.select} value={item.icon} onChange={(e) => update((c) => ({ ...c, bottomNavigation: c.bottomNavigation.map((x) => x.id === item.id ? { ...x, icon: e.target.value } : x) }))}><option>House</option><option>SquaresFour</option><option>WhatsappLogo</option><option>ShoppingBag</option><option>User</option></select></label></div></div>}</article>)}</div>
      <p className={styles.fieldHint} style={{ marginTop: 9 }}>واتساب والفئات إجراءات تفاعلية وليست روابط عادية. تغيير أسماء العناصر في هذه المسودة لن يغيّر مكون التنقل المنشور.</p>
    </SectionCard>

    <SectionCard title="ترتيب أقسام الصفحة الرئيسية" description="ترتيب حقيقي من home-page-content.tsx · اسحب أو استخدم الأسهم" icon={<span>☷</span>}>
      <div className={styles.orderList}>{data.homepageOrder.map((id, index) => <div key={id} className={styles.orderItem} draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", id)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const dragged = event.dataTransfer.getData("text/plain"); update((c) => ({ ...c, homepageOrder: moveById(c.homepageOrder, dragged, id) })); onDirty(); }}><span className={styles.dragIcon}>⠿</span><div><span className={styles.orderName}>{sectionNames[id] ?? id}</span><small>{id === "partners" ? "أسماء موجودة، دون شعارات رسمية" : "ترتيب مصدر الصفحة الرئيسية"}</small></div><span className={`${styles.orderPill} ${data.sectionVisibility[id] === false ? styles.off : ""}`}>{data.sectionVisibility[id] === false ? "مخفي" : "ظاهر"}</span><button type="button" className={styles.iconButton} aria-label={data.sectionVisibility[id] === false ? "إظهار القسم" : "إخفاء القسم"} onClick={() => toggleSection(id, data.sectionVisibility[id] === false)}>{data.sectionVisibility[id] === false ? <EyeSlash /> : <Eye />}</button><button type="button" className={styles.iconButton} aria-label="تحريك القسم لأعلى" disabled={index === 0} onClick={() => { const order = [...data.homepageOrder]; [order[index - 1], order[index]] = [order[index], order[index - 1]]; update((c) => ({ ...c, homepageOrder: order })); onDirty(); }}><ArrowUp /></button><button type="button" className={styles.iconButton} aria-label="تحريك القسم لأسفل" disabled={index === data.homepageOrder.length - 1} onClick={() => { const order = [...data.homepageOrder]; [order[index + 1], order[index]] = [order[index], order[index + 1]]; update((c) => ({ ...c, homepageOrder: order })); onDirty(); }}><ArrowDown /></button></div>)}</div>
      <div className={styles.divider} /><h3 className={styles.subheading}>العلامات المتعاونة في المصدر الحالي</h3>
      <div className={styles.contactStatus}><b>{data.partners.length} أسماء · {data.partners.filter((item) => item.logoPath).length} شعارات</b>لا توجد ملفات شعارات معتمدة للعلامات في المصدر الحالي. أسماء القائمة فقط تُعرض، لذلك لن تُقدّم هنا على أنها شعارات أو شراكات موثقة.</div>
    </SectionCard>
  </>;
}

function moveItem<T>(items: T[], index: number, direction: -1 | 1, commit: (items: T[]) => void) {
  const next = index + direction;
  if (next < 0 || next >= items.length) return;
  const copy = [...items];
  [copy[index], copy[next]] = [copy[next], copy[index]];
  commit(copy);
}

function moveById(items: string[], from: string, to: string) {
  if (!items.includes(from) || from === to) return items;
  const next = [...items];
  next.splice(next.indexOf(to), 0, next.splice(next.indexOf(from), 1)[0]);
  return next;
}
