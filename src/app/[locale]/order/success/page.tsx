import type { Metadata } from "next";
import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { OrderSuccessClient } from "@/features/order/order-success-client";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";

  return {
    title: isAr ? "تأكيد الطلب — One Zero Three" : "Order Confirmation — One Zero Three",
    robots: { index: false, follow: false },
  };
}

export default async function OrderSuccessPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={null}>
      <OrderSuccessClient locale={locale} />
    </Suspense>
  );
}
