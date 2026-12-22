import { Suspense } from "react";
import { connection } from "next/server";
import { InfoPage } from "@/features/site-layout/pages/info-page";
import type { Locale } from "@/lib/i18n/routing";
import { IS_SUPABASE_CATALOG } from "@/lib/supabase/catalog-server";
import { getDbPolicy } from "@/lib/supabase/content-server";

export default function ReturnsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
      <ReturnsContent params={params} />
    </Suspense>
  );
}

async function ReturnsContent({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  // Dashboard policy edits show immediately when the DB catalog is live.
  if (IS_SUPABASE_CATALOG) await connection();
  const policy = await getDbPolicy("returns");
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
      slug="returns"
      locale={locale}
      policyParagraphs={paragraphs?.length ? paragraphs : undefined}
    />
  );
}
