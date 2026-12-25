"use client";

import { useEffect } from "react";

/**
 * ملحوظة أحمد 2026-12-24: الكيبورد بياخد مساحة كبيرة ومبيبقاش باين
 * أي حاجة أثناء الكتابة. على الموبايل، أول ما حقل ياخد التركيز
 * الصفحة تسكرول لحد ما الحقل يبقى في نص الجزء الباين فوق الكيبورد.
 * (مع interactive-widget=resizes-content في الـviewport الصفحة
 * نفسها بتقصر، فالتمرير بيحسب على المساحة الباينة فعلًا.)
 */
export function KeyboardFocusGuard() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    function onFocusIn(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (window.innerWidth >= 768) return;
      const isField =
        target.tagName === "TEXTAREA" ||
        (target.tagName === "INPUT" &&
          !["checkbox", "radio", "file", "submit", "button"].includes(
            (target as HTMLInputElement).type,
          ));
      if (!isField) return;
      // نستنى الكيبورد يفتح والصفحة تقصر، وبعدين نوسط الحقل.
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (document.activeElement !== target) return;
        target.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 350);
    }

    document.addEventListener("focusin", onFocusIn);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  return null;
}
