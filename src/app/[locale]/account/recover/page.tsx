import { setRequestLocale } from "next-intl/server";
import { AccountAccessClient } from "@/features/account/account-access-client";
export default async function RecoverPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AccountAccessClient locale={locale} mode="recover" />;
}
