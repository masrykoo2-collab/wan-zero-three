import type { CategoryIconKey, LocalizedString } from "@/types/commerce";

export type { CategoryIconKey } from "@/types/commerce";

export interface HomeCategoryItem {
  id: string;
  order: number;
  icon: CategoryIconKey;
  label: LocalizedString;
  /** Unique route for this one of the sixteen browse categories. */
  categorySlug: string;
}
