"use client";

/**
 * Cart store — React Context over a small module-level external store.
 * No external state library required; works with Next.js App Router.
 *
 * Shipping rule (Phase 1):
 *   subtotal >= 3000 EGP → FREE
 *   subtotal <  3000 EGP → 75 EGP
 *
 * Cart lines are treated as untrusted: on load and on every add, the line is
 * re-validated against the local catalog so prices, names, images and stock
 * state cannot drift (or be tampered with via devtools/localStorage).
 *
 * Hydration uses `useSyncExternalStore` (server snapshot = empty cart) instead
 * of a setState-in-effect, which avoids both hydration mismatches and the
 * classic "empty state overwrites the saved cart" race.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { CartItem } from "@/types/commerce";
import type { CouponResult } from "@/features/commerce/contracts";
import { DEMO_COUPON, demoCommerceAdapter } from "@/features/commerce/services/demo-commerce-adapter";
import { PRODUCTS } from "@/lib/commerce/data/products";
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_COST,
} from "@/lib/commerce/config";

export { FREE_SHIPPING_THRESHOLD, SHIPPING_COST };

export const MAX_CART_QTY = 99;
const STORAGE_KEY = "ozt_cart_v1";

// ── State shape ──────────────────────────────────────────────────────────────

export interface CartState {
  items: CartItem[];
}

// ── Derived selectors (pure functions) ───────────────────────────────────────

export function computeSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

export function computeShipping(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
}

export function computeTotal(subtotal: number, shipping: number): number {
  return subtotal + shipping;
}

export function computeItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Validate a cart line against the catalog.
 * Returns null when the product/variant no longer exists or is out of stock.
 */
export function sanitizeCartItem(input: unknown): CartItem | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Partial<CartItem>;

  if (typeof candidate.productId !== "string") return null;

  const product = PRODUCTS.find((p) => p.id === candidate.productId);
  if (!product || !product.inStock) return null;

  const variant = candidate.variantId
    ? product.variants.find((v) => v.id === candidate.variantId)
    : undefined;

  // A stale variant id must not silently become another variant.
  if (candidate.variantId && !variant) return null;
  if (variant && !variant.inStock) return null;

  const rawQty = Number(candidate.quantity);
  if (!Number.isFinite(rawQty)) return null;
  const quantity = Math.min(MAX_CART_QTY, Math.max(1, Math.trunc(rawQty)));

  const unitPrice = variant?.price ?? product.price;
  if (!Number.isFinite(unitPrice) || unitPrice <= 0) return null;

  return {
    productId: product.id,
    variantId: variant?.id,
    quantity,
    unitPrice,
    name: product.name,
    image: product.image,
    variantLabel: product.variants.length > 1 ? variant?.label : undefined,
  };
}

export function sanitizeCartItems(input: unknown): CartItem[] {
  if (!Array.isArray(input)) return [];

  const merged: CartItem[] = [];
  for (const raw of input) {
    const item = sanitizeCartItem(raw);
    if (!item) continue;

    const existing = merged.find(
      (i) => i.productId === item.productId && i.variantId === item.variantId
    );
    if (existing) {
      existing.quantity = Math.min(MAX_CART_QTY, existing.quantity + item.quantity);
    } else {
      merged.push(item);
    }
  }
  return merged;
}

// ── External store ───────────────────────────────────────────────────────────

const EMPTY_ITEMS: CartItem[] = [];
let items: CartItem[] = EMPTY_ITEMS;
let storageLoaded = false;
const listeners = new Set<() => void>();

function readStoredItems(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_ITEMS;
    return sanitizeCartItems(JSON.parse(raw));
  } catch {
    return EMPTY_ITEMS;
  }
}

function ensureStorageLoaded(): void {
  if (storageLoaded || typeof window === "undefined") return;
  storageLoaded = true;
  items = readStoredItems();
  emit();
}

function emit(): void {
  for (const listener of listeners) listener();
}

