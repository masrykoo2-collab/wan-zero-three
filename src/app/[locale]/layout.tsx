import type { Metadata, Viewport } from "next";
import { cache, Suspense } from "react";
import { connection } from "next/server";
import { Geist, Geist_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/lib/i18n/routing";
import { CartProvider } from "@/store/cart";
import { BottomNavigation } from "@/features/home/components/bottom-navigation";
import { KeyboardFocusGuard } from "@/shared/ui/keyboard-focus-guard";
import { HomeHeader } from "@/features/home/components/home-header";
import { SiteFooter } from "@/features/site-layout";
import type { Locale } from "@/lib/i18n/routing";
import { IS_SUPABASE_CATALOG } from "@/lib/supabase/catalog-server";
import {
  getDbSeo,
  getDbSettings,
  type DbSettings,
} from "@/lib/supabase/content-server";
import "../globals.css";

// One settings read per request, shared by header and footer.
const getSettings = cache(getDbSettings);

function socialUrls(settings: DbSettings | null) {
  if (!settings) return undefined;
  const whatsapp = settings.whatsapp_number?.trim();
  const whatsappHref = whatsapp?.startsWith("http")
    ? whatsapp
    : whatsapp?.replace(/\D/g, "")
      ? `https://wa.me/${whatsapp.replace(/\D/g, "")}`
      : undefined;
  return {
    ...(whatsappHref ? { whatsapp: whatsappHref } : {}),
    ...(settings.facebook_url ? { facebook: settings.facebook_url } : {}),
    ...(settings.instagram_url ? { instagram: settings.instagram_url } : {}),
    ...(settings.tiktok_url ? { tiktok: settings.tiktok_url } : {}),
    ...(settings.youtube_url ? { youtube: settings.youtube_url } : {}),
  };
}

async function HeaderWithSettings({ locale }: { locale: Locale }) {
  if (IS_SUPABASE_CATALOG) await connection();
  const settings = await getSettings();
  return <HomeHeader locale={locale} logoUrl={settings?.logo_url} />;
}

async function FooterWithSettings() {
  if (IS_SUPABASE_CATALOG) await connection();
  const settings = await getSettings();
  return (
    <SiteFooter logoUrl={settings?.logo_url} socialUrls={socialUrls(settings)} />
  );
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-plex-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  style: "normal",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// الكيبورد يقصّر الصفحة نفسها بدل ما يغطيها، فالحقل وزرار
// التأكيد يفضلوا باينين فوقه (ملحوظة أحمد 2026-12-24).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  // Dashboard SEO settings when present; locale messages otherwise.
  const seo = await getDbSeo();
  const key = locale === "en" ? "en" : "ar";
  const title = seo?.title[key]?.trim() || t("title");
  const description = seo?.description[key]?.trim() || t("description");

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    verification: {
      google: "q40ZD6_CjBJ_gq6bA9idKsO6snTnwmrUZ_ElMgOEBhY",
    },
    ...(seo?.keywords.length ? { keywords: seo.keywords } : {}),
    openGraph: {
      title,
      description,
      siteName: "One Zero Three",
      locale: key === "ar" ? "ar_EG" : "en_US",
      ...(seo?.ogImageUrl ? { images: [{ url: seo.ogImageUrl }] } : {}),
    },
    ...(seo?.ogImageUrl
      ? {
          twitter: {
            card: "summary_large_image" as const,
            title,
            description,
            images: [seo.ogImageUrl],
          },
        }
      : {}),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const tA11y = await getTranslations({ locale, namespace: "a11y" });
  const dir = locale === "ar" ? "rtl" : "ltr";
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://wan-zero-three.vercel.app";
  const organizationLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "One Zero Three",
        alternateName: "وان زيرو ثري",
        url: siteUrl,
        logo: `${siteUrl}/apple-icon.png`,
        sameAs: [
          "https://web.facebook.com/oneoth3/",
          "https://www.instagram.com/oneoth3",
          "https://www.tiktok.com/@oneoth3",
          "https://www.youtube.com/@oneoth",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          telephone: "+201094885643",
          url: "https://wa.me/201094885643",
          areaServed: "EG",
          availableLanguage: ["ar", "en"],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: "One Zero Three",
        alternateName: "وان زيرو ثري",
        url: siteUrl,
        inLanguage: ["ar-EG", "en"],
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };

  return (
    <html
      lang={locale}
      dir={dir}
      data-scroll-behavior="smooth"
      className={`${ibmPlexArabic.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col pb-[calc(env(safe-area-inset-bottom)+120px)] md:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <CartProvider>
            <KeyboardFocusGuard />
            <a href="#main-content" className="skip-link">
              {tA11y("skipToContent")}
            </a>
            {/* Suspense: DB logo/settings render per-request when the
                Supabase catalog is live; static header is the fallback. */}
            <Suspense fallback={<HomeHeader locale={locale as Locale} />}>
              <HeaderWithSettings locale={locale as Locale} />
            </Suspense>
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Suspense fallback={<SiteFooter />}>
              <FooterWithSettings />
            </Suspense>
            {/* Shared mobile bottom navigation. Suspense is required because
                it reads the URL via usePathname under cacheComponents. */}
            <Suspense fallback={null}>
              <BottomNavigation />
            </Suspense>
          </CartProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
