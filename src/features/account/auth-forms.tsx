"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { FacebookLogo, GoogleLogo } from "@phosphor-icons/react";
import { localeHref } from "@/lib/i18n/locale-href";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { EGYPT_GOVERNORATES, areasForGovernorate } from "./egypt-locations";

/**
 * Customer account forms: sign up (name + mobile + email + password +
 * governorate/area), sign in (email OR mobile + password), forgot
 * password (email OTP code -> new password), Google / Facebook OAuth.
 *
 * Data model: name/phone/governorate/area live in auth user_metadata
 * (signUp options.data) so they work immediately; we also best-effort
 * upsert into public.profiles (full columns once migration 0009 is
 * applied, basic columns before that). Phone sign-in resolves the
 * email through the email_for_phone RPC (migration 0009); until it
 * exists we say so plainly and point the customer at email sign-in.
 */

type Mode = "login" | "signup" | "forgot";

/**
 * Forgot-password is disabled until a verified sending domain/email
 * service is ready (owner decision 2026-12-23): the button only shows
 * «الخدمة غير متاحة حاليًا» and never sends a code. Flip to true once
 * custom SMTP + the OTP template are live.
 */
const FORGOT_PASSWORD_ENABLED = false;

/** Canonical Egyptian mobile 01[0125]xxxxxxxx, or null. */
function canonicalPhone(value: string): string | null {
  let digits = value.replace(/[^0-9+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("0020")) digits = `0${digits.slice(4)}`;
  else if (digits.startsWith("20") && digits.length === 12)
    digits = `0${digits.slice(2)}`;
  return /^01[0125]\d{8}$/.test(digits) ? digits : null;
}

const inputClass =
  "w-full rounded-xl border border-[var(--border-interactive)] bg-canvas px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent";
const labelClass = "text-xs font-medium text-ink-secondary";
const primaryClass =
  "min-h-[48px] rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50";

export function AuthForms({ locale }: { locale: string }) {
  const isAr = locale === "ar";
  const searchParams = useSearchParams();
  const authError = searchParams.get("auth") === "error";

  const [mode, setMode] = useState<Mode>("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Shared fields
  const [identifier, setIdentifier] = useState(""); // email or phone (login)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [area, setArea] = useState("");

  // Forgot-password steps: 1 = enter email, 2 = enter code + new password
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const t = (ar: string, en: string) => (isAr ? ar : en);

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setNotice(null);
    setForgotStep(1);
  }

  function goToAccount() {
    window.location.assign(localeHref(locale, "/account"));
  }

  /** Best-effort profile sync; metadata stays the source of truth. */
  async function syncProfile(userId: string, data: {
    fullName?: string;
    phone?: string;
    governorate?: string;
    area?: string;
    email?: string;
  }) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    // Only send fields we actually have, so an upsert never nulls out
    // data already stored on the profile.
    const full: Record<string, string> = { id: userId };
    if (data.fullName) full.full_name = data.fullName;
    if (data.phone) full.phone = data.phone;
    if (data.governorate) full.governorate = data.governorate;
    if (data.area) full.area = data.area;
    if (data.email) full.email = data.email;
    const { error: fullError } = await supabase
      .from("profiles")
      .upsert(full, { onConflict: "id" });
    if (fullError) {
      // Pre-migration-0009 shape (no governorate/area/email columns,
      // maybe no insert policy yet): try the basic columns, then give
      // up silently — user_metadata already holds everything.
      await supabase
        .from("profiles")
        .upsert(
          {
            id: userId,
            ...(full.full_name ? { full_name: full.full_name } : {}),
            ...(full.phone ? { phone: full.phone } : {}),
          },
          { onConflict: "id" },
        );
    }
  }

  async function signInWithOAuth(provider: "google" | "facebook") {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setError(null);
    const next = localeHref(locale, "/account");
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (oauthError) {
      setError(
        provider === "facebook"
          ? t(
              "الدخول بفيسبوك لسه مش مفعّل، جرّب Google أو الإيميل.",
              "Facebook sign-in is not enabled yet — try Google or email.",
            )
          : t("حصلت مشكلة في الدخول، جرّب تاني.", "Sign-in failed, please try again."),
      );
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const canonical = canonicalPhone(phone);
    if (!fullName.trim())
      return setError(t("اكتب اسمك.", "Please enter your name."));
    if (!canonical)
      return setError(
        t("رقم الموبايل مش صحيح (01xxxxxxxxx).", "Invalid mobile number (01xxxxxxxxx)."),
      );
    if (!governorate || !area)
      return setError(
        t("اختار المحافظة والمنطقة.", "Choose your governorate and area."),
      );
    if (password.length < 6)
      return setError(
        t("الباسورد لازم يكون 6 حروف على الأقل.", "Password must be at least 6 characters."),
      );

    setBusy(true);
    setError(null);
    setNotice(null);
    const next = localeHref(locale, "/account");
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone: canonical,
          governorate,
          area,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setBusy(false);

    if (signUpError) {
      setError(
        /already|registered|exists/i.test(signUpError.message)
          ? t(
              "الإيميل ده مسجل قبل كده، سجّل دخول.",
              "This email is already registered — sign in instead.",
            )
          : t("حصلت مشكلة في إنشاء الحساب، جرّب تاني.", "Could not create the account, please try again."),
      );
      return;
    }
    // Supabase returns a user with no identities when the email is
    // already registered (anti-enumeration), with no session.
    if (data.user && data.user.identities?.length === 0) {
      setError(
        t(
          "الإيميل ده مسجل قبل كده، سجّل دخول.",
          "This email is already registered — sign in instead.",
        ),
      );
      return;
    }
    if (data.session && data.user) {
      await syncProfile(data.user.id, {
        fullName: fullName.trim(),
        phone: canonical,
        governorate,
        area,
        email: email.trim(),
      });
      goToAccount();
      return;
    }
    setNotice(
      t(
        "تم إنشاء الحساب. افتح إيميلك ودوس على رابط التأكيد عشان تفعّل الحساب وتسجّل دخول.",
        "Account created. Open your email and tap the confirmation link to activate it and sign in.",
      ),
    );
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const id = identifier.trim();
    setBusy(true);
    setError(null);
    setNotice(null);

    let loginEmail = id;
    if (!id.includes("@")) {
      const canonical = canonicalPhone(id);
      if (!canonical) {
        setBusy(false);
        return setError(
          t(
            "اكتب إيميل صحيح أو رقم موبايل صحيح (01xxxxxxxxx).",
            "Enter a valid email or mobile number (01xxxxxxxxx).",
          ),
        );
      }
      const { data: resolved, error: rpcError } = await supabase.rpc(
        "email_for_phone",
        { p_phone: canonical },
      );
      if (rpcError) {
        // RPC not there yet (migration 0009 not applied).
        setBusy(false);
        return setError(
          t(
            "الدخول برقم الموبايل هيتفعّل قريب، سجّل دخول بالإيميل دلوقتي.",
            "Phone sign-in will be enabled soon — sign in with your email for now.",
          ),
        );
      }
      if (!resolved || typeof resolved !== "string") {
        setBusy(false);
        return setError(
          t("الرقم أو الباسورد غلط.", "Wrong number or password."),
        );
      }
      loginEmail = resolved;
    }

    const { data, error: signInError } =
      await supabase.auth.signInWithPassword({
        email: loginEmail,
        password,
      });
    setBusy(false);
    if (signInError || !data.user) {
      setError(
        /confirm/i.test(signInError?.message ?? "")
          ? t(
              "حسابك لسه مش مفعّل، افتح إيميلك ودوس على رابط التأكيد.",
              "Your account is not confirmed yet — open your email and tap the confirmation link.",
            )
          : t("الإيميل/الرقم أو الباسورد غلط.", "Wrong email/number or password."),
      );
      return;
    }
    const meta = data.user.user_metadata ?? {};
    await syncProfile(data.user.id, {
      fullName: typeof meta.full_name === "string" ? meta.full_name : undefined,
      phone: typeof meta.phone === "string" ? meta.phone : undefined,
      governorate:
        typeof meta.governorate === "string" ? meta.governorate : undefined,
      area: typeof meta.area === "string" ? meta.area : undefined,
      email: data.user.email ?? undefined,
    });
    goToAccount();
  }

  async function handleForgotSendCode(e: React.FormEvent) {
    e.preventDefault();
    if (!FORGOT_PASSWORD_ENABLED) {
      setError(null);
      setNotice(t("الخدمة غير متاحة حاليًا", "This service is currently unavailable"));
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false },
    });
    setBusy(false);
    if (otpError) {
      setError(
        t(
          "مقدرناش نبعت الكود، اتأكد من الإيميل وجرّب تاني.",
          "Could not send the code — check the email and try again.",
        ),
      );
      return;
    }
    setForgotStep(2);
    setNotice(
      t(
        "بعتنا كود على إيميلك، اكتبه هنا وحط باسورد جديد.",
        "We sent a code to your email — enter it here with a new password.",
      ),
    );
  }

  async function handleForgotReset(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    if (newPassword.length < 6)
      return setError(
        t("الباسورد لازم يكون 6 حروف على الأقل.", "Password must be at least 6 characters."),
      );
    setBusy(true);
    setError(null);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: otpCode.trim(),
      type: "email",
    });
    if (verifyError) {
      setBusy(false);
      return setError(
        t(
          "الكود غلط أو انتهت صلاحيته، اطلب كود جديد.",
          "The code is wrong or expired — request a new one.",
        ),
      );
    }
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });
    setBusy(false);
    if (updateError) {
      return setError(
        t("مقدرناش نغيّر الباسورد، جرّب تاني.", "Could not change the password, please try again."),
      );
    }
    goToAccount();
  }

  const areas = areasForGovernorate(governorate);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5">
      {/* Tabs */}
      <div className="flex gap-2" role="tablist">
        {(
          [
            ["login", t("تسجيل الدخول", "Sign in")],
            ["signup", t("إنشاء حساب", "Create account")],
          ] as [Mode, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => switchMode(value)}
            className={`min-h-[44px] flex-1 rounded-xl px-3 text-sm font-semibold transition-colors ${
              mode === value
                ? "bg-accent text-white"
                : "border border-[var(--border-interactive)] text-ink-primary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {authError && !error ? (
        <p className="rounded-xl bg-error/10 px-3 py-2.5 text-sm text-error" role="alert">
          {t(
            "الدخول ما كملش (ممكن فيسبوك لسه مش مفعّل)، جرّب Google أو الإيميل.",
            "Sign-in did not complete (Facebook may not be enabled yet) — try Google or email.",
          )}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-error/10 px-3 py-2.5 text-sm text-error" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="rounded-xl bg-accent/10 px-3 py-2.5 text-sm text-ink-primary" role="status">
          {notice}
        </p>
      ) : null}

      {mode === "login" ? (
        <form onSubmit={handleLogin} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="auth-identifier" className={labelClass}>
              {t("الإيميل أو رقم الموبايل", "Email or mobile number")}
            </label>
            <input
              id="auth-identifier"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={t("example@mail.com أو 01xxxxxxxxx", "example@mail.com or 01xxxxxxxxx")}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="auth-password" className={labelClass}>
              {t("الباسورد", "Password")}
            </label>
            <input
              id="auth-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </div>
          <button type="submit" disabled={busy} className={primaryClass}>
            {busy ? t("جاري الدخول…", "Signing in…") : t("تسجيل الدخول", "Sign in")}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!FORGOT_PASSWORD_ENABLED) {
                setError(null);
                setNotice(
                  t("الخدمة غير متاحة حاليًا", "This service is currently unavailable"),
                );
                return;
              }
              switchMode("forgot");
            }}
            className="min-h-[40px] text-sm font-medium text-accent"
          >
            {t("نسيت الباسورد؟", "Forgot your password?")}
          </button>
        </form>
      ) : null}

      {mode === "signup" ? (
        <form onSubmit={handleSignup} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="auth-name" className={labelClass}>
              {t("اسم العميل", "Full name")}
            </label>
            <input
              id="auth-name"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t("الاسم بالكامل", "Your full name")}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="auth-phone" className={labelClass}>
              {t("رقم الموبايل", "Mobile number")}
            </label>
            <input
              id="auth-phone"
              required
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01xxxxxxxxx"
              className={`${inputClass} text-start`}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="auth-email" className={labelClass}>
              {t("الإيميل", "Email")}
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@mail.com"
              className={`${inputClass} text-start`}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="auth-new-password" className={labelClass}>
              {t("الباسورد", "Password")}
            </label>
            <input
              id="auth-new-password"
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("6 حروف على الأقل", "At least 6 characters")}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="auth-governorate" className={labelClass}>
                {t("المحافظة", "Governorate")}
              </label>
              <select
                id="auth-governorate"
                required
                value={governorate}
                onChange={(e) => {
                  setGovernorate(e.target.value);
                  setArea("");
                }}
                className={inputClass}
              >
                <option value="">{t("اختار المحافظة", "Choose governorate")}</option>
                {EGYPT_GOVERNORATES.map((g) => (
                  <option key={g.name} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="auth-area" className={labelClass}>
                {t("المنطقة", "Area")}
              </label>
              <select
                id="auth-area"
                required
                value={area}
                disabled={!governorate}
                onChange={(e) => setArea(e.target.value)}
                className={inputClass}
              >
                <option value="">{t("اختار المنطقة", "Choose area")}</option>
                {areas.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit" disabled={busy} className={primaryClass}>
            {busy ? t("جاري إنشاء الحساب…", "Creating account…") : t("إنشاء حساب", "Create account")}
          </button>
        </form>
      ) : null}

      {mode === "forgot" ? (
        forgotStep === 1 ? (
          <form onSubmit={handleForgotSendCode} className="flex flex-col gap-3">
            <p className="text-sm text-ink-secondary">
              {t(
                "اكتب إيميل حسابك وهنبعتلك كود عليه عشان تحط باسورد جديد.",
                "Enter your account email and we will send you a code to set a new password.",
              )}
            </p>
            <div className="flex flex-col gap-1">
              <label htmlFor="auth-forgot-email" className={labelClass}>
                {t("الإيميل", "Email")}
              </label>
              <input
                id="auth-forgot-email"
                type="email"
                required
                autoComplete="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@mail.com"
                className={`${inputClass} text-start`}
              />
            </div>
            <button type="submit" disabled={busy} className={primaryClass}>
              {busy ? t("جاري الإرسال…", "Sending…") : t("ابعت الكود", "Send the code")}
            </button>
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="min-h-[40px] text-sm font-medium text-accent"
            >
              {t("رجوع لتسجيل الدخول", "Back to sign in")}
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgotReset} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="auth-otp" className={labelClass}>
                {t("الكود اللي وصلك على الإيميل", "Code sent to your email")}
              </label>
              <input
                id="auth-otp"
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                dir="ltr"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                className={`${inputClass} text-start tracking-widest`}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="auth-reset-password" className={labelClass}>
                {t("الباسورد الجديد", "New password")}
              </label>
              <input
                id="auth-reset-password"
                type="password"
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t("6 حروف على الأقل", "At least 6 characters")}
                className={inputClass}
              />
            </div>
            <button type="submit" disabled={busy} className={primaryClass}>
              {busy
                ? t("جاري الحفظ…", "Saving…")
                : t("حفظ الباسورد والدخول", "Save password and sign in")}
            </button>
            <button
              type="button"
              onClick={() => setForgotStep(1)}
              className="min-h-[40px] text-sm font-medium text-accent"
            >
              {t("ابعت الكود تاني", "Resend the code")}
            </button>
          </form>
        )
      ) : null}

      {/* Social sign-in */}
      <div className="flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-[var(--border-interactive)]" />
        <span className="text-xs text-ink-muted">{t("أو", "or")}</span>
        <span className="h-px flex-1 bg-[var(--border-interactive)]" />
      </div>
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => signInWithOAuth("google")}
          className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-[var(--border-interactive)] bg-canvas px-4 text-sm font-semibold text-ink-primary transition-colors hover:border-accent"
        >
          <GoogleLogo size={20} weight="bold" aria-hidden />
          {t("الدخول / إنشاء حساب بـ Google", "Continue with Google")}
        </button>
        <button
          type="button"
          onClick={() => signInWithOAuth("facebook")}
          className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-[var(--border-interactive)] bg-canvas px-4 text-sm font-semibold text-ink-primary transition-colors hover:border-accent"
        >
          <FacebookLogo size={20} weight="fill" className="text-[#1877F2]" aria-hidden />
          {t("الدخول / إنشاء حساب بفيسبوك", "Continue with Facebook")}
        </button>
      </div>
      <p className="text-xs leading-relaxed text-ink-secondary">
        {t(
          "تقدر تكمل الشراء كضيف من غير حساب، وتتبع طلبك برقم الطلب والتليفون.",
          "You can also check out as a guest and track your order with its reference and phone.",
        )}
      </p>
    </div>
  );
}
