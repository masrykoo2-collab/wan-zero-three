"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShieldCheck, Warning } from "@phosphor-icons/react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { localeHref } from "@/lib/i18n/locale-href";

/**
 * Admin sign-in + TOTP (Phase 5). Dashboard itself is Phase 6 — this
 * is login, MFA enroll/challenge, and the aal2 gate only.
 * The server re-checks role + aal on every admin page (guard.ts);
 * nothing here grants access by itself.
 */
export function AdminAuthClient({
  locale,
  mode,
}: {
  locale: string;
  mode: "login" | "mfa" | "security";
}) {
  const isAr = locale === "ar";
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [needsEnroll, setNeedsEnroll] = useState(false);
  const [secret, setSecret] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(mode !== "security");
  const [aal, setAal] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [unconfigured, setUnconfigured] = useState(false);
  const [factorsFailed, setFactorsFailed] = useState(false);

  const adminHome = localeHref(locale, "/admin");

  // MFA steps run through our own server (/api/admin/mfa): the
  // browser cannot always reach supabase.co directly ("Failed to
  // fetch"), while sign-in already works via the server callback.
  async function loadFactors() {
    let data: {
      signedIn?: boolean;
      unconfigured?: boolean;
      aal?: string | null;
      verifiedFactorId?: string | null;
      needsEnroll?: boolean;
      error?: string;
    };
    try {
      const res = await fetch("/api/admin/mfa", { cache: "no-store" });
      data = (await res.json()) as typeof data;
    } catch {
      setFactorsFailed(true);
      setError(
        `${isAr ? "تعذر تحميل عوامل التحقق" : "Could not load MFA factors"}: Failed to fetch`,
      );
      return;
    }
    if (data.unconfigured) { setUnconfigured(true); return; }
    if (!data.signedIn) { setSignedIn(false); return; }
    setSignedIn(true);
    if (data.aal) setAal(data.aal);
    if (data.error) {
      setFactorsFailed(true);
      setError(
        `${isAr ? "تعذر تحميل عوامل التحقق" : "Could not load MFA factors"}: ${data.error}`,
      );
      return;
    }
    setFactorsFailed(false);
    setError("");
    if (data.verifiedFactorId) {
      setFactorId(data.verifiedFactorId);
      setNeedsEnroll(false);
    } else {
      setNeedsEnroll(true);
    }
  }

  useEffect(() => {
    if (mode === "login") return;
    void loadFactors();
    // loadFactors reads current locale/mode state; run once per mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  async function signInWithPassword(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setBusy(false);
    if (signInError) {
      setError(
        isAr ? "بيانات الدخول غير صحيحة." : "Invalid sign-in credentials.",
      );
      return;
    }
    if (mode === "security") { window.location.reload(); return; }
    router.push(localeHref(locale, "/admin/mfa"));
    router.refresh();
  }

  async function signInWithGoogle() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const next = localeHref(locale, mode === "security" ? "/admin/security" : "/admin/mfa");
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
  }

  async function enroll() {
    setBusy(true);
    setError("");
    let data: {
      factorId?: string;
      qrCode?: string;
      secret?: string;
      error?: string;
    } = {};
    try {
      const res = await fetch("/api/admin/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "enroll" }),
      });
      data = (await res.json()) as typeof data;
    } catch {
      data = { error: "Failed to fetch" };
    }
    setBusy(false);
    if (!data.factorId || !data.qrCode) {
      setError(
        `${isAr ? "تعذر بدء التسجيل" : "Could not start enrollment"}${data.error ? `: ${data.error}` : ""}`,
      );
      return;
    }
    setFactorsFailed(false);
    setFactorId(data.factorId);
    setQrCode(data.qrCode);
    setSecret(data.secret ?? null);
    setNeedsEnroll(false);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    setBusy(true);
    setError("");
    let ok = false;
    try {
      const res = await fetch("/api/admin/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          factorId,
          code: code.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean };
      ok = data.ok === true;
    } catch {
      ok = false;
    }
    setBusy(false);
    if (!ok) {
      setError(isAr ? "الكود غير صحيح." : "Invalid code.");
      return;
    }
    setAal("aal2");
    if (mode === "security") { setDone(true); setQrCode(null); setSecret(null); router.refresh(); return; }
    router.push(adminHome);
    router.refresh();
  }

  const inputCls =
    "w-full rounded-xl border border-[var(--border-interactive)] bg-canvas px-3 py-3 text-sm text-ink-primary placeholder:text-ink-muted outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";
  const buttonCls =
    "min-h-[52px] w-full rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60";

  return (
    <div className="min-h-screen bg-canvas pb-40 md:pb-16">
      <div className="mx-auto flex max-w-lg flex-col gap-5 px-4 py-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-ink-disabled/10">
            <ShieldCheck size={40} className="text-ink-muted" aria-hidden />
          </div>
          <h1 className="text-xl font-bold text-ink-primary">
            {mode === "login"
              ? isAr ? "دخول الإدارة" : "Admin sign-in"
              : mode === "security"
                ? isAr ? "أمان حساب الأدمن" : "Admin account security"
                : isAr ? "التحقق بخطوتين" : "Two-factor verification"}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {mode === "security"
              ? isAr
                ? "سجّل تطبيق المصادقة مرة واحدة، وبعدها الداشبورد هيطلب الكود في كل دخول."
                : "Enroll an authenticator once; the dashboard will then require its code at sign-in."
              : mode === "login"
                ? isAr ? "للأدمن فقط، ويتبعه تحقق TOTP." : "Admin only, followed by TOTP verification."
                : isAr ? "اكتب الكود من تطبيق المصادقة." : "Enter the code from your authenticator app."}
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
          {error ? (
            <p
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-error/30 bg-error/5 p-3 text-sm text-error"
            >
              <Warning size={16} aria-hidden />
              {error}
            </p>
          ) : null}

          {unconfigured ? (
            <p className="text-sm leading-relaxed text-ink-secondary">
              {isAr ? "بوابة Supabase غير مفعّلة في البيئة دي (الفلاج مقفول أو مفاتيح التجربة ناقصة)." : "The Supabase gate is not enabled in this environment (flag off or DEV keys missing)."}
            </p>
          ) : done || (mode === "security" && aal === "aal2" && factorId && !qrCode) ? (
            <>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {isAr ? "تمام: تطبيق المصادقة مسجل والجلسة الحالية بمستوى تحقق كامل (aal2). احفظ نسخة احتياطية في تطبيق مصادقة ثانٍ، وما تشاركش المفتاح السري ولا الكود مع أي حد." : "Done: an authenticator is enrolled and this session is fully verified (aal2). Keep a backup in a second authenticator app and never share the secret or codes."}
              </p>
              <a href={adminHome} className={`${buttonCls} flex items-center justify-center`}>
                {isAr ? "فتح الداشبورد" : "Open dashboard"}
              </a>
            </>
          ) : mode === "login" || (mode === "security" && !signedIn) ? (
            <>
              <form onSubmit={signInWithPassword} className="flex flex-col gap-3">
                <input
                  type="email"
                  required
                  dir="ltr"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isAr ? "البريد الإلكتروني" : "Email"}
                  className={inputCls}
                />
                <input
                  type="password"
                  required
                  dir="ltr"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isAr ? "كلمة المرور" : "Password"}
                  className={inputCls}
                />
                <button type="submit" disabled={busy} className={buttonCls}>
                  {isAr ? "تسجيل الدخول" : "Sign in"}
                </button>
              </form>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="min-h-[52px] w-full rounded-xl border border-[var(--border-interactive)] bg-canvas px-4 text-sm font-semibold text-ink-primary"
              >
                {isAr ? "الدخول بحساب Google" : "Continue with Google"}
              </button>
            </>
          ) : factorsFailed && !qrCode ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => void loadFactors()}
                className="min-h-[52px] w-full rounded-xl border border-[var(--border-interactive)] bg-canvas px-4 text-sm font-semibold text-ink-primary disabled:opacity-60"
              >
                {isAr ? "إعادة المحاولة" : "Retry"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={enroll}
                className={buttonCls}
              >
                {isAr ? "تسجيل تطبيق مصادقة" : "Enroll authenticator"}
              </button>
            </>
          ) : needsEnroll && !qrCode ? (
            <>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {isAr
                  ? "لا يوجد تطبيق مصادقة مسجل بعد. سجّل واحداً الآن، واحفظ المفتاح برا الشات وسجّله في تطبيق ثانٍ كنسخة احتياطية."
                  : "No authenticator is enrolled yet. Enroll one now, store the secret offline, and add it to a second app as backup."}
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={enroll}
                className={buttonCls}
              >
                {isAr ? "تسجيل تطبيق مصادقة" : "Enroll authenticator"}
              </button>
            </>
          ) : (
            <>
              {qrCode ? (
                <div className="flex flex-col items-center gap-2">
                  <Image
                    src={`data:image/svg+xml;utf-8,${encodeURIComponent(qrCode)}`}
                    alt={isAr ? "رمز QR لتطبيق المصادقة" : "Authenticator QR code"}
                    width={200}
                    height={200}
                    unoptimized
                  />
                  <p className="text-xs text-ink-secondary">
                    {isAr
                      ? "امسح الرمز بتطبيق المصادقة ثم اكتب الكود."
                      : "Scan with your authenticator app, then enter the code."}
                  </p>
                  {secret ? (
                    <p className="break-all text-center text-xs text-ink-secondary" dir="ltr">
                      {isAr ? "أو أدخل المفتاح يدويًا: " : "Or enter the secret manually: "}{secret}
                    </p>
                  ) : null}
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {isAr
                      ? "الاسترداد: Supabase TOTP مفيهوش أكواد استرداد جاهزة، فاحفظ المفتاح ده برا الشات في مكان آمن وسجّل نفس الرمز في تطبيق مصادقة ثانٍ قبل ما تعتمد عليه. لو ضاع التطبيق والمفتاح، الاسترداد بيحتاج تدخل من لوحة Supabase."
                      : "Recovery: Supabase TOTP has no ready-made recovery codes, so store this secret offline somewhere safe and scan the same QR into a second authenticator before relying on it. Losing both app and secret requires recovery via the Supabase dashboard."}
                  </p>
                </div>
              ) : null}
              <form onSubmit={verify} className="flex flex-col gap-3">
                <input
                  required
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className={`${inputCls} text-center tracking-[0.3em]`}
                />
                <button type="submit" disabled={busy || !factorId} className={buttonCls}>
                  {isAr ? "تحقق ودخول" : "Verify and enter"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
