import { BROWSE_CATEGORIES } from "@/lib/commerce/data/categories";
import type { HomeCategoryItem } from "../types";

/** Single source of truth is the commerce category data; the homepage consumes its navigation view. */
export const HOME_CATEGORIES: HomeCategoryItem[] = BROWSE_CATEGORIES.map(
  (category) => ({
    id: category.id,
    order: category.sortOrder,
    icon: category.icon,
    label: category.navigationName,
    categorySlug: category.slug,
  })
);
