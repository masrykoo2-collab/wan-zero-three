/**
 * Device-local favorites («المفضلة»): the store has no favorites
 * table yet, so loved products are kept as small snapshots in
 * localStorage on this device only — they do not sync across
 * devices or accounts. Swap this module for a Supabase table when
 * one exists; callers only use the three functions below.
 */

export interface FavoriteProduct {
  id: string;
  slug: string;
  name: { ar: string; en: string };
  image: string;
  price: number;
}

const STORAGE_KEY = "o103-favorites";
const CHANGE_EVENT = "o103-favorites-changed";

export function listFavorites(): FavoriteProduct[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FavoriteProduct =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as FavoriteProduct).id === "string" &&
        typeof (item as FavoriteProduct).slug === "string",
    );
  } catch {
    return [];
  }
}

export function isFavorite(productId: string): boolean {
  return listFavorites().some((item) => item.id === productId);
}

/** Toggle one product; returns the new loved state. */
export function toggleFavorite(product: FavoriteProduct): boolean {
  const current = listFavorites();
  const loved = current.some((item) => item.id === product.id);
  const next = loved
    ? current.filter((item) => item.id !== product.id)
    : [product, ...current];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full/blocked: the heart simply does not persist.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return !loved;
}

/** Subscribe to favorite changes (same tab + other tabs). */
export function onFavoritesChanged(listener: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}
