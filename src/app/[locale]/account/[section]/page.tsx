import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import {
  AccountClient,
  type AccountSection,
} from "@/features/account/account-client";
import { loadAccountData } from "@/features/account/load-account";

// One sub-page per account area, linked from /account:
//   /account/orders     طلباتي — ordered list, tap opens tracking
//   /account/favorites  المفضلة — loved products
//   /account/wallet     المحفظة — balance, add by code, movements
//   /account/settings   إعدادات الحساب — name/photo/phone/email,
//                       default address, delete account, sign out
// Guests hitting any of these see only the sign-in form.

const SECTIONS: Record<string, { ar: string; en: string }> = {
  orders: { ar: "طلباتي", en: "My Orders" },
  favorites: { ar: "المفضلة", en: "Favorites" },
  wallet: { ar: "المحفظة", en: "My Wallet" },
  settings: { ar: "إعدادات الحساب", en: "Account Settings" },
};

interface PageProps {
  params: Promise<{ locale: string; section: string }>;
}

// Known sections only: with Cache Components the pathname must be
// resolvable at prerender, otherwise usePathname in the layout
// header/footer suspends outside Suspense and the build fails.
export function generateStaticParams() {
  return Object.keys(SECTIONS).map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, section } = await params;
  const titles = SECTIONS[section];
  const isAr = locale === "ar";
  return {
    title: titles
      ? `${isAr ? titles.ar : titles.en} — One Zero Three`
      : "One Zero Three",
    robots: { index: false, follow: false },
  };
}

export default async function AccountSectionPage({ params }: PageProps) {
  const { locale, section } = await params;
  if (!SECTIONS[section]) notFound();
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="min-h-[50vh]" />}>
      <SectionContent locale={locale} section={section as AccountSection} />
    </Suspense>
  );
}

async function SectionContent({
  locale,
  section,
}: {
  locale: string;
  section: AccountSection;
}) {
  const data = await loadAccountData();
  return <AccountClient locale={locale} section={section} {...data} />;
}
