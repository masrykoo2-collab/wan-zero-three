"use client";

import { X } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { HOME_CATEGORIES } from "../category-section";
import { CategoryIcon } from "../category-section/category-icon";

export function CategoryMenuSheet({ onClose }: { onClose: () => void }) {
  const locale = useLocale() as "ar" | "en";
  const t = useTranslations("bottomNav");
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusable = () => Array.from(
      dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
    );
    focusable()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const controls = focusable();
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] md:hidden">
      <button
        type="button"
        aria-label={t("close")}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-ink-primary/35 backdrop-blur-[2px]"
      />
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("categoryMenuTitle")}
        className="glass absolute inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+88px)] mx-auto max-h-[min(72dvh,36rem)] max-w-md overflow-y-auto rounded-2xl border border-white/70 p-3 shadow-[var(--shadow-overlay)] sm:p-4"
      >
        <div className="mb-2 flex items-center justify-between gap-3 px-1">
          <h2 className="text-base font-semibold text-ink-primary">
            {t("categoryMenuTitle")}
          </h2>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label={t("close")}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-card-border bg-card text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>
        <div className="grid grid-cols-4 gap-1 sm:gap-2">
          {HOME_CATEGORIES.map((category) => (
            <Link
              key={category.id}
              href={`/category/${category.categorySlug}`}
              onClick={onClose}
              className="group flex min-h-[74px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-center text-ink-secondary transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent active:scale-[0.98]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-canvas text-ink-primary group-hover:text-accent">
                <CategoryIcon iconKey={category.icon} />
              </span>
              <span className="text-caption line-clamp-2 text-pretty leading-4 text-ink-primary">
                {category.label[locale]}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
