import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { CartClient } from "@/features/cart/cart-client";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";

  return {
    title: isAr ? "السلة — One Zero Three" : "Cart — One Zero Three",
    robots: { index: false, follow: false },
  };
}

export default async function CartPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <CartClient locale={locale} />;
}
