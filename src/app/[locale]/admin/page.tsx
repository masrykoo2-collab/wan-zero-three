import type { Metadata } from "next";
import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { AdminDashboard } from "@/features/admin-dashboard/admin-dashboard";
import { PRODUCTS } from "@/lib/commerce/data/products";
import { CATEGORIES } from "@/lib/commerce/data/categories";
import { BRANDS, getBrandsByCategory } from "@/lib/commerce/data/brands";
import { HERO_SLIDES } from "@/features/home/components/hero-slider/data/slides";
import { redirect } from "next/navigation";
import { getAdminGate } from "@/features/admin/guard";
import { localeHref } from "@/lib/i18n/locale-href";

interface PageProps { params: Promise<{ locale: string }>; }
export const metadata: Metadata = { title: "لوحة التحكم — One Zero Three", robots: { index: false, follow: false } };

export default async function AdminPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Suspense fallback={<div className="min-h-[50vh]" />}><AdminContent locale={locale} /></Suspense>;
}

async function AdminContent({ locale }: { locale: string }) {
  // Behind NEXT_PUBLIC_DASHBOARD_BACKEND=supabase (DEV/preview): require
  // profiles.role='admin' + aal2. Flag off (live): unchanged phase-1.
  const gate = await getAdminGate();
  if (gate.state === "signed-out") redirect(localeHref(locale, "/admin/login"));
  if (gate.state === "mfa-required") redirect(localeHref(locale, "/admin/security"));
  if (gate.state === "forbidden") {
    return <div className="mx-auto max-w-lg px-4 py-8"><p className="text-sm">هذا الحساب ليس له صلاحية إدارة.</p></div>;
  }
  const count = (fn: (p: (typeof PRODUCTS)[number]) => boolean) => PRODUCTS.filter(fn).length;
  return (<>
    <style>{`body:has(main) > header, footer.border-t, nav[aria-label="التنقل السفلي"], nav[aria-label="Mobile bottom navigation"] { display:none !important; }`}</style>
    <AdminDashboard
      gateState={gate.state}
      products={PRODUCTS.map((p) => ({
        id: p.id, slug: p.slug, name: p.name.ar, category: p.categorySlug, brand: p.brandId ?? "",
        price: p.price, inStock: p.inStock, image: p.image, video: p.youtubeVideoUrl ?? "",
        imagesList: [p.image, ...(p.gallery ?? []).filter((g) => g !== p.image)],
        description: p.longDescription?.ar ?? p.shortDescription?.ar ?? "",
        featured: Boolean(p.featured), bestSeller: Boolean((p.salesCount ?? 0) > 0),
        relatedIds: [], videoCoverMobile: p.reviewCoverImage ?? "", videoCoverDesktop: p.reviewCoverImage ?? "",
        // Static-catalog variants as the starting point; the form
        // replaces them with the live DB rows when it opens.
        variants: p.variants.map((v) => ({
          id: v.id, labelAr: v.label.ar, labelEn: v.label.en,
          priceOverride: v.price ?? null, stock: v.inStock ? 5 : 0,
          colorHex: v.colorHex ?? "", isActive: true,
        })),
        // Real blocks load from the DB when the form opens.
        descriptionBlocks: [
          { bodyAr: "", bodyEn: "", imageUrl: "" },
          { bodyAr: "", bodyEn: "", imageUrl: "" },
          { bodyAr: "", bodyEn: "", imageUrl: "" },
        ],
        images: 1 + (p.gallery?.filter((g) => g !== p.image).length ?? 0),
      }))}
      categories={CATEGORIES.map((c) => ({ slug: c.slug, name: c.name.ar, count: count((p) => p.categorySlug === c.slug), brands: getBrandsByCategory(c.slug).length }))}
      brands={BRANDS.map((b) => ({ id: b.id, name: b.name.en, categories: b.categorySlugs, count: count((p) => p.brandId === b.id) }))}
      banners={HERO_SLIDES.map((s) => ({ id: s.id, title: s.title.ar, image: s.image }))}
    /></>
  );
}
