import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { CategoryIndex } from "@/features/category/category-index";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";

  return {
    title: isAr ? "كل الفئات — One Zero Three" : "All Categories — One Zero Three",
    description: isAr
      ? "تصفح كل فئات إكسسوارات الموبايل ومعدات صُنّاع المحتوى في متجر One Zero Three."
      : "Browse every mobile accessory and creator gear category at One Zero Three.",
  };
}

export default async function CategoriesPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <CategoryIndex locale={locale} />;
}
