"use client";

import {
  ArrowSquareOut,
  Article,
  Barcode,
  BellSimple,
  ChartLineUp,
  GearSix,
  House,
  ImageSquare,
  ListBullets,
  Tag,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import styles from "../styles/class-names";

const futureGroups = [
  { title: "الكتالوج", items: [[Barcode, "المنتجات"], [Tag, "التصنيفات"], [UsersThree, "العلامات التجارية"]] as const },
  { title: "المتجر", items: [[ChartLineUp, "الطلبات"], [BellSimple, "العملاء"]] as const },
  { title: "المحتوى والإعدادات", items: [[ImageSquare, "مكتبة الوسائط"], [Article, "الصفحات والسياسات"], [GearSix, "إعدادات عامة"]] as const },
];

export function DashboardSidebar({
  open,
  onClose,
  onOverview,
  onSection,
}: {
  open: boolean;
  onClose: () => void;
  onOverview: () => void;
  onSection: (id: string) => void;
}) {
  return (
    <>
      <button
        type="button"
        className={`${styles.scrim} ${open ? styles.scrimVisible : ""}`}
        onClick={onClose}
        aria-label="إغلاق القائمة"
      />
      <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`} aria-label="قائمة الإدارة">
        <div className={styles.brand}>
          <span className={styles.brandMark}>103</span>
          <span className={styles.brandText}>ONE ZERO THREE<small>إدارة المتجر</small></span>
          <button type="button" className={`${styles.iconButton} ${styles.mobileClose}`} onClick={onClose} aria-label="إغلاق القائمة">
            <X size={17} />
          </button>
        </div>
        <p className={styles.navLabel}>نظرة عامة</p>
        <div className={styles.navList}>
          <button type="button" className={styles.navButton} onClick={() => { onOverview(); onClose(); }}>
            <House weight="regular" /> ملخص المتجر
          </button>
        </div>
        <p className={styles.navLabel}>إدارة الصفحة الرئيسية</p>
        <div className={styles.navList}>
          <button type="button" className={`${styles.navButton} ${styles.active}`} onClick={() => { onSection("overview"); onClose(); }}>
            <ListBullets /> محتوى الصفحة الرئيسية
          </button>
        </div>
        {futureGroups.map((group) => (
          <div key={group.title}>
            <p className={styles.navLabel}>{group.title}</p>
            <div className={styles.navList}>
              {group.items.map(([Icon, label]) => (
                <button type="button" key={label} className={styles.navButton} disabled title="قسم مستقبلي غير مفعّل">
                  <Icon /> {label}<span className={styles.soon}>لاحقًا</span>
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className={styles.sideNote}>
          <strong><ArrowSquareOut size={14} style={{ verticalAlign: "middle", marginInlineEnd: 4 }} /> صلاحية الإدارة</strong>
          لا يوجد تسجيل دخول أو صلاحيات في المشروع حاليًا. هذا المسار غير محمي.
        </div>
      </aside>
    </>
  );
}
