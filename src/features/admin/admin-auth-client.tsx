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
  mode: "login" | "mfa";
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

  const adminHome = localeHref(locale, "/admin");

  useEffect(() => {
    if (mode !== "mfa") return;
    let cancelled = false;
    void (async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { data, error: listError } =
        await supabase.auth.mfa.listFactors();
      if (cancelled) return;
      if (listError) {
        setError(
          isAr ? "تعذر تحميل عوامل التحقق." : "Could not load MFA factors.",
        );
        return;
      }
      const verified = data.totp.find((f) => f.status === "verified");
      if (verified) {
        setFactorId(verified.id);
        setNeedsEnroll(false);
      } else {
        setNeedsEnroll(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mode, isAr]);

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
    router.push(localeHref(locale, "/admin/mfa"));
    router.refresh();
  }

  async function signInWithGoogle() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const next = localeHref(locale, "/admin/mfa");
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
  }

  async function enroll() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { data, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "One Zero Three Admin",
    });
    setBusy(false);
    if (enrollError || !data) {
      setError(isAr ? "تعذر بدء التسجيل." : "Could not start enrollment.");
      return;
    }
    setFactorId(data.id);
    setQrCode(data.totp.qr_code);
    setNeedsEnroll(false);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !factorId) return;
    setBusy(true);
    setError("");
    const { error: verifyError } =
      await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code: code.trim(),
      });
    setBusy(false);
    if (verifyError) {
      setError(isAr ? "الكود غير صحيح." : "Invalid code.");
      return;
    }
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
              ? isAr
                ? "دخول الإدارة"
                : "Admin sign-in"
              : isAr
                ? "التحقق بخطوتين"
                : "Two-factor verification"}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {mode === "login"
              ? isAr
                ? "للأدمن فقط، ويتبعه تحقق TOTP."
                : "Admin only, followed by TOTP verification."
              : isAr
                ? "اكتب الكود من تطبيق المصادقة."
                : "Enter the code from your authenticator app."}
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

          {mode === "login" ? (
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
          ) : needsEnroll && !qrCode ? (
            <>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {isAr
                  ? "لا يوجد تطبيق مصادقة مسجل بعد. سجّل واحداً الآن — واحفظ وسيلة استرداد احتياطية (تطبيق ثانٍ) قبل الاعتماد عليه."
                  : "No authenticator is enrolled yet. Enroll one now — and keep a backup recovery path (a second authenticator)."}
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
