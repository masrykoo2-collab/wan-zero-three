import { NextResponse, type NextRequest } from "next/server";
import { getAdminGate } from "@/features/admin/guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isValidWalletCode, normalizeWalletCode } from "@/lib/commerce/wallet";

/**
 * Dashboard wallets with the admin's own session cookies, same gate as
 * /api/admin/orders (profiles.role='admin' + aal2; RLS + the ops check
 * inside the RPCs govern the actual read/write). No secret key used.
 * Customer identity comes from profiles (full_name/phone/email, 0009).
 *
 * GET  ?q=<name|phone|email> -> { customers: [{id, full_name, phone,
 *      email, balance_egp}], codes: [{code, amount_egp, is_active}] }
 *      Without q: customers who already have a wallet, newest first.
 * GET  ?customerId=<uuid>    -> { transactions: [...] } newest first.
 * POST { action: "adjust", customerId, amount, reason }
 *      -> { ok: true, balance_egp }   (admin_adjust_wallet RPC)
 * POST { action: "setCode", code, amount, isActive }
 *      -> { ok: true }                (admin_set_wallet_code RPC)
 * Errors: { error: string } — 400 invalid input, 401 signed-out,
 *         403 bad origin / not admin+aal2, 502 database error
 *         (including migration 0015 not applied yet), 503 unconfigured.
 */

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function badOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== request.nextUrl.host;
  } catch {
    return true;
  }
}

async function requireAdmin() {
  const gate = await getAdminGate();
  if (gate.state === "unconfigured") {
    return { response: NextResponse.json({ unconfigured: true }, { status: 503 }) };
  }
  if (gate.state === "signed-out") {
    return { response: NextResponse.json({ error: "signed-out" }, { status: 401 }) };
  }
  if (gate.state !== "ok") {
    return { response: NextResponse.json({ error: gate.state }, { status: 403 }) };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { response: NextResponse.json({ unconfigured: true }, { status: 503 }) };
  }
  return { supabase };
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { supabase } = auth;

  const customerId = request.nextUrl.searchParams.get("customerId");
  if (customerId) {
    if (!UUID_RE.test(customerId)) {
      return NextResponse.json(
        { error: "customerId must be a uuid" },
        { status: 400 },
      );
    }
    const { data, error } = await supabase
      .from("wallet_transactions")
      .select("id,amount_egp,type,balance_after,code,order_id,reason,created_at")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) {
      return NextResponse.json(
        { error: `wallet_transactions: ${error.message}` },
        { status: 502 },
      );
    }
    return NextResponse.json({ transactions: data ?? [] });
  }

  const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
  // PostgREST or() filter: strip the characters that would break it.
  const safeQ = q.replace(/[,()*%\\]/g, " ").trim();

  const codesRes = await supabase
    .from("wallet_codes")
    .select("code,amount_egp,is_active")
    .order("code");
  if (codesRes.error) {
    return NextResponse.json(
      { error: `wallet_codes: ${codesRes.error.message}` },
      { status: 502 },
    );
  }

  let profiles: Array<{
    id: string;
    full_name: string | null;
    phone: string | null;
    email: string | null;
  }> = [];
  let balances = new Map<string, number>();

  if (safeQ) {
    const { data, error } = await supabase
      .from("profiles")
      .select("id,full_name,phone,email")
      .or(
        `full_name.ilike.%${safeQ}%,phone.ilike.%${safeQ}%,email.ilike.%${safeQ}%`,
      )
      .limit(50);
    if (error) {
      return NextResponse.json(
        { error: `profiles: ${error.message}` },
        { status: 502 },
      );
    }
    profiles = data ?? [];
    if (profiles.length > 0) {
      const { data: wallets, error: walletsError } = await supabase
        .from("customer_wallets")
        .select("customer_id,balance_egp")
        .in(
          "customer_id",
          profiles.map((profile) => profile.id),
        );
      if (walletsError) {
        return NextResponse.json(
          { error: `customer_wallets: ${walletsError.message}` },
          { status: 502 },
        );
      }
      balances = new Map(
        (wallets ?? []).map((wallet) => [
          wallet.customer_id,
          Number(wallet.balance_egp),
        ]),
      );
    }
  } else {
    const { data: wallets, error: walletsError } = await supabase
      .from("customer_wallets")
      .select("customer_id,balance_egp")
      .order("updated_at", { ascending: false })
      .limit(50);
    if (walletsError) {
      return NextResponse.json(
        { error: `customer_wallets: ${walletsError.message}` },
        { status: 502 },
      );
    }
    balances = new Map(
      (wallets ?? []).map((wallet) => [
        wallet.customer_id,
        Number(wallet.balance_egp),
      ]),
    );
    if (balances.size > 0) {
      const { data, error } = await supabase
        .from("profiles")
        .select("id,full_name,phone,email")
        .in("id", [...balances.keys()]);
      if (error) {
        return NextResponse.json(
          { error: `profiles: ${error.message}` },
          { status: 502 },
        );
      }
      const byId = new Map((data ?? []).map((profile) => [profile.id, profile]));
      profiles = [...balances.keys()]
        .map((id) => byId.get(id))
        .filter((profile) => profile !== undefined);
    }
  }

  return NextResponse.json({
    customers: profiles.map((profile) => ({
      ...profile,
      balance_egp: balances.get(profile.id) ?? 0,
    })),
    codes: codesRes.data ?? [],
  });
}

export async function POST(request: NextRequest) {
  if (badOrigin(request)) {
    return NextResponse.json({ error: "bad origin" }, { status: 403 });
  }
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { supabase } = auth;

  const body = (await request.json().catch(() => null)) as
    | {
        action?: unknown;
        customerId?: unknown;
        amount?: unknown;
        reason?: unknown;
        code?: unknown;
        isActive?: unknown;
      }
    | null;
  const amount = Number(body?.amount);

  if (body?.action === "adjust") {
    const customerId =
      typeof body.customerId === "string" ? body.customerId.trim() : "";
    const reason = typeof body.reason === "string" ? body.reason.trim() : "";
    if (!UUID_RE.test(customerId)) {
      return NextResponse.json(
        { error: "customerId must be a uuid" },
        { status: 400 },
      );
    }
    if (!Number.isFinite(amount) || amount === 0) {
      return NextResponse.json(
        { error: "amount must be a non-zero number" },
        { status: 400 },
      );
    }
    if (!reason) {
      return NextResponse.json({ error: "reason is required" }, { status: 400 });
    }
    const { data, error } = await supabase.rpc("admin_adjust_wallet", {
      p_customer_id: customerId,
      p_amount_egp: amount,
      p_reason: reason,
    });
    if (error) {
      return NextResponse.json(
        { error: `admin_adjust_wallet: ${error.message}` },
        { status: 502 },
      );
    }
    return NextResponse.json({ ok: true, balance_egp: Number(data) });
  }

  if (body?.action === "setCode") {
    const code =
      typeof body.code === "string" ? normalizeWalletCode(body.code) : "";
    if (!isValidWalletCode(code)) {
      return NextResponse.json(
        { error: "code must be 6 alphanumeric characters" },
        { status: 400 },
      );
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "amount must be a positive number" },
        { status: 400 },
      );
    }
    const { error } = await supabase.rpc("admin_set_wallet_code", {
      p_code: code,
      p_amount_egp: amount,
      p_is_active: body.isActive !== false,
    });
    if (error) {
      return NextResponse.json(
        { error: `admin_set_wallet_code: ${error.message}` },
        { status: 502 },
      );
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json(
    { error: 'action must be "adjust" or "setCode"' },
    { status: 400 },
  );
}
