"use client";

import { useEffect, useState } from "react";
import { Wallet } from "@phosphor-icons/react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { formatMoney } from "@/lib/commerce/format";
import {
  isValidWalletCode,
  normalizeWalletCode,
  walletErrorCode,
  walletErrorMessage,
  walletTxLabel,
  type WalletTransactionView,
} from "@/lib/commerce/wallet";

const inputCls =
  "w-full rounded-xl border border-[var(--border-interactive)] bg-canvas px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent";
const cardCls =
  "flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5";

type WalletState =
  | { kind: "loading" }
  | { kind: "unavailable" }
  | { kind: "ready"; balance: number; transactions: WalletTransactionView[] };

/**
 * Wallet card in My Account: balance, ledger history, redeem a code.
 * Reads go through RLS (own rows only); redeeming is the
 * redeem_wallet_code RPC (migration 0015). Until that migration is
 * applied the tables do not exist and the card quietly says the wallet
 * is not available yet instead of breaking the account page.
 */
export function WalletSection({ locale }: { locale: string }) {
  const isAr = locale === "ar";
  const [state, setState] = useState<WalletState>({ kind: "loading" });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  async function fetchWallet(): Promise<WalletState> {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return { kind: "unavailable" };
    const [walletRes, txRes] = await Promise.all([
      supabase.from("customer_wallets").select("balance_egp").maybeSingle(),
      supabase
        .from("wallet_transactions")
        .select("id,amount_egp,type,balance_after,code,order_id,reason,created_at")
        .order("created_at", { ascending: false })
        .limit(50),
    ]);
    if (walletRes.error || txRes.error) return { kind: "unavailable" };
    return {
      kind: "ready",
      // No wallet row yet simply means a zero balance.
      balance: Number(walletRes.data?.balance_egp ?? 0),
      transactions: (txRes.data ?? []).map((row) => ({
        id: row.id,
        amountEgp: Number(row.amount_egp),
        type: row.type,
        balanceAfter: Number(row.balance_after),
        code: row.code,
        orderId: row.order_id,
        reason: row.reason,
        createdAt: row.created_at,
      })),
    };
  }

  useEffect(() => {
    let cancelled = false;
    void fetchWallet().then((next) => {
      if (!cancelled) setState(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function redeem(event: React.FormEvent) {
    event.preventDefault();
    const normalized = normalizeWalletCode(code);
    if (!isValidWalletCode(normalized)) {
      setNotice({
        ok: false,
        text: walletErrorMessage("wallet_code_invalid", isAr),
      });
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setNotice({
        ok: false,
        text: walletErrorMessage("wallet_unavailable", isAr),
      });
      return;
    }
    setBusy(true);
    setNotice(null);
    const { data, error } = await supabase.rpc("redeem_wallet_code", {
      p_code: normalized,
    });
    setBusy(false);
    if (error) {
      setNotice({
        ok: false,
        text: walletErrorMessage(walletErrorCode(error.message), isAr),
      });
      return;
    }
    const row = Array.isArray(data) ? data[0] : null;
    const credited = Number(row?.credited_egp ?? 0);
    setCode("");
    setNotice({
      ok: true,
      text: isAr
        ? `تمت إضافة ${formatMoney(credited, locale)} لمحفظتك.`
        : `${formatMoney(credited, locale)} was added to your wallet.`,
    });
    void fetchWallet().then(setState);
  }

  return (
    <div className={cardCls}>
      <h2 className="flex items-center gap-2 text-sm font-bold text-ink-primary">
        <Wallet size={16} aria-hidden />
        {isAr ? "محفظتي" : "My Wallet"}
      </h2>

      {state.kind === "loading" ? (
        <p className="text-sm text-ink-secondary">
          {isAr ? "جاري تحميل المحفظة…" : "Loading your wallet…"}
        </p>
      ) : state.kind === "unavailable" ? (
        <p className="text-sm text-ink-secondary">
          {isAr
            ? "المحفظة غير متاحة حاليًا، حاول مرة أخرى لاحقًا."
            : "The wallet is not available yet, please try again later."}
        </p>
      ) : (
        <>
          <div className="flex items-center justify-between rounded-xl bg-canvas p-3">
            <span className="text-sm text-ink-secondary">
              {isAr ? "رصيد المحفظة" : "Wallet balance"}
            </span>
            <span
              className="text-lg font-bold tabular-nums text-ink-primary"
              dir="ltr"
            >
              {formatMoney(state.balance, locale)}
            </span>
          </div>

          <form onSubmit={redeem} className="flex gap-2">
            <input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              maxLength={6}
              dir="ltr"
              autoComplete="off"
              aria-label={isAr ? "كود إضافة الرصيد" : "Wallet code"}
              placeholder={isAr ? "كود من 6 خانات" : "6-character code"}
              className={`${inputCls} flex-1 text-center uppercase tracking-widest`}
            />
            <button
              type="submit"
              disabled={busy || code.trim().length === 0}
              className="min-h-[44px] shrink-0 rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {busy
                ? isAr
                  ? "جاري الإضافة…"
                  : "Adding…"
                : isAr
                  ? "إضافة رصيد"
                  : "Add credit"}
            </button>
          </form>

          {notice ? (
            <p
              role="status"
              className={`rounded-xl p-3 text-center text-sm ${
                notice.ok
                  ? "bg-success/10 text-success"
                  : "bg-error/10 text-error"
              }`}
            >
              {notice.text}
            </p>
          ) : null}

          {state.transactions.length === 0 ? (
            <p className="text-sm text-ink-secondary">
              {isAr
                ? "لا توجد حركات في المحفظة بعد."
                : "No wallet transactions yet."}
            </p>
          ) : (
            <ul className="flex flex-col gap-1">
              {state.transactions.map((tx) => (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-canvas px-3 py-2"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink-primary">
                      {walletTxLabel(tx.type, isAr)}
                      {tx.code ? (
                        <span dir="ltr" className="text-ink-muted">
                          {" "}
                          ({tx.code})
                        </span>
                      ) : null}
                    </span>
                    <span className="block text-xs text-ink-secondary">
                      {new Date(tx.createdAt).toLocaleDateString(
                        isAr ? "ar-EG-u-nu-latn" : "en-GB",
                      )}
                      {tx.reason ? ` · ${tx.reason}` : ""}
                    </span>
                  </span>
                  <span className="text-end">
                    <span
                      dir="ltr"
                      className={`block text-sm font-semibold tabular-nums ${
                        tx.amountEgp >= 0 ? "text-success" : "text-error"
                      }`}
                    >
                      {tx.amountEgp >= 0 ? "+" : "−"}
                      {formatMoney(Math.abs(tx.amountEgp), locale)}
                    </span>
                    <span
                      dir="ltr"
                      className="block text-xs tabular-nums text-ink-muted"
                    >
                      {formatMoney(tx.balanceAfter, locale)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
