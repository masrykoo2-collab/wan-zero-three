"use client";

import { useEffect, useRef, useState } from "react";

interface BorderBeamProps {
  containerRef: React.RefObject<HTMLElement | null>;
}

function buildRoundedRectPath(w: number, h: number, r: number): string {
  const inset = 1.5;
  const rw = Math.max(0, w - inset * 2);
  const rh = Math.max(0, h - inset * 2);
  const cr = Math.min(r, rw / 2, rh / 2);
  const x = inset;
  const y = inset;
  return `M ${x + cr},${y} H ${x + rw - cr} A ${cr},${cr} 0 0 1 ${x + rw},${y + cr} V ${y + rh - cr} A ${cr},${cr} 0 0 1 ${x + rw - cr},${y + rh} H ${x + cr} A ${cr},${cr} 0 0 1 ${x},${y + rh - cr} V ${y + cr} A ${cr},${cr} 0 0 1 ${x + cr},${y} Z`;
}

export function BorderBeam({ containerRef }: BorderBeamProps) {
  const [geom, setGeom] = useState<{ w: number; h: number; d: string } | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w === 0 || h === 0) return;
      const r = parseFloat(getComputedStyle(el).borderRadius) || 16;
      setGeom({ w, h, d: buildRoundedRectPath(w, h, r) });
    };

    update();
    const observer = new ResizeObserver(() => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(update);
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [containerRef]);

  if (!geom) return null;

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      viewBox={`0 0 ${geom.w} ${geom.h}`}
      aria-hidden="true"
    >
      <path d={geom.d} pathLength={100} className="beam-layer beam-bloom" />
      <path d={geom.d} pathLength={100} className="beam-layer beam-tail" />
      <path d={geom.d} pathLength={100} className="beam-layer beam-near-tail" />
      <path d={geom.d} pathLength={100} className="beam-layer beam-head" />
    </svg>
  );
}
