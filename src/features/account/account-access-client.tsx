"use client";

import { useActionState, useEffect, useState } from "react";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { signInDemoAction, type DemoLoginState } from "./services/demo-auth-actions";

const initialState: DemoLoginState = { status: "idle" };

export function AccountAccessClient({ locale, mode }: { locale: string; mode: "login" | "register" | "recover" }) {
  const isAr = locale === "ar";
  const router = useRouter();
  const [state, action, pending] = useActionState(signInDemoAction, initialState);
  const [method, setMethod] = useState<"phone" | "email">("phone");
  const [notice, setNotice] = useState("");
  const title = mode === "login" ? (isAr ? "تسجيل الدخول" : "Sign in") : mode === "register" ? (isAr ? "إنشاء حساب" : "Create account") : (isAr ? "استعادة كلمة المرور" : "Password recovery");

  useEffect(() => {
    if (state.status === "success") router.push("/account");
  }, [router, state.status]);

  return (
    <div className="min-h-[70vh] bg-canvas px-4 py-8 pb-32 md:py-14">
      <section className="mx-auto max-w-xl rounded-3xl border border-[var(--surface-card-border)] bg-card p-5 shadow-sm sm:p-8">
        <Link href="/account" className="text-sm text-accent underline underline-offset-4">{isAr ? "العودة إلى الحساب" : "Back to account"}</Link>
        <div className="mt-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-xl font-bold text-white" aria-label="One Zero Three">103</div>
          <h1 className="mt-4 text-2xl font-bold text-ink-primary">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-ink-secondary">{isAr ? "تجربة محلية توضيحية. لا يتم إنشاء حساب أو إرسال رمز تحقق حقيقي." : "Local preview only. No account is created and no real verification code is sent."}</p>
        </div>
        {mode === "login" ? (
          <>
            <div className="mt-7 grid grid-cols-2 rounded-xl border border-[var(--surface-card-border)] bg-canvas p-1" role="tablist" aria-label={isAr ? "طريقة الدخول" : "Sign-in method"}>
              {(["phone", "email"] as const).map((value) => <button key={value} type="button" role="tab" aria-selected={method === value} onClick={() => setMethod(value)} className={"min-h-11 rounded-lg text-sm font-medium " + (method === value ? "bg-card text-accent shadow-sm" : "text-ink-secondary")}>{value === "phone" ? (isAr ? "الهاتف" : "Phone") : (isAr ? "البريد الإلكتروني" : "Email")}</button>)}
            </div>
            {method === "phone" ? <form action={action} className="mt-5 space-y-4">
              <label className="block text-sm font-medium text-ink-primary" htmlFor="demo-phone">{isAr ? "رقم الهاتف" : "Phone number"}<input id="demo-phone" name="phone" type="tel" autoComplete="tel" dir="ltr" required className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-interactive)] bg-card px-4 text-start text-ink-primary outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" placeholder={isAr ? "01xxxxxxxxx" : "+20 1xx xxx xxxx"} /></label>
              <label className="block text-sm font-medium text-ink-primary" htmlFor="demo-password">{isAr ? "كلمة المرور" : "Password"}<input id="demo-password" name="password" type="password" autoComplete="current-password" required className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-interactive)] bg-card px-4 text-ink-primary outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" /></label>
              {state.status === "error" && <p role="alert" className="rounded-xl bg-error/10 p-3 text-sm text-error">{state.code === "demo_unavailable" ? (isAr ? "تسجيل Demo متاح عند تشغيل بيئة التطوير المحلية فقط." : "Demo sign-in is available in local development only.") : (isAr ? "رقم الهاتف أو كلمة المرور غير صحيحة." : "The phone number or password is incorrect.")}</p>}
              <div className="flex justify-end"><Link href="/account/recover" className="text-sm text-accent underline underline-offset-4">{isAr ? "نسيت كلمة المرور؟" : "Forgot password?"}</Link></div>
              <button disabled={pending} className="min-h-12 w-full rounded-xl bg-accent px-4 font-semibold text-white hover:bg-accent-hover disabled:opacity-60">{pending ? (isAr ? "جارٍ التحقق…" : "Checking…") : (isAr ? "تسجيل الدخول" : "Sign in")}</button>
            </form> : <div className="mt-5 rounded-xl border border-[var(--surface-card-border)] bg-canvas p-4 text-sm leading-6 text-ink-secondary">{isAr ? "الدخول بالبريد الإلكتروني غير مفعّل في Demo؛ لم يتم إعداد التحقق عبر البريد." : "Email sign-in is not enabled in Demo; email verification is not configured."}</div>}
            <div className="my-6 flex items-center gap-3 text-xs text-ink-muted"><span className="h-px flex-1 bg-[var(--surface-card-border)]" />{isAr ? "أو" : "or"}<span className="h-px flex-1 bg-[var(--surface-card-border)]" /></div>
            <div className="space-y-3"><button type="button" onClick={() => setNotice(isAr ? "Google OAuth غير مفعّل في هذه المرحلة." : "Google OAuth is not configured in this phase.")} className="min-h-12 w-full rounded-full border border-[var(--border-interactive)] bg-card px-4 text-sm font-medium text-ink-primary">{isAr ? "المتابعة باستخدام Google" : "Continue with Google"}</button><button type="button" onClick={() => setNotice(isAr ? "Facebook OAuth غير مفعّل في هذه المرحلة." : "Facebook OAuth is not configured in this phase.")} className="min-h-12 w-full rounded-full border border-[var(--border-interactive)] bg-card px-4 text-sm font-medium text-ink-primary">{isAr ? "المتابعة باستخدام Facebook" : "Continue with Facebook"}</button>{notice && <p role="status" className="text-center text-sm text-ink-secondary">{notice}</p>}</div>
            <p className="mt-6 text-center text-sm text-ink-secondary">{isAr ? "ليس لديك حساب؟ " : "New here? "}<Link href="/account/register" className="text-accent underline underline-offset-4">{isAr ? "إنشاء حساب" : "Create account"}</Link></p>
          </>
        ) : mode === "register" ? <form className="mt-7 space-y-4" onSubmit={(event) => { event.preventDefault(); setNotice(isAr ? "المعاينة فقط: لم يتم إنشاء حساب أو إرسال رمز تحقق." : "Preview only: no account was created and no verification code was sent."); }}>
          <label className="block text-sm font-medium text-ink-primary">{isAr ? "الاسم" : "Name"}<input required autoComplete="name" className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-interactive)] bg-card px-4" /></label>
          <label className="block text-sm font-medium text-ink-primary">{isAr ? "رقم الهاتف أو البريد الإلكتروني" : "Phone or email"}<input required autoComplete="email" className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-interactive)] bg-card px-4" /></label>
          <label className="block text-sm font-medium text-ink-primary">{isAr ? "كلمة المرور" : "Password"}<input required type="password" autoComplete="new-password" minLength={8} className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-interactive)] bg-card px-4" /></label>
          <button className="min-h-12 w-full rounded-xl bg-accent font-semibold text-white">{isAr ? "إنشاء حساب تجريبي" : "Preview registration"}</button>
          {notice && <p role="status" className="text-sm text-ink-secondary">{notice}</p>}
          <p className="text-center text-sm text-ink-secondary"><Link href="/account/login" className="text-accent underline underline-offset-4">{isAr ? "لديك حساب؟ تسجيل الدخول" : "Already registered? Sign in"}</Link></p>
        </form> : <form className="mt-7 space-y-4" onSubmit={(event) => { event.preventDefault(); setNotice(isAr ? "المعاينة فقط: لم يتم إرسال بريد أو رمز للهاتف." : "Preview only: no email or phone code was sent."); }}>
          <label className="block text-sm font-medium text-ink-primary">{isAr ? "البريد الإلكتروني أو الهاتف" : "Email or phone"}<input required className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-interactive)] bg-card px-4" /></label>
          <button className="min-h-12 w-full rounded-xl bg-accent font-semibold text-white">{isAr ? "طلب إعادة التعيين" : "Request reset"}</button>
          {notice && <p role="status" className="text-sm text-ink-secondary">{notice}</p>}
          <Link href="/account/login" className="block text-center text-sm text-accent underline underline-offset-4">{isAr ? "العودة لتسجيل الدخول" : "Back to sign in"}</Link>
        </form>}
      </section>
    </div>
  );
}

