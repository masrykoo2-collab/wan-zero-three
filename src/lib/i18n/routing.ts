import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  // Arabic is served at `/` (and `/ar` redirects to `/`), English at `/en`.
  localePrefix: "as-needed",
  // Always default `/` to Arabic RTL regardless of browser Accept-Language header;
  // users switch to English explicitly via `/en`.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