function setItems(next: CartItem[]): void {
  items = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors (private mode / quota).
  }
  emit();
}

export function subscribeToCart(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Client snapshot: stable reference until the cart actually changes. */
export function getCartSnapshot(): CartItem[] {
  return items;
}

/** Server/hydration snapshot: always the empty cart. */
export function getCartServerSnapshot(): CartItem[] {
  return EMPTY_ITEMS;
}

function addItemToStore(input: CartItem): void {
  ensureStorageLoaded();
  const item = sanitizeCartItem(input);
  if (!item) return;

  const existing = items.find(
    (i) => i.productId === item.productId && i.variantId === item.variantId
  );

  if (existing) {
    setItems(
      items.map((i) =>
        i.productId === item.productId && i.variantId === item.variantId
          ? { ...i, quantity: Math.min(MAX_CART_QTY, i.quantity + item.quantity) }
          : i
      )
    );
    return;
  }

  setItems([...items, item]);
}

function removeItemFromStore(productId: string, variantId?: string): void {
  ensureStorageLoaded();
  setItems(
    items.filter(
      (i) => !(i.productId === productId && i.variantId === variantId)
    )
  );
}

function updateQtyInStore(
  productId: string,
  variantId: string | undefined,
  quantity: number
): void {
  ensureStorageLoaded();
  const qty = Math.min(MAX_CART_QTY, Math.max(1, Math.trunc(quantity)));
  if (!Number.isFinite(qty)) return;

  setItems(
    items.map((i) =>
      i.productId === productId && i.variantId === variantId
        ? { ...i, quantity: qty }
        : i
    )
  );
}

function clearStore(): void {
  ensureStorageLoaded();
  setItems(EMPTY_ITEMS);
}

// ── Context ──────────────────────────────────────────────────────────────────

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
  couponCode: string | null;
  couponDiscount: number;
  applyCoupon: (code: string) => Promise<CouponResult>;
  removeCoupon: () => void;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variantId?: string) => void;
  updateQty: (productId: string, variantId: string | undefined, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  // Read browser storage after hydration so the first client render matches
  // the server's empty snapshot. The store then notifies subscribers once.
  useEffect(() => {
    ensureStorageLoaded();
  }, []);

  const cartItems = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getCartServerSnapshot
  );

  const addItem = useCallback((item: CartItem) => addItemToStore(item), []);
  const removeItem = useCallback(
    (productId: string, variantId?: string) => {
      removeItemFromStore(productId, variantId);
      if (cartItems.length === 1 && cartItems[0].productId === productId && cartItems[0].variantId === variantId) setCoupon(null);
    },
    [cartItems]
  );
  const updateQty = useCallback(
    (productId: string, variantId: string | undefined, quantity: number) =>
      updateQtyInStore(productId, variantId, quantity),
    []
  );
  const clearCart = useCallback(() => { clearStore(); setCoupon(null); }, []);
  const applyCoupon = useCallback(async (code: string) => {
    const result = await demoCommerceAdapter.validateCoupon(code, cartItems);
    if (result.ok) setCoupon({ code: result.quote.code, discount: result.quote.discountEgp });
    return result;
  }, [cartItems]);
  const removeCoupon = useCallback(() => setCoupon(null), []);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = computeSubtotal(cartItems);
    const shipping = computeShipping(subtotal);
    const couponDiscount = coupon?.code === DEMO_COUPON.code
      ? Math.round(subtotal * DEMO_COUPON.percent) / 100
      : 0;

    return {
      items: cartItems,
      itemCount: computeItemCount(cartItems),
      subtotal,
      shipping,
      total: computeTotal(subtotal, shipping) - couponDiscount,
      couponCode: coupon?.code ?? null,
      couponDiscount,
      applyCoupon,
      removeCoupon,
      addItem,
      removeItem,
      updateQty,
      clearCart,
    };
  }, [cartItems, addItem, removeItem, updateQty, clearCart, coupon, applyCoupon, removeCoupon]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside <CartProvider>");
  }
  return ctx;
}
