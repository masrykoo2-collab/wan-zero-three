/**
 * Build a locale-aware internal href.
 *
 * Routing uses next-intl's `localePrefix: "as-needed"`:
 *   - Arabic (default) →  "/category/smart-watches"
 *   - English          →  "/en/category/smart-watches"
 *
 * Passing "/ar/..." through the app would trigger a middleware redirect on
 * every navigation, so all internal links/router pushes go through here.
 */
export function localeHref(locale: string, path = "/"): string {
  const normalized = path === "" ? "/" : path.startsWith("/") ? path : `/${path}`;

  if (locale !== "en") return normalized;
  return normalized === "/" ? "/en" : `/en${normalized}`;
}

/** Returns the locale encoded in a raw pathname ("/en/..." → "en"). */
export function localeFromPathname(pathname: string): "ar" | "en" {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "ar";
}
