"use client";

import {
  ArrowCounterClockwise,
  ArrowSquareOut,
  Check,
  FloppyDisk,
  ListBullets,
  SquaresFour,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { localeHref } from "@/lib/i18n/locale-href";
import type { Locale } from "@/lib/i18n/routing";
import type { DashboardData } from "../types";
import { homepageSourceFacts } from "../data/homepage-source";
import { clearDashboardDraft, readDashboardDraft, writeDashboardDraft } from "../services/draft-storage";
import { DashboardSidebar } from "./dashboard-sidebar";
import { HomepageEditor } from "../sections/homepage-editor";
import { StorefrontPreview } from "./storefront-preview";
import styles from "../styles/class-names";

interface DashboardAppProps {
  source: DashboardData;
  locale: Locale;
}

interface DialogState {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export function DashboardApp({ source, locale }: DashboardAppProps) {
  const [data, setData] = useState(source);
  const [savedData, setSavedData] = useState(source);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState<"overview" | "homepage">("homepage");
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [notice, setNotice] = useState<{ id: number; message: string; error?: boolean } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const draft = readDashboardDraft();
      if (draft) {
        setData(draft.data);
        setSavedData(draft.data);
        setSavedAt(draft.savedAt);
      }
      setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const update = useCallback((recipe: (current: DashboardData) => DashboardData) => {
    setData((current) => recipe(current));
    setHasChanges(true);
  }, []);

  const showToast = useCallback((message: string, error = false) => {
    setNotice({ id: Date.now(), message, error });
    window.setTimeout(() => setNotice((current) => current?.message === message ? null : current), 3400);
  }, []);

  const confirm = useCallback((title: string, body: string, onConfirm: () => void) => {
    setDialog({ title, body, confirmLabel: "تأكيد", onConfirm });
  }, []);

  const saveDraft = () => {
    try {
      const draft = writeDashboardDraft(data);
      setSavedData(data);
      setSavedAt(draft.savedAt);
      setHasChanges(false);
      showToast("حُفظت المسودة على هذا المتصفح. لم تُنشر تغييرات على واجهة المتجر.");
    } catch {
      showToast("تعذر حفظ المسودة في تخزين المتصفح.", true);
    }
  };

  const restoreDraft = () => {
    confirm("استعادة بيانات مصدر المشروع؟", "سيتم تجاهل التعديلات الحالية وحذف المسودة المحفوظة محليًا، ثم إعادة تحميل بيانات ملفات المشروع.", () => {
      clearDashboardDraft();
      setData(source);
      setSavedData(source);
      setSavedAt(null);
      setHasChanges(false);
      setDialog(null);
      showToast("استُعيدت بيانات المصدر الحالية.");
    });
  };

  const undoChanges = () => {
    setData(savedData);
    setHasChanges(false);
    showToast(savedAt ? "تم الرجوع إلى آخر مسودة محفوظة." : "تم التراجع إلى بيانات مصدر المشروع.");
  };

  const metrics = useMemo(() => [
    { title: "منتجات الكتالوج", value: homepageSourceFacts.productCount, note: "من PRODUCTS" },
    { title: "فئات التصفح", value: data.categories.length, note: `${data.categories.filter((item) => item.enabled).length} ظاهرة في المسودة` },
    { title: "العروض", value: data.offers.length, note: "مقروءة من مصدر الحملات" },
    { title: "شرائح البطل", value: data.slides.length, note: `${data.slides.filter((item) => item.enabled).length} مفعّلة في المسودة` },
  ], [data]);

  return <div className={styles.shell} dir="rtl" lang="ar">
    <DashboardSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} onOverview={() => setPage("overview")} onSection={() => setPage("homepage")} />
    <div className={styles.main}>
      <header className={styles.topbar}>
        <div className={styles.topActions}>
          <button type="button" className={`${styles.iconButton} ${styles.menuButton}`} onClick={() => setSidebarOpen(true)} aria-label="فتح القائمة"><ListBullets size={18} /></button>
          <div className={styles.breadcrumb}>لوحة الإدارة <span aria-hidden> / </span><b>{page === "overview" ? "ملخص المتجر" : "إعدادات الصفحة الرئيسية"}</b></div>
        </div>
        <div className={styles.topActions}>
          <a href={localeHref(locale, "/")} className={styles.button} aria-label="العودة إلى واجهة المتجر"><ArrowSquareOut size={15} /> واجهة المتجر</a>
          <span className={styles.adminBadge}><span className={styles.avatar}>م</span>جلسة إدارة غير محمية</span>
        </div>
      </header>

      <main className={styles.content}>
        <div className={styles.pageIntro}>
          <div><p className={styles.eyebrow}>ONE ZERO THREE · لوحة المحتوى</p><h1 className={styles.pageTitle}>{page === "overview" ? "ملخص المتجر" : "إعدادات الصفحة الرئيسية"}</h1><p className={styles.pageSubtitle}>إدارة المحتوى من مصادر المشروع، مع حفظ مسودة محلية فقط.</p></div>
          <div className={styles.actions}>
            {hasChanges && <span className={styles.stateLabel} role="status">تغييرات غير محفوظة</span>}
            <button type="button" className={styles.button} disabled={!hasChanges} onClick={undoChanges}><ArrowCounterClockwise size={15} /> تراجع</button>
            <button type="button" className={`${styles.button} ${styles.buttonPrimary}`} disabled={!ready} onClick={saveDraft}><FloppyDisk size={15} /> حفظ المسودة</button>
            <button type="button" className={styles.button} onClick={restoreDraft}>استعادة المصدر</button>
          </div>
        </div>

        <div className={`${styles.notice} ${styles.noticeWarning}`} role="status">
          <span className={styles.noticeDot} />
          <span><strong>المسودات لا تُنشر على المتجر.</strong> لا توجد قاعدة بيانات أو خدمة نشر أو تسجيل دخول في المشروع. صفحة الإدارة حاليًا عامة.</span>
          <span className={styles.noticeHint}>{ready ? savedAt ? `آخر حفظ محلي: ${new Date(savedAt).toLocaleString("ar-EG")}` : "مصدر البيانات: ملفات المشروع" : "جارٍ قراءة المسودة المحلية…"}</span>
        </div>

        <div className={styles.metrics}>
          {metrics.map((metric, index) => <article className={styles.metric} key={metric.title}><div className={styles.metricTop}><span>{metric.title}</span><span className={styles.metricIcon}>{index === 0 ? <SquaresFour /> : index === 1 ? <ListBullets /> : index === 2 ? <Check /> : <span>▧</span>}</span></div><div className={styles.metricValue}>{metric.value}</div><div className={styles.metricNote}>{metric.note}</div></article>)}
        </div>

        {page === "overview" ? <section className={styles.card}><div className={styles.cardHead}><span className={styles.cardIcon}><ListBullets /></span><div className={styles.cardHeading}><h2>حالة محتوى الصفحة الرئيسية</h2><p>بيانات مباشرة من الملفات الحالية. لا يوجد مفهوم نشر أو مسودات في مصدر الموقع.</p></div></div><div className={styles.cardBody}><div className={styles.fieldGrid}><div className={styles.contactStatus}><b>لا يوجد شريط إعلان علوي</b>المكون غير معرف في واجهة المتجر الحالية.</div><div className={styles.contactStatus}><b>لا توجد صور علامات تجارية</b>{homepageSourceFacts.partnerLogoCount} من {data.partners.length} شعار متاح.</div><div className={styles.contactStatus}><b>الحفظ محلي فقط</b>تخزين المسودة في هذا المتصفح لا يعدل ملفات المتجر أو الموقع المنشور.</div><div className={styles.contactStatus}><b>المصادقة غير متوفرة</b>أي زائر يستطيع فتح صفحة الإدارة في البيئة الحالية.</div></div><div className={styles.actions} style={{ marginTop: 15 }}><button type="button" className={`${styles.button} ${styles.buttonPrimary}`} onClick={() => setPage("homepage")}>إدارة الصفحة الرئيسية</button></div></div></section> : <div className={styles.workspace}>
          <div className={styles.editor}>
            <HomepageEditor data={data} update={update} confirm={confirm} onDirty={() => setHasChanges(true)} />
          </div>
          <StorefrontPreview data={data} onOpenPreview={() => setPreviewOpen(true)} />
        </div>}
      </main>
    </div>

    {dialog && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setDialog(null); }}><section className={styles.modal} role="alertdialog" aria-modal="true" aria-labelledby="confirm-title"><header className={styles.modalHeader}><h2 id="confirm-title">{dialog.title}</h2><button type="button" className={styles.iconButton} onClick={() => setDialog(null)} aria-label="إغلاق">×</button></header><div className={styles.modalBody}>{dialog.body}</div><footer className={styles.modalActions}><button type="button" className={styles.button} onClick={() => setDialog(null)}>إلغاء</button><button type="button" className={`${styles.button} ${styles.buttonPrimary}`} onClick={() => { dialog.onConfirm(); setDialog(null); }}>{dialog.confirmLabel}</button></footer></section></div>}
    {previewOpen && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setPreviewOpen(false); }}><section className={`${styles.modal} ${styles.previewModal}`} role="dialog" aria-modal="true" aria-labelledby="preview-title"><header className={styles.modalHeader}><h2 id="preview-title">معاينة المسودة · نموذج الصفحة الرئيسية</h2><button type="button" className={styles.iconButton} onClick={() => setPreviewOpen(false)} aria-label="إغلاق">×</button></header><div className={styles.modalBody}><p>ترتيب الأقسام وحالتها يعكسان المسودة الحالية، أما واجهة المتجر الفعلية فلم تتصل بهذه الإعدادات.</p>{data.homepageOrder.map((id) => data.sectionVisibility[id] === false ? null : <div key={id} className={styles.previewSection}><b>{id === "hero" ? data.slides.find((item) => item.enabled)?.title.ar || "لا توجد شريحة ظاهرة" : id === "identity" ? `${data.identity.brand.ar} · ${data.identity.headline.ar}` : id === "categories" ? `${data.categories.filter((item) => item.enabled).length} فئة ظاهرة` : id === "partners" ? `${data.partners.length} أسماء علامات بلا شعارات معتمدة` : id === "white-friday" ? data.banners.find((item) => item.enabled)?.title.ar || "البانر مخفي" : `${data.offers.filter((item) => item.enabled).length} عروض ظاهرة`}</b><small>{id}</small></div>)}</div><footer className={styles.modalActions}><button type="button" className={styles.button} onClick={() => setPreviewOpen(false)}>إغلاق المعاينة</button></footer></section></div>}
    {notice && <div className={styles.toastRegion} aria-live="polite"><div key={notice.id} className={`${styles.toast} ${notice.error ? styles.toastError : ""}`}>{notice.message}</div></div>}
  </div>;
}
