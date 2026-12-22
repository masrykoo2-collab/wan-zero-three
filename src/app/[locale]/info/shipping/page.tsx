import { Suspense } from "react";
import { connection } from "next/server";
import { InfoPage } from "@/features/site-layout/pages/info-page";
import type { Locale } from "@/lib/i18n/routing";
import { IS_SUPABASE_CATALOG } from "@/lib/supabase/catalog-server";
import { getDbPolicy } from "@/lib/supabase/content-server";

export default function ShippingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
      <ShippingContent params={params} />
    </Suspense>
  );
}

async function ShippingContent({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  // Dashboard policy edits show immediately when the DB catalog is live.
  if (IS_SUPABASE_CATALOG) await connection();
  const policy = await getDbPolicy("shipping");
  const body = policy?.body[locale === "en" ? "en" : "ar"].trim();
  const paragraphs = body
    ? body
        .split(/\n\s*\n/)
        .flatMap((block) => (block.includes("\n") && !body.includes("\n\n") ? block.split("\n") : [block]))
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
    : undefined;
  return (
    <InfoPage
      slug="shipping"
      locale={locale}
      policyParagraphs={paragraphs?.length ? paragraphs : undefined}
    />
  );
}
