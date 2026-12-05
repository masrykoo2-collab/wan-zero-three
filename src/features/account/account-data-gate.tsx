import { getDemoSession } from "./services/demo-session.server";
import { AccountDataClient } from "./account-data-client";
import { Link } from "@/lib/i18n/navigation";

export async function AccountDataGate({ locale, section }: { locale: string; section: "points" | "wallet" }) {
  const session = await getDemoSession();
  if (session) return <AccountDataClient locale={locale} section={section} />;
  const ar = locale === "ar";
  return <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4 bg-canvas px-4 pb-32 text-center"><h1 className="text-2xl font-bold text-ink-primary">{ar ? "سجّل الدخول لعرض حساب Demo" : "Sign in to view your Demo account"}</h1><p className="max-w-md text-sm leading-6 text-ink-secondary">{ar ? "الأرصدة المعروضة للتجربة فقط وتتطلب جلسة Demo محلية." : "Sample balances require an active local Demo session."}</p><Link href="/account/login" className="rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white">{ar ? "تسجيل الدخول" : "Sign in"}</Link></div>;
}
