export const BOTTOM_NAVIGATION_ITEMS = [
  { key: "home", icon: "House", href: "/" },
  { key: "categories", icon: "SquaresFour", action: "category-sheet" },
  { key: "whatsapp", icon: "WhatsappLogo", action: "whatsapp" },
  { key: "cart", icon: "ShoppingBag", href: "/cart" },
  { key: "account", icon: "User", href: "/account" },
] as const;

export type BottomNavigationKey = (typeof BOTTOM_NAVIGATION_ITEMS)[number]["key"];
