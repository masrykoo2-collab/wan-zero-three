"use client";
import { useCallback, useEffect, useState } from "react";
import { walletTxLabel } from "@/lib/commerce/wallet";

interface WalletCustomer {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  balance_egp: number | string;
}
interface WalletCode {
  code: string;
  amount_egp: number | string;
  is_active: boolean;
}
interface WalletTx {
  id: string;
  amount_egp: number | string;
  type: string;
  balance_after: number | string;
  code: string | null;
  order_id: string | null;
  reason: string | null;
  created_at: string;
}

const card =
  "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900";
const input =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800";
const fmt = (n: number) => n.toLocaleString("ar-EG");

/**
 * «المحافظ» dashboard section: search customers by name/phone/email,
 * see balances + ledger, manual adjust (amount + mandatory reason),
 * and manage wallet codes (one103 value + on/off). All reads/writes go
 * through /api/admin/wallets with the admin session; the RPCs enforce
 * ops-only + ledger rules in the database (migration 0015).
 */
export function WalletsSection({ gateState }: { gateState: string }) {
  const [query, setQuery] = useState("");
  const [customers, setCustomers] = useState<WalletCustomer[] | null>(null);
  const [codes, setCodes] = useState<WalletCode[]>([]);
  const [selected, setSelected] = useState<WalletCustomer | null>(null);
  const [transactions, setTransactions] = useState<WalletTx[] | null>(null);
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustReason, setAdjustReason] = useState("");
  const [codeDrafts, setCodeDrafts] = useState<
    Record<string, { amount: string; isActive: boolean }>
  >({});
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const fetchWallets = useCallback(async (q: string) => {
    try {
      const res = await fetch(
        `/api/admin/wallets${q ? `?q=${encodeURIComponent(q)}` : ""}`,
      );
      const body = (await res.json().catch(() => ({}))) as {
        customers?: WalletCustomer[];
        codes?: WalletCode[];
        error?: string;
      };
      if (!res.ok) {
        return {
          customers: [] as WalletCustomer[],
          codes: [] as WalletCode[],
          error: `تعذر تحميل المحافظ: ${body.error ?? res.status} — تأكد إن migration 0015 اتطبقت.`,
        };
      }
      return {
        customers: body.customers ?? [],
        codes: body.codes ?? [],
        error: "",
      };
    } catch {
      return {
        customers: [] as WalletCustomer[],
        codes: [] as WalletCode[],
        error: "تعذر الاتصال بالسيرفر لتحميل المحافظ.",
      };
    }
  }, []);

  const applyWallets = useCallback(
    (result: Awaited<ReturnType<typeof fetchWallets>>) => {
      setCustomers(result.customers);
      if (!result.error) {
        setCodes(result.codes);
        setCodeDrafts(
          Object.fromEntries(
            result.codes.map((code) => [
              code.code,
              { amount: String(code.amount_egp), isActive: code.is_active },
            ]),
          ),
        );
      }
      setStatus(result.error);
      setBusy(false);
    },
    [],
  );

  const load = useCallback(
    (q: string) => fetchWallets(q).then(applyWallets),
    [fetchWallets, applyWallets],
  );

  useEffect(() => {
    if (gateState !== "ok") return;
    let cancelled = false;
    void fetchWallets("").then((result) => {
      if (!cancelled) applyWallets(result);
    });
    return () => {
      cancelled = true;
    };
  }, [gateState, fetchWallets, applyWallets]);

  const openCustomer = async (customer: WalletCustomer) => {
    setSelected(customer);
    setTransactions(null);
    setAdjustAmount("");
    setAdjustReason("");
    try {
      const res = await fetch(
        `/api/admin/wallets?customerId=${encodeURIComponent(customer.id)}`,
      );
      const body = (await res.json().catch(() => ({}))) as {
        transactions?: WalletTx[];
        error?: string;
      };
      if (!res.ok) {
        setTransactions([]);
        setStatus(`تعذر تحميل حركات المحفظة: ${body.error ?? res.status}`);
        return;
      }
      setTransactions(body.transactions ?? []);
    } catch {
      setTransactions([]);
      setStatus("تعذر الاتصال بالسيرفر لتحميل الحركات.");
    }
  };

  const adjust = async () => {
    if (!selected) return;
    const amount = Number(adjustAmount);
    if (!Number.isFinite(amount) || amount === 0) {
      setStatus("اكتب مبلغ تعديل غير صفري (موجب للإضافة، سالب للخصم).");
      return;
    }
    if (!adjustReason.trim()) {
      setStatus("سبب التعديل إلزامي.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/wallets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "adjust",
          customerId: selected.id,
          amount,
          reason: adjustReason.trim(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        balance_egp?: number;
        error?: string;
      };
      if (!res.ok) {
        setStatus(`تعديل الرصيد فشل: ${body.error ?? res.status}`);
        return;
      }
      const balance = Number(body.balance_egp ?? 0);
      setSelected({ ...selected, balance_egp: balance });
      setCustomers(
        (rows) =>
          rows?.map((row) =>
            row.id === selected.id ? { ...row, balance_egp: balance } : row,
          ) ?? rows,
      );
      setAdjustAmount("");
      setAdjustReason("");
      setStatus(
        `اتعدل رصيد ${selected.full_name ?? "العميل"} وبقى ${fmt(balance)} ج.م`,
      );
      void openCustomer({ ...selected, balance_egp: balance });
    } catch {
      setStatus("تعديل الرصيد فشل: تعذر الاتصال بالسيرفر.");
    } finally {
      setBusy(false);
    }
  };

  const saveCode = async (code: WalletCode) => {
    const draft = codeDrafts[code.code];
    const amount = Number(draft?.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setStatus(`قيمة كود ${code.code} لازم تكون مبلغ موجب.`);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/wallets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "setCode",
          code: code.code,
          amount,
          isActive: draft?.isActive ?? code.is_active,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus(`حفظ الكود فشل: ${body.error ?? res.status}`);
        return;
      }
      setStatus(
        `اتحفظ كود ${code.code}: ${fmt(amount)} ج.م ${draft?.isActive ? "ومفعّل" : "وموقوف"}`,
      );
      void load(query.trim());
    } catch {
      setStatus("حفظ الكود فشل: تعذر الاتصال بالسيرفر.");
    } finally {
      setBusy(false);
    }
  };

  if (gateState !== "ok") {
    return (
      <>
        <h1 className="mb-4 text-2xl font-black">المحافظ</h1>
        <div className={card}>
          قسم المحافظ محتاج دخول الأدمن وكود الحماية (aal2) عشان يعرض أرصدة
          العملاء وحركاتهم.
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-black">المحافظ</h1>
      {status ? (
        <div className="mb-4 rounded-2xl border border-sky-300 bg-sky-50 p-3 text-sm font-bold text-sky-900">
          {status}
        </div>
      ) : null}

      <div className={`${card} mb-4`}>
        <h2 className="mb-3 font-black">أكواد إضافة الرصيد</h2>
        <div className="grid gap-3">
          {codes.map((code) => {
            const draft = codeDrafts[code.code] ?? {
              amount: String(code.amount_egp),
              isActive: code.is_active,
            };
            return (
              <div
                key={code.code}
                className="flex flex-wrap items-end gap-3 rounded-xl bg-slate-100 p-3 dark:bg-slate-800"
              >
                <div className="text-lg font-black" dir="ltr">
                  {code.code}
                </div>
                <label className="text-xs font-bold">
                  القيمة (ج.م)
                  <input
                    type="number"
                    min={0}
                    className={`${input} mt-1 w-32`}
                    value={draft.amount}
                    onChange={(e) =>
                      setCodeDrafts({
                        ...codeDrafts,
                        [code.code]: { ...draft, amount: e.target.value },
                      })
                    }
                  />
                </label>
                <label className="flex items-center gap-2 pb-2 text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={draft.isActive}
                    onChange={(e) =>
                      setCodeDrafts({
                        ...codeDrafts,
                        [code.code]: { ...draft, isActive: e.target.checked },
                      })
                    }
                  />
                  مفعّل
                </label>
                <button
                  disabled={busy}
                  onClick={() => void saveCode(code)}
                  className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-black text-white disabled:opacity-60"
                >
                  حفظ الكود
                </button>
                <span className="pb-2 text-xs text-slate-500">
                  الكود بيضيف الرصيد مرة واحدة بس لكل حساب.
                </span>
              </div>
            );
          })}
          {codes.length === 0 ? (
            <p className="text-sm text-slate-500">
              مفيش أكواد محفظة لسه — كود one103 بيظهر بعد تطبيق migration
              0015.
            </p>
          ) : null}
        </div>
      </div>

      <form
        className="mb-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          void load(query.trim());
        }}
      >
        <input
          className={input}
          placeholder="ابحث باسم العميل أو الموبايل أو الإيميل…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="submit"
          disabled={busy}
          className="shrink-0 rounded-xl bg-sky-600 px-5 py-2 font-black text-white disabled:opacity-60"
        >
          بحث
        </button>
      </form>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={card}>
          <h2 className="mb-3 font-black">
            {query.trim() ? "نتائج البحث" : "عملاء عندهم محفظة"}
          </h2>
          <div className="grid gap-2">
            {(customers ?? []).map((customer) => (
              <button
                key={customer.id}
                onClick={() => void openCustomer(customer)}
                className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-right ${
                  selected?.id === customer.id
                    ? "bg-sky-100 ring-2 ring-sky-500 dark:bg-slate-800"
                    : "bg-slate-100 hover:bg-sky-50 dark:bg-slate-800"
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate font-bold">
                    {customer.full_name ?? "عميل بدون اسم"}
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    <span dir="ltr">{customer.phone ?? ""}</span>
                    {customer.email ? (
                      <>
                        {" · "}
                        <span dir="ltr">{customer.email}</span>
                      </>
                    ) : null}
                  </span>
                </span>
                <span className="shrink-0 font-black text-sky-700">
                  {fmt(Number(customer.balance_egp) || 0)} ج.م
                </span>
              </button>
            ))}
            {customers === null ? (
              <p className="text-sm text-slate-500">المحافظ بتتحمّل…</p>
            ) : customers.length === 0 ? (
              <p className="text-sm text-slate-500">
                مفيش عملاء مطابقين — ابحث بالاسم أو الموبايل أو الإيميل.
              </p>
            ) : null}
          </div>
        </div>

        <div className={card}>
          {selected ? (
            <>
              <h2 className="font-black">{selected.full_name ?? "عميل"}</h2>
              <p className="mt-1 text-sm text-slate-500">
                <span dir="ltr">{selected.phone ?? ""}</span>
                {selected.email ? (
                  <>
                    {" · "}
                    <span dir="ltr">{selected.email}</span>
                  </>
                ) : null}
              </p>
              <div className="mt-3 rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
                <div className="text-sm text-slate-500">رصيد المحفظة</div>
                <div className="text-3xl font-black text-sky-600">
                  {fmt(Number(selected.balance_egp) || 0)} ج.م
                </div>
              </div>

              <div className="mt-4 grid gap-2 border-t pt-4">
                <div className="text-sm font-black">تعديل يدوي للرصيد</div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="text-xs font-bold">
                    المبلغ (موجب إضافة / سالب خصم)
                    <input
                      type="number"
                      className={`${input} mt-1`}
                      placeholder="مثال: 50 أو -20"
                      value={adjustAmount}
                      onChange={(e) => setAdjustAmount(e.target.value)}
                    />
                  </label>
                  <label className="text-xs font-bold">
                    السبب (إلزامي)
                    <input
                      className={`${input} mt-1`}
                      placeholder="سبب التعديل"
                      value={adjustReason}
                      onChange={(e) => setAdjustReason(e.target.value)}
                    />
                  </label>
                </div>
                <button
                  disabled={busy}
                  onClick={() => void adjust()}
                  className="rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-black text-white disabled:opacity-60"
                >
                  تنفيذ التعديل
                </button>
              </div>

              <div className="mt-4 border-t pt-4">
                <div className="mb-2 text-sm font-black">حركات المحفظة</div>
                <div className="grid max-h-96 gap-1 overflow-auto">
                  {(transactions ?? []).map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-bold">
                          {walletTxLabel(tx.type, true)}
                          {tx.code ? (
                            <span dir="ltr" className="text-slate-500">
                              {" "}
                              ({tx.code})
                            </span>
                          ) : null}
                        </span>
                        <span className="block truncate text-xs text-slate-500">
                          {new Date(tx.created_at).toLocaleString("ar-EG")}
                          {tx.reason ? ` · ${tx.reason}` : ""}
                        </span>
                      </span>
                      <span className="shrink-0 text-left">
                        <span
                          dir="ltr"
                          className={`block font-black ${
                            Number(tx.amount_egp) >= 0
                              ? "text-emerald-600"
                              : "text-red-600"
                          }`}
                        >
                          {Number(tx.amount_egp) >= 0 ? "+" : "−"}
                          {fmt(Math.abs(Number(tx.amount_egp) || 0))} ج.م
                        </span>
                        <span className="block text-xs text-slate-500">
                          الرصيد بعدها {fmt(Number(tx.balance_after) || 0)} ج.م
                        </span>
                      </span>
                    </div>
                  ))}
                  {transactions === null ? (
                    <p className="text-sm text-slate-500">الحركات بتتحمّل…</p>
                  ) : transactions.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      مفيش حركات في محفظة العميل ده لسه.
                    </p>
                  ) : null}
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm leading-relaxed text-slate-500">
              اختار عميل من القائمة عشان تشوف رصيده وحركات محفظته وتعدّل
              الرصيد يدويًا.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
