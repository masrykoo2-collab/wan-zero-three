import type { Metadata } from "next";
import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { AccountClient } from "@/features/account/account-client";
import { getDemoSession } from "@/features/account/services/demo-session.server";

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
  const session = await getDemoSession();
  return <AccountClient locale={locale} isDemoSignedIn={Boolean(session)} />;
}
