import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { CheckoutClient } from "@/features/checkout/checkout-client";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";

  return {
    title: isAr ? "إتمام الطلب — One Zero Three" : "Checkout — One Zero Three",
    robots: { index: false, follow: false },
  };
}

export default async function CheckoutPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <CheckoutClient locale={locale} />;
}
