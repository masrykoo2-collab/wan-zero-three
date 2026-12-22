import { NextResponse, type NextRequest } from "next/server";
import {
  IS_ADMIN_SUPABASE_ENABLED,
  IS_SUPABASE_CONFIGURED,
} from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Server-side MFA steps for the admin security page.
 *
 * The browser cannot always reach supabase.co directly (extensions /
 * network filtering break listFactors with "Failed to fetch"), while
 * sign-in already works through the server callback. So every MFA
 * call runs here with the caller's own session cookies. The QR and
 * manual secret are returned only to that same signed-in session over
 * HTTPS and are never logged. The admin gate (guard.ts) is unchanged:
 * nothing here grants dashboard access by itself.
 */

type SupabaseServerClient = NonNullable<
  Awaited<ReturnType<typeof createSupabaseServerClient>>
>;

async function requireSession(): Promise<
  | { supabase: SupabaseServerClient }
  | { response: NextResponse }
> {
  if (!IS_ADMIN_SUPABASE_ENABLED || !IS_SUPABASE_CONFIGURED) {
    return {
      response: NextResponse.json({ unconfigured: true }, { status: 503 }),
    };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      response: NextResponse.json({ unconfigured: true }, { status: 503 }),
    };
  }
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) {
    return {
      response: NextResponse.json({ signedIn: false }, { status: 401 }),
    };
  }
  return { supabase };
}

export async function GET() {
  const auth = await requireSession();
  if ("response" in auth) return auth.response;
  const { supabase } = auth;

  const { data: aalData } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error || !data) {
    return NextResponse.json(
      { signedIn: true, error: error?.message ?? "listFactors failed" },
      { status: 502 },
    );
  }
  const verified = data.totp.find((f) => f.status === "verified");
  return NextResponse.json({
    signedIn: true,
    aal: aalData?.currentLevel ?? null,
    verifiedFactorId: verified?.id ?? null,
    needsEnroll: !verified,
  });
}

export async function POST(request: NextRequest) {
  // Same-origin only: session cookies must not be usable cross-site.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.nextUrl.host) {
    return NextResponse.json({ error: "bad origin" }, { status: 403 });
  }

  const auth = await requireSession();
  if ("response" in auth) return auth.response;
  const { supabase } = auth;

  let body: { action?: unknown; factorId?: unknown; code?: unknown } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  if (body.action === "enroll") {
    const { data: existing } = await supabase.auth.mfa.listFactors();
    for (const f of existing?.all ?? []) {
      if (f.status !== "verified") {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
    }
    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "One Zero Three Admin",
    });
    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "enroll failed" },
        { status: 502 },
      );
    }
    return NextResponse.json({
      factorId: data.id,
      qrCode: data.totp.qr_code,
      secret: data.totp.secret,
    });
  }

  if (body.action === "verify") {
    const factorId = typeof body.factorId === "string" ? body.factorId : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";
    if (!factorId || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "bad request" }, { status: 400 });
    }
    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code,
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    // challengeAndVerify rotates the session to aal2; the server
    // client writes the new cookies on this response.
    return NextResponse.json({ ok: true, aal: "aal2" });
  }

  return NextResponse.json({ error: "bad request" }, { status: 400 });
}
