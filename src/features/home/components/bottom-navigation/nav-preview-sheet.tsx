"use client";

import { X } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";

interface NavPreviewSheetProps {
  title: string;
  body: string;
  onClose: () => void;
}

export function NavPreviewSheet({ title, body, onClose }: NavPreviewSheetProps) {
  const t = useTranslations("bottomNav");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[var(--z-modal)] flex items-end justify-center px-4 pb-[calc(env(safe-area-inset-bottom)+84px)] md:items-center md:pb-0"
    >
      <div
        className="absolute inset-0 bg-ink-primary/45 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="glass relative w-full max-w-md rounded-2xl p-5 shadow-[var(--shadow-overlay)]">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-heading-5 text-ink-primary">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-card-border bg-card text-ink-primary active:scale-95"
          >
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>
        <p className="text-body-sm mt-3 text-ink-secondary">{body}</p>
        <button
          type="button"
          onClick={onClose}
          className="text-label mt-5 min-h-[44px] w-full rounded-xl bg-accent px-4 py-2.5 text-accent-fg hover:bg-accent-hover active:scale-[0.98]"
        >
          {t("close")}
        </button>
      </div>
    </div>
  );
}
