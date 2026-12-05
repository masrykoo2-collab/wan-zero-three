"use client";

import { useEffect, useState } from "react";

interface OfferCountdownProps {
  endsAt: string;
  isAr: boolean;
}

export function OfferCountdown({ endsAt, isAr }: OfferCountdownProps) {
  const [remaining, setRemaining] = useState<number | null>(null);
  const endTimestamp = Date.parse(endsAt);

  useEffect(() => {
    if (!Number.isFinite(endTimestamp)) return;
    const update = () => setRemaining(Math.max(0, Math.floor((endTimestamp - Date.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [endTimestamp]);

  if (!Number.isFinite(endTimestamp)) return null;

  const hours = remaining === null ? "--" : String(Math.floor(remaining / 3600)).padStart(2, "0");
  const minutes = remaining === null ? "--" : String(Math.floor((remaining % 3600) / 60)).padStart(2, "0");
  const seconds = remaining === null ? "--" : String(remaining % 60).padStart(2, "0");

  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-3 py-2 backdrop-blur-sm">
      <span className="text-xs font-medium text-white/90">
        {remaining === 0
          ? isAr ? "انتهى العرض" : "Offer ended"
          : isAr ? "ينتهي العرض خلال" : "Offer ends in"}
      </span>
      {remaining !== 0 && (
        <span className="font-mono text-sm font-semibold tabular-nums text-white" dir="ltr" aria-label={isAr ? `${hours} ساعة و${minutes} دقيقة و${seconds} ثانية` : `${hours} hours ${minutes} minutes ${seconds} seconds`}>
          {hours}:{minutes}:{seconds}
          <span className="sr-only"> {isAr ? "ساعة دقيقة ثانية" : "hours minutes seconds"}</span>
        </span>
      )}
    </div>
  );
}
