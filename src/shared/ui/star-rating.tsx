/**
 * StarRating — 5-star display component (read-only).
 */

import { Star } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/utils/cn";

interface StarRatingProps {
  rating: number; // 0–5
  reviewCount?: number;
  size?: number;
  className?: string;
}

export function StarRating({ rating, reviewCount, size = 14, className }: StarRatingProps) {
  return (
    <div className={cn("flex items-center gap-1.5", className)} aria-label={`تقييم ${rating} من 5`}>
      <div className="flex items-center gap-0.5" role="presentation">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            weight={rating >= star ? "fill" : rating >= star - 0.5 ? "duotone" : "regular"}
            className={rating >= star - 0.5 ? "text-amber-400" : "text-ink-muted"}
            aria-hidden
          />
        ))}
      </div>
      {reviewCount !== undefined && (
        <span className="text-xs text-ink-secondary" dir="ltr">
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
