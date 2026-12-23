"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Envelope,
  Eye,
  EyeSlash,
  FacebookLogo,
  GoogleLogo,
  Key,
  Lock,
  Phone,
  User,
} from "@phosphor-icons/react";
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



/**
 * Sign In Flo design (21st.dev/@lovesickfromthe6ix/components/sign-in-flo),
 * kept exactly as supplied — same layout, colours and animation — with
 * Arabic text, RTL mirroring, and the store's real auth functions wired in.
 * Colours are the component's own shadcn tokens, scoped to this card.
 */
const floVars = {
  "--flo-background": "hsl(0 0% 100%)",
  "--flo-foreground": "hsl(240 10% 3.9%)",
  "--flo-card": "hsl(0 0% 100%)",
  "--flo-primary": "hsl(240 5.9% 10%)",
  "--flo-primary-foreground": "hsl(0 0% 98%)",
  "--flo-muted-foreground": "hsl(240 3.8% 46.1%)",
  "--flo-accent": "hsl(240 4.8% 95.9%)",
  "--flo-border": "hsl(240 5.9% 90%)",
} as React.CSSProperties;

interface FormFieldProps {
  id: string;
  type: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon: React.ReactNode;
  required?: boolean;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  dir?: "ltr" | "rtl";
  showToggle?: boolean;
  onToggle?: () => void;
  showPassword?: boolean;
  toggleLabel?: string;
}

function AnimatedFormField({
  id, type, label, value, onChange, icon, required, autoComplete,
  inputMode, dir, showToggle, onToggle, showPassword, toggleLabel,
}: FormFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  return (
    <div className="group relative">
      <div
        className="relative overflow-hidden rounded-lg border border-[var(--flo-border)] bg-[var(--flo-background)] transition-all duration-300 ease-in-out"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setMousePosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        }}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div className="absolute start-3 top-1/2 -translate-y-1/2 text-[var(--flo-muted-foreground)] transition-colors duration-200 group-focus-within:text-[var(--flo-primary)]">
          {icon}
        </div>
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          required={required}
          autoComplete={autoComplete}
          inputMode={inputMode}
          dir={dir}
          className="w-full bg-transparent py-3 pe-12 ps-10 text-[var(--flo-foreground)] placeholder:text-[var(--flo-muted-foreground)] focus:outline-none"
          placeholder=""
        />
        <label
          htmlFor={id}
          className={`pointer-events-none absolute start-10 transition-all duration-200 ease-in-out ${
            isFocused || value
              ? "top-2 text-xs font-medium text-[var(--flo-primary)]"
              : "top-1/2 -translate-y-1/2 text-sm text-[var(--flo-muted-foreground)]"
          }`}
        >
          {label}
        </label>
        {showToggle ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label={toggleLabel}
            className="absolute end-3 top-1/2 -translate-y-1/2 text-[var(--flo-muted-foreground)] transition-colors hover:text-[var(--flo-foreground)]"
          >
            {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
          </button>
        ) : null}
        {isHovering ? (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(200px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(59, 130, 246, 0.1) 0%, transparent 70%)`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

function SocialButton({
  icon, name, onClick,
}: {
  icon: React.ReactNode;
  name: string;
  onClick: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={name}
      title={name}
      className="group relative overflow-hidden rounded-lg border border-[var(--flo-border)] bg-[var(--flo-background)] p-3 transition-all duration-300 ease-in-out hover:bg-[var(--flo-accent)]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 transition-transform duration-500 ${
          isHovered ? "translate-x-0" : "-translate-x-full"
        }`}
      />
      <div className="relative flex justify-center text-[var(--flo-foreground)] transition-colors group-hover:text-[var(--flo-primary)]">
        {icon}
      </div>
    </button>
  );
}

function FloatingParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;
    const canvas: HTMLCanvasElement = canvasEl;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const setCanvasSize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    setCanvasSize();
    window.addEventListener("resize", setCanvasSize);

    class Particle {
      x = Math.random() * canvas.width;
      y = Math.random() * canvas.height;
      size = Math.random() * 2 + 1;
      speedX = (Math.random() - 0.5) * 0.5;
      speedY = (Math.random() - 0.5) * 0.5;
      opacity = Math.random() * 0.3;
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x > canvas.width) this.x = 0;
        if (this.x < 0) this.x = canvas.width;
        if (this.y > canvas.height) this.y = 0;
        if (this.y < 0) this.y = canvas.height;
      }
      draw() {
        if (!ctx) return;
        ctx.fillStyle = `rgba(59, 130, 246, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const particles = Array.from({ length: 50 }, () => new Particle());
    let frame = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((particle) => {
        particle.update();
        particle.draw();
      });
      frame = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener("resize", setCanvasSize);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ zIndex: 1 }}
    />
  );
}

const selectClass =
  "w-full rounded-lg border border-[var(--flo-border)] bg-[var(--flo-background)] px-3 py-3 text-sm text-[var(--flo-foreground)] focus:outline-none";
const selectLabelClass = "text-xs font-medium text-[var(--flo-muted-foreground)]";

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
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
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
      const msg = signUpError.message;
      setError(
        /already|registered|exists/i.test(msg)
          ? t(
              "الإيميل ده مسجل قبل كده، سجّل دخول.",
              "This email is already registered — sign in instead.",
            )
          : /weak|password/i.test(msg)
            ? t(
                "الباسورد ضعيف، اختار باسورد أقوى (حروف وأرقام).",
                "Password is too weak — choose a stronger one (letters and numbers).",
              )
            : /rate|too many/i.test(msg)
              ? t(
                  "محاولات كتير، استنى شوية وجرّب تاني.",
                  "Too many attempts — wait a bit and try again.",
                )
              : /invalid.*email|email.*invalid/i.test(msg)
                ? t("الإيميل مش صحيح، راجعه.", "That email looks invalid — check it.")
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

  const isSignUp = mode === "signup";
  const submitButton = (label: string, busyLabel: string) => (
    <button
      type="submit"
      disabled={busy}
      className="group relative w-full overflow-hidden rounded-lg bg-[var(--flo-primary)] px-4 py-3 font-medium text-[var(--flo-primary-foreground)] transition-all duration-300 ease-in-out hover:bg-[var(--flo-primary)]/90 focus:outline-none focus:ring-2 focus:ring-[var(--flo-primary)] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span
        className={`transition-opacity duration-200 ${busy ? "opacity-0" : "opacity-100"}`}
      >
        {label}
      </span>
      {busy ? (
        <span className="absolute inset-0 flex items-center justify-center" aria-label={busyLabel}>
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--flo-primary-foreground)]/30 border-t-[var(--flo-primary-foreground)]" />
        </span>
      ) : null}
      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-in-out group-hover:translate-x-full" />
    </button>
  );

  return (
    <div
      style={floVars}
      className="relative flex items-center justify-center overflow-hidden rounded-2xl bg-[var(--flo-background)] p-4 text-[var(--flo-foreground)]"
    >
      <FloatingParticles />

      <div className="relative z-10 w-full max-w-md">
        <div className="rounded-2xl border border-[var(--flo-border)] bg-[var(--flo-card)]/80 p-8 shadow-2xl backdrop-blur-xl">
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--flo-primary)]/10">
              <User size={32} className="text-[var(--flo-primary)]" aria-hidden />
            </div>
            <h2 className="mb-2 text-3xl font-bold text-[var(--flo-foreground)]">
              {mode === "forgot"
                ? t("استعادة كلمة السر", "Reset your password")
                : isSignUp
                  ? t("إنشاء حساب", "Create Account")
                  : t("أهلًا بعودتك", "Welcome Back")}
            </h2>
            <p className="text-[var(--flo-muted-foreground)]">
              {mode === "forgot"
                ? forgotStep === 1
                  ? t(
                      "اكتب إيميل حسابك وهنبعتلك كود عليه عشان تحط باسورد جديد.",
                      "Enter your account email and we will send you a code to set a new password.",
                    )
                  : t(
                      "بعتنا كود على إيميلك، اكتبه هنا وحط باسورد جديد.",
                      "We sent a code to your email — enter it here with a new password.",
                    )
                : isSignUp
                  ? t("سجّل عشان تبدأ", "Sign up to get started")
                  : t("سجّل دخول عشان تكمل", "Sign in to continue")}
            </p>
          </div>

          {authError && !error ? (
            <p className="mb-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-600" role="alert">
              {t(
                "الدخول ما كملش (ممكن فيسبوك لسه مش مفعّل)، جرّب Google أو الإيميل.",
                "Sign-in did not complete (Facebook may not be enabled yet) — try Google or email.",
              )}
            </p>
          ) : null}
          {error ? (
            <p className="mb-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-600" role="alert">
              {error}
            </p>
          ) : null}
          {notice ? (
            <p
              className="mb-4 rounded-lg bg-[var(--flo-accent)] px-3 py-2.5 text-sm text-[var(--flo-foreground)]"
              role="status"
            >
              {notice}
            </p>
          ) : null}

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-6">
              <AnimatedFormField
                id="auth-identifier"
                type="text"
                label={t("الإيميل أو رقم الموبايل", "Email Address")}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                icon={<Envelope size={18} aria-hidden />}
                required
                autoComplete="username"
              />
              <AnimatedFormField
                id="auth-password"
                type={showPassword ? "text" : "password"}
                label={t("كلمة السر", "Password")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock size={18} aria-hidden />}
                required
                autoComplete="current-password"
                showToggle
                onToggle={() => setShowPassword(!showPassword)}
                showPassword={showPassword}
                toggleLabel={t("إظهار كلمة السر", "Show password")}
              />
              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[var(--flo-border)] bg-[var(--flo-background)] text-[var(--flo-primary)] focus:ring-2 focus:ring-[var(--flo-primary)]"
                  />
                  <span className="text-sm text-[var(--flo-muted-foreground)]">
                    {t("افتكرني", "Remember me")}
                  </span>
                </label>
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
                  className="text-sm text-[var(--flo-primary)] hover:underline"
                >
                  {t("نسيت كلمة السر؟", "Forgot password?")}
                </button>
              </div>
              {submitButton(t("تسجيل الدخول", "Sign In"), t("جاري الدخول…", "Signing in…"))}
            </form>
          ) : null}

          {mode === "signup" ? (
            <form onSubmit={handleSignup} className="space-y-6">
              <AnimatedFormField
                id="auth-name"
                type="text"
                label={t("الاسم بالكامل", "Full Name")}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                icon={<User size={18} aria-hidden />}
                required
                autoComplete="name"
              />
              <AnimatedFormField
                id="auth-phone"
                type="tel"
                label={t("رقم الموبايل", "Mobile number")}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                icon={<Phone size={18} aria-hidden />}
                required
                autoComplete="tel"
                inputMode="tel"
                dir="ltr"
              />
              <AnimatedFormField
                id="auth-email"
                type="email"
                label={t("الإيميل", "Email Address")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Envelope size={18} aria-hidden />}
                required
                autoComplete="email"
                dir="ltr"
              />
              <AnimatedFormField
                id="auth-new-password"
                type={showPassword ? "text" : "password"}
                label={t("كلمة السر (6 حروف على الأقل)", "Password")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock size={18} aria-hidden />}
                required
                autoComplete="new-password"
                showToggle
                onToggle={() => setShowPassword(!showPassword)}
                showPassword={showPassword}
                toggleLabel={t("إظهار كلمة السر", "Show password")}
              />
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="auth-governorate" className={selectLabelClass}>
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
                    className={selectClass}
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
                  <label htmlFor="auth-area" className={selectLabelClass}>
                    {t("المنطقة", "Area")}
                  </label>
                  <select
                    id="auth-area"
                    required
                    value={area}
                    disabled={!governorate}
                    onChange={(e) => setArea(e.target.value)}
                    className={selectClass}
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
              {submitButton(
                t("إنشاء حساب", "Create Account"),
                t("جاري إنشاء الحساب…", "Creating account…"),
              )}
            </form>
          ) : null}

          {mode === "forgot" ? (
            forgotStep === 1 ? (
              <form onSubmit={handleForgotSendCode} className="space-y-6">
                <AnimatedFormField
                  id="auth-forgot-email"
                  type="email"
                  label={t("الإيميل", "Email Address")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={<Envelope size={18} aria-hidden />}
                  required
                  autoComplete="email"
                  dir="ltr"
                />
                {submitButton(t("ابعت الكود", "Send the code"), t("جاري الإرسال…", "Sending…"))}
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="text-sm font-medium text-[var(--flo-primary)] hover:underline"
                  >
                    {t("رجوع لتسجيل الدخول", "Back to sign in")}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleForgotReset} className="space-y-6">
                <AnimatedFormField
                  id="auth-otp"
                  type="text"
                  label={t("الكود اللي وصلك على الإيميل", "Code sent to your email")}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  icon={<Key size={18} aria-hidden />}
                  required
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  dir="ltr"
                />
                <AnimatedFormField
                  id="auth-reset-password"
                  type={showPassword ? "text" : "password"}
                  label={t("كلمة السر الجديدة", "New password")}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  icon={<Lock size={18} aria-hidden />}
                  required
                  autoComplete="new-password"
                  showToggle
                  onToggle={() => setShowPassword(!showPassword)}
                  showPassword={showPassword}
                  toggleLabel={t("إظهار كلمة السر", "Show password")}
                />
                {submitButton(
                  t("حفظ كلمة السر والدخول", "Save password and sign in"),
                  t("جاري الحفظ…", "Saving…"),
                )}
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="text-sm font-medium text-[var(--flo-primary)] hover:underline"
                  >
                    {t("ابعت الكود تاني", "Resend the code")}
                  </button>
                </div>
              </form>
            )
          ) : null}

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--flo-border)]" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-[var(--flo-card)] px-2 text-[var(--flo-muted-foreground)]">
                  {t("أو كمل بـ", "Or continue with")}
                </span>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <SocialButton
                icon={<GoogleLogo size={20} weight="bold" aria-hidden />}
                name={t("الدخول / إنشاء حساب بـ Google", "Continue with Google")}
                onClick={() => signInWithOAuth("google")}
              />
              <SocialButton
                icon={<FacebookLogo size={20} weight="fill" aria-hidden />}
                name={t("الدخول / إنشاء حساب بفيسبوك", "Continue with Facebook")}
                onClick={() => signInWithOAuth("facebook")}
              />
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-[var(--flo-muted-foreground)]">
              {isSignUp
                ? t("عندك حساب بالفعل؟", "Already have an account?")
                : t("ما عندكش حساب؟", "Don't have an account?")}{" "}
              <button
                type="button"
                onClick={() => switchMode(isSignUp ? "login" : "signup")}
                className="font-medium text-[var(--flo-primary)] hover:underline"
              >
                {isSignUp ? t("سجّل دخول", "Sign in") : t("إنشاء حساب", "Sign up")}
              </button>
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[var(--flo-muted-foreground)]">
              {t(
                "تقدر تكمل الشراء كضيف من غير حساب، وتتبع طلبك برقم الطلب والتليفون.",
                "You can also check out as a guest and track your order with its reference and phone.",
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
