import type { Metadata } from "next";
import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { AccountClient } from "@/features/account/account-client";
import { loadAccountData } from "@/features/account/load-account";

// Session-dependent content lives in AccountContent inside Suspense:
// it reads cookies, so with Cache Components it renders per request
// (a static shell hid the Google sign-in button before).
// Guests see only the sign-in / create-account form; signed-in
// customers see their photo, name, mobile and links to طلباتي /
// المفضلة / المحفظة / إعدادات الحساب — each its own sub-page.

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";

  return {
    title: isAr ? "حسابي — One Zero Three" : "My Account — One Zero Three",
    robots: { index: false, follow: false },
  };
}

export default async function AccountPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="min-h-[50vh]" />}>
      <AccountContent locale={locale} />
    </Suspense>
  );
}

async function AccountContent({ locale }: { locale: string }) {
  const data = await loadAccountData();
  return <AccountClient locale={locale} section="home" {...data} />;
}
