import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Customer sign-up / sign-in through the site server.
 * Some browsers/extensions block direct fetch to supabase.co, which made
 * account creation fail with a generic error; the server talks to
 * Supabase instead and session cookies are set on this response.
 */

function canonicalPhone(value: string): string | null {
  let digits = value.replace(/[^0-9+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("0020")) digits = `0${digits.slice(4)}`;
  else if (digits.startsWith("20") && digits.length === 12)
    digits = `0${digits.slice(2)}`;
  return /^01[0125]\d{8}$/.test(digits) ? digits : null;
}

async function syncProfile(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  userId: string,
  data: Record<string, string | undefined>,
) {
  const full: Record<string, string> = { id: userId };
  if (data.fullName) full.full_name = data.fullName;
  if (data.phone) full.phone = data.phone;
  if (data.governorate) full.governorate = data.governorate;
  if (data.area) full.area = data.area;
  if (data.email) full.email = data.email;
  await supabase.from("profiles").upsert(full, { onConflict: "id" });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase)
    return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const body = (await request.json().catch(() => ({}))) as Record<
    string,
    string
  >;
  const origin = new URL(request.url).origin;

  if (body.action === "signup") {
    const phone = canonicalPhone(body.phone ?? "");
    if (!phone)
      return NextResponse.json({ error: "invalid_phone" }, { status: 400 });
    const { data, error } = await supabase.auth.signUp({
      email: (body.email ?? "").trim(),
      password: body.password ?? "",
      options: {
        data: {
          full_name: (body.fullName ?? "").trim(),
          phone,
          governorate: body.governorate,
          area: body.area,
        },
        emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(body.next ?? "/account")}`,
      },
    });
    if (error)
      return NextResponse.json(
        { error: "signup_failed", message: error.message },
        { status: 400 },
      );
    if (data.user && data.user.identities?.length === 0)
      return NextResponse.json(
        { error: "already_registered" },
        { status: 409 },
      );
    if (data.session && data.user) {
      await syncProfile(supabase, data.user.id, {
        fullName: (body.fullName ?? "").trim(),
        phone,
        governorate: body.governorate,
        area: body.area,
        email: (body.email ?? "").trim(),
      });
      return NextResponse.json({ ok: true, session: true });
    }
    return NextResponse.json({ ok: true, session: false });
  }

  if (body.action === "login") {
    let loginEmail = (body.identifier ?? "").trim();
    if (!loginEmail.includes("@")) {
      const phone = canonicalPhone(loginEmail);
      if (!phone)
        return NextResponse.json(
          { error: "invalid_identifier" },
          { status: 400 },
        );
      const { data: resolved, error: rpcError } = await supabase.rpc(
        "email_for_phone",
        { p_phone: phone },
      );
      if (rpcError || !resolved || typeof resolved !== "string")
        return NextResponse.json(
          { error: "wrong_credentials" },
          { status: 401 },
        );
      loginEmail = resolved;
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: body.password ?? "",
    });
    if (error || !data.user)
      return NextResponse.json(
        {
          error: /confirm/i.test(error?.message ?? "")
            ? "not_confirmed"
            : "wrong_credentials",
        },
        { status: 401 },
      );
    const meta = data.user.user_metadata ?? {};
    await syncProfile(supabase, data.user.id, {
      fullName: typeof meta.full_name === "string" ? meta.full_name : undefined,
      phone: typeof meta.phone === "string" ? meta.phone : undefined,
      governorate:
        typeof meta.governorate === "string" ? meta.governorate : undefined,
      area: typeof meta.area === "string" ? meta.area : undefined,
      email: data.user.email ?? undefined,
    });
    return NextResponse.json({ ok: true, session: true });
  }

  return NextResponse.json({ error: "unknown_action" }, { status: 400 });
}
