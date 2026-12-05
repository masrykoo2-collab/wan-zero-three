"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  House,
  SquaresFour,
  WhatsappLogo,
  ShoppingBag,
  User,
} from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { useCart } from "@/store/cart";
import { IS_WHATSAPP_CONFIGURED } from "@/lib/commerce/config";
import { getSupportWhatsAppUrl } from "@/lib/commerce/orders";
import { NavPreviewSheet } from "./nav-preview-sheet";
import { CategoryMenuSheet } from "./category-menu-sheet";
import { BOTTOM_NAVIGATION_ITEMS, type BottomNavigationKey } from "./items";

type NavKey = BottomNavigationKey;

let navigationHydrated = false;
const hydrationListeners = new Set<() => void>();

function subscribeToHydration(listener: () => void) {
  hydrationListeners.add(listener);
  return () => hydrationListeners.delete(listener);
}

function getHydrationSnapshot() {
  return navigationHydrated;
}

function getServerHydrationSnapshot() {
  return false;
}

interface NavItem {
  key: NavKey;
  icon: React.ReactNode;
  iconActive: React.ReactNode;
  label: string;
  href?: string;
}

export function BottomNavigation() {
  const t = useTranslations("bottomNav");
  const locale = useLocale();
  const isAr = locale === "ar";
  const { itemCount } = useCart();
  const pathname = usePathname();
  const categoryButtonRef = useRef<HTMLButtonElement>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydrationSnapshot,
    getServerHydrationSnapshot
  );

  useEffect(() => {
    navigationHydrated = true;
    for (const listener of hydrationListeners) listener();
  }, []);

  // `usePathname` from next-intl excludes the locale prefix.
  function getActive(): NavKey {
    if (
      pathname === "/cart" ||
      pathname.startsWith("/cart/") ||
      pathname === "/checkout" ||
      pathname.startsWith("/checkout/") ||
      pathname === "/order" ||
      pathname.startsWith("/order/")
    ) {
      return "cart";
    }
    if (pathname === "/account" || pathname.startsWith("/account/")) {
      return "account";
    }
    if (
      pathname === "/categories" ||
      pathname.startsWith("/categories/") ||
      pathname.startsWith("/category/") ||
      pathname.startsWith("/product/")
    ) {
      return "categories";
    }
    return "home";
  }

  const active = getActive();
  const supportUrl = getSupportWhatsAppUrl(locale);
  const closeCategoryMenu = useCallback(() => {
    setCategoryMenuOpen(false);
    requestAnimationFrame(() => categoryButtonRef.current?.focus());
  }, []);

  function openWhatsApp() {
    if (IS_WHATSAPP_CONFIGURED && supportUrl) {
      window.open(supportUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setSheetOpen(true);
  }

  const icons = {
    home: [<House key="home" size={22} weight="regular" aria-hidden />, <House key="home-active" size={22} weight="fill" aria-hidden />],
    categories: [<SquaresFour key="categories" size={22} weight="regular" aria-hidden />, <SquaresFour key="categories-active" size={22} weight="fill" aria-hidden />],
    whatsapp: [<WhatsappLogo key="whatsapp" size={24} weight="fill" aria-hidden />, <WhatsappLogo key="whatsapp-active" size={24} weight="fill" aria-hidden />],
    cart: [<ShoppingBag key="cart" size={22} weight="regular" aria-hidden />, <ShoppingBag key="cart-active" size={22} weight="fill" aria-hidden />],
    account: [<User key="account" size={22} weight="regular" aria-hidden />, <User key="account-active" size={22} weight="fill" aria-hidden />],
  } satisfies Record<NavKey, [React.ReactNode, React.ReactNode]>;
  const items: NavItem[] = BOTTOM_NAVIGATION_ITEMS.map((item) => ({
    key: item.key,
    icon: icons[item.key][0],
    iconActive: icons[item.key][1],
    label: t(item.key),
    href: "href" in item ? item.href : undefined,
  }));

  return (
    <>
      <nav
        aria-label={isAr ? "التنقل السفلي" : "Mobile bottom navigation"}
        className="fixed inset-x-0 bottom-0 z-[var(--z-sticky)] px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] md:hidden"
      >
        <div className="glass mx-auto grid max-w-md grid-cols-5 items-end rounded-2xl px-1.5 py-1.5 shadow-[var(--shadow-overlay)]">
          {items.map((item) => {
            const isActive = active === item.key;
            const isWa = item.key === "whatsapp";

            if (isWa) {
              return (
                <div
                  key={item.key}
                  className="flex flex-col items-center justify-center"
                >
                  <button
                    type="button"
                    onClick={openWhatsApp}
                    aria-label={item.label}
                    className="flex h-13 w-13 -translate-y-2.5 flex-col items-center justify-center rounded-full border-4 border-canvas bg-accent text-accent-fg shadow-[var(--shadow-elevated)] transition-transform hover:bg-accent-hover active:scale-95"
                  >
                    {item.icon}
                  </button>
                  <span className="text-caption -mt-2 font-semibold text-accent">
                    {item.label}
                  </span>
                </div>
              );
            }

            if (item.key === "categories") {
              return (
                <button
                  key={item.key}
                  ref={categoryButtonRef}
                  type="button"
                  aria-pressed={isActive}
                  aria-expanded={categoryMenuOpen}
                  aria-haspopup="dialog"
                  onClick={() => setCategoryMenuOpen((open) => !open)}
                  className={cn(
                    "relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:scale-95",
                    isActive || categoryMenuOpen ? "text-accent" : "text-ink-secondary"
                  )}
                >
                  {isActive || categoryMenuOpen ? item.iconActive : item.icon}
                  <span className="text-caption font-medium">{item.label}</span>
                </button>
              );
            }

            return (
              <Link
                key={item.key}
                href={item.href ?? "/"}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:scale-95",
                  isActive ? "text-accent" : "text-ink-secondary"
                )}
              >
                {isActive ? item.iconActive : item.icon}
                <span className="text-caption font-medium">{item.label}</span>

                {/* Cart badge */}
                {item.key === "cart" && isHydrated && itemCount > 0 && (
                  <span
                    className="absolute end-1.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[9px] font-bold text-white"
                    aria-label={
                      isAr
                        ? `${itemCount} منتجات في السلة`
                        : `${itemCount} items in cart`
                    }
                    dir="ltr"
                  >
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {sheetOpen && (
        <NavPreviewSheet
          title={t("whatsappTitle")}
          body={t("whatsappBody")}
          onClose={() => setSheetOpen(false)}
        />
      )}
      {categoryMenuOpen && <CategoryMenuSheet onClose={closeCategoryMenu} />}
    </>
  );
}
