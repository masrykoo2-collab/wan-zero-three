"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Camera,
  CaretDown,
  CaretLeft,
  Gear,
  Heart,
  MapPin,
  Package,
  PencilSimple,
  Trash,
  User,
  Wallet,
} from "@phosphor-icons/react";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { OrderTracking } from "@/shared/ui/order-tracking";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { IS_ORDER_TRACKING_0014_ENABLED } from "@/lib/supabase/env";
import { AuthForms } from "./auth-forms";
import {
  createAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
  signOutAction,
} from "./actions";
import { EGYPT_GOVERNORATES, areasForGovernorate } from "./egypt-locations";
import { buildWhatsAppUrl } from "@/lib/commerce/orders";
import { WalletSection } from "./wallet-section";
import { FavoritesSection } from "./favorites-section";
import type {
  AccountAddressView,
  AccountOrderView,
  AccountUserView,
} from "./types";

/** Which account page is showing; each area is its own page. */
export type AccountSection =
  | "home"
  | "orders"
  | "favorites"
  | "wallet"
  | "settings";

interface AccountClientProps {
  locale: string;
  section?: AccountSection;
  authConfigured?: boolean;
  user?: AccountUserView | null;
  addresses?: AccountAddressView[];
  orders?: AccountOrderView[];
}

const inputCls =
  "w-full rounded-xl border border-[var(--border-interactive)] bg-canvas px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent";
const cardCls =
  "flex flex-col gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card p-5";

/** Canonical Egyptian mobile 01[0125]xxxxxxxx, or null. */
function canonicalPhone(value: string): string | null {
  let digits = value.replace(/[^0-9+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("0020")) digits = `0${digits.slice(4)}`;
  else if (digits.startsWith("20") && digits.length === 12)
    digits = `0${digits.slice(2)}`;
  return /^01[0125]\d{8}$/.test(digits) ? digits : null;
}

const ORDER_STEPS = [
  ["pending", "جديد", "New"],
  ["confirmed", "تم التأكيد", "Confirmed"],
  ["preparing", "التحضير", "Preparing"],
  ["shipped", "في شركة الشحن", "With the shipping company"],
  ["out_for_delivery", "في الطريق إليك", "Out for delivery"],
  ["delivered", "تم التوصيل ليك", "Delivered to you"],
] as const;

function statusLabel(status: string, isAr: boolean): string {
  if (status === "cancelled") return isAr ? "ملغي" : "Cancelled";
  if (status === "returned" || status === "return_requested")
    return isAr ? "مرتجع" : "Returned";
  const step = ORDER_STEPS.find(([key]) => key === status);
  return step ? step[isAr ? 1 : 2] : status;
}

interface TrackItem {
  name: string;
  quantity: number;
  lineTotalEgp: string;
}

/** One order row; tapping it opens its live tracking inline. */
function OrderRow({
  order,
  isAr,
}: {
  order: AccountOrderView;
  isAr: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [live, setLive] = useState(order);
  const [items, setItems] = useState<TrackItem[]>([]);
  const [courier, setCourier] = useState<{
    name: string | null;
    phone: string | null;
  } | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [confirmReturn, setConfirmReturn] = useState(false);
  const [returnBusy, setReturnBusy] = useState(false);
  const [returnNotice, setReturnNotice] = useState<string | null>(null);

  async function requestReturn() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setReturnBusy(true);
    setReturnNotice(null);
    // Real status change (delivered -> returned) in the
    // request_order_return RPC (migration 0013), own orders only,
    // 14-day window. Until 0013 is applied the RPC does not exist
    // and we say so instead of claiming the return went through.
    const { error } = await supabase.rpc("request_order_return", {
      p_order_id: order.id,
    });
    setReturnBusy(false);
    setConfirmReturn(false);
    if (error) {
      setReturnNotice(
        error.message.includes("return window")
          ? isAr
            ? "انتهت مدة المرتجع (14 يوم من الاستلام)."
            : "The 14-day return window has ended."
          : isAr
            ? "المرتجع غير متاح حاليًا، حاول مرة أخرى لاحقًا."
            : "Returns are not available yet, please try again later.",
      );
      return;
    }
    setLive((value) => ({ ...value, status: "returned" }));
    setReturnNotice(
      isAr ? "تم تسجيل المرتجع." : "Your return was recorded.",
    );
  }

  useEffect(() => {
    if (!open) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    let cancelled = false;

    async function refresh() {
      const [orderRes, itemsRes] = await Promise.all([
        supabase!
          .from("orders")
          .select("id,reference_id,status,total_egp,created_at")
          .eq("id", order.id)
          .maybeSingle(),
        supabase!
          .from("order_items")
          .select("product_name_ar,product_name_en,quantity,line_total_egp")
          .eq("order_id", order.id),
      ]);
      if (cancelled) return;
      // Courier contact via RPC only: the database returns it solely
      // while the order is out_for_delivery (migration 0014), so the
      // number never reaches the client before that status. Until
      // 0014 is applied/enabled the RPC is never called and the
      // tracking card keeps its disabled «هيظهر لما الطلب يبقى في
      // الطريق إليك» courier row.
      if (
        IS_ORDER_TRACKING_0014_ENABLED &&
        orderRes.data?.status === "out_for_delivery"
      ) {
        const { data: contact } = await supabase!.rpc(
          "get_order_courier_contact",
          { p_order_id: order.id },
        );
        if (!cancelled) {
          const row = Array.isArray(contact) ? contact[0] : null;
          setCourier(
            row
              ? { name: row.courier_name ?? null, phone: row.courier_phone ?? null }
              : null,
          );
        }
      } else if (!cancelled) {
        setCourier(null);
      }
      if (orderRes.data) {
        setLive({
          id: orderRes.data.id,
          referenceId: orderRes.data.reference_id,
          status: orderRes.data.status,
          totalEgp: String(orderRes.data.total_egp),
          createdAt: orderRes.data.created_at,
        });
        setUpdatedAt(new Date());
      }
      if (itemsRes.data) {
        setItems(
          itemsRes.data.map((item) => ({
            name: isAr ? item.product_name_ar : item.product_name_en,
            quantity: item.quantity,
            lineTotalEgp: String(item.line_total_egp),
          })),
        );
      }
    }

    void refresh();
    // Live status pushes when Realtime is enabled for orders; the
    // fetch above already gives the current status either way.
    const channel = supabase
      .channel(`order-tracking-${order.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${order.id}`,
        },
        () => void refresh(),
      )
      .subscribe();
    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [open, order.id, isAr]);

  return (
    <div className="rounded-xl bg-canvas">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-[56px] w-full items-center justify-between gap-3 p-3 text-start"
      >
        <span>
          <span className="block text-sm font-medium text-ink-primary" dir="ltr">
            {live.referenceId}
          </span>
          <span className="block text-xs text-ink-secondary">
            {new Date(live.createdAt).toLocaleDateString(
              isAr ? "ar-EG-u-nu-latn" : "en-GB",
            )}{" "}
            · {statusLabel(live.status, isAr)}
          </span>
        </span>
        <span className="flex items-center gap-2">
          <span
            className="text-sm font-semibold tabular-nums text-ink-primary"
            dir="ltr"
          >
            {live.totalEgp} {isAr ? "جنيه" : "EGP"}
          </span>
          <CaretDown
            size={16}
            aria-hidden
            className={`text-ink-muted transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {open ? (
        <div className="border-t border-[var(--surface-card-border)] p-3">
          <OrderTracking
            orderNumber={live.referenceId}
            placedOn={`${isAr ? "اتطلب" : "Placed"} ${new Date(live.createdAt).toLocaleDateString(isAr ? "ar-EG-u-nu-latn" : "en-GB")}`}
            total={`${live.totalEgp} ${isAr ? "جنيه" : "EGP"}`}
            items={items}
            status={live.status}
            courierPhone={
              IS_ORDER_TRACKING_0014_ENABLED &&
              live.status === "out_for_delivery"
                ? courier?.phone
                : null
            }
            courierName={
              IS_ORDER_TRACKING_0014_ENABLED &&
              live.status === "out_for_delivery"
                ? courier?.name
                : null
            }
            isAr={isAr}
          />
          {updatedAt ? (
            <p className="mt-2 text-[11px] text-ink-muted">
              {isAr ? "آخر تحديث" : "Last updated"}:{" "}
              {updatedAt.toLocaleTimeString(isAr ? "ar-EG-u-nu-latn" : "en-GB")}
            </p>
          ) : null}
          {returnNotice ? (
            <p role="status" className="mt-2 text-xs text-ink-primary">
              {returnNotice}
            </p>
          ) : null}
          {live.status === "delivered" && !confirmReturn ? (
            <button
              type="button"
              onClick={() => setConfirmReturn(true)}
              className="mt-3 min-h-[44px] w-full rounded-xl border border-[var(--border-interactive)] px-4 text-sm font-semibold text-ink-primary"
            >
              {isAr ? "طلب مرتجع" : "Request a return"}
            </button>
          ) : null}
          {live.status === "delivered" && confirmReturn ? (
            <div className="mt-3">
              <p className="text-sm font-semibold text-ink-primary">
                {isAr
                  ? "متأكد إنك عايز تعمل مرتجع للطلب ده؟"
                  : "Are you sure you want to return this order?"}
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  disabled={returnBusy}
                  onClick={() => void requestReturn()}
                  className="min-h-[44px] flex-1 rounded-xl bg-error px-4 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {isAr ? "أيوه، اعمل مرتجع" : "Yes, return it"}
                </button>
                <button
                  type="button"
                  disabled={returnBusy}
                  onClick={() => setConfirmReturn(false)}
                  className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-interactive)] px-4 text-sm font-medium text-ink-primary disabled:opacity-60"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function AccountClient({
  locale,
  section = "home",
  authConfigured = false,
  user = null,
  addresses = [],
  orders = [],
}: AccountClientProps) {
  const isAr = locale === "ar";
  const router = useRouter();
  // With a saved (default) address the add form stays closed until
  // «إضافة عنوان تاني» is tapped; first address shows the form directly.
  const [showAddressForm, setShowAddressForm] = useState(
    addresses.length === 0,
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteNeedsSupport, setDeleteNeedsSupport] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [editName, setEditName] = useState(user?.fullName ?? "");
  const [editPhone, setEditPhone] = useState(user?.phone ?? "");
  const [editGovernorate, setEditGovernorate] = useState(
    user?.governorate ?? "",
  );
  const [editArea, setEditArea] = useState(user?.area ?? "");
  const [editEmail, setEditEmail] = useState(user?.email ?? "");

  async function uploadAvatar(file: File) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) {
      setNotice(
        isAr
          ? "اختار صورة أصغر من 2 ميجا."
          : "Choose an image smaller than 2 MB.",
      );
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) throw new Error("no session");
      const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase();
      const path = `${authUser.id}/avatar.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (uploadError) throw uploadError;
      const { data: publicUrl } = supabase.storage
        .from("avatars")
        .getPublicUrl(path);
      const url = `${publicUrl.publicUrl}?v=${Date.now()}`;
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ avatar_url: url })
        .eq("id", authUser.id);
      if (profileError) throw profileError;
      await supabase.auth.updateUser({ data: { avatar_url: url } });
      setAvatarUrl(url);
      setNotice(isAr ? "تم تحديث الصورة." : "Photo updated.");
      router.refresh();
    } catch {
      // Bucket/column arrive with migration 0012; until it is applied
      // say so plainly instead of pretending the photo was saved.
      setNotice(
        isAr
          ? "رفع الصورة غير متاح حاليًا، حاول مرة أخرى لاحقًا."
          : "Photo upload is not available yet, please try again later.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const phone = canonicalPhone(editPhone);
    if (editName.trim().length < 2 || !phone) {
      setNotice(
        isAr
          ? "اكتب الاسم ورقم موبايل صحيح (01xxxxxxxxx)."
          : "Enter your name and a valid mobile number (01xxxxxxxxx).",
      );
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) throw new Error("no session");
      const fields = {
        full_name: editName.trim(),
        phone,
        governorate: editGovernorate || null,
        area: editArea || null,
      };
      const { error } = await supabase
        .from("profiles")
        .update(fields)
        .eq("id", authUser.id);
      if (error) throw error;
      await supabase.auth.updateUser({ data: fields });
      setNotice(isAr ? "تم حفظ بياناتك." : "Your details were saved.");
      router.refresh();
    } catch {
      setNotice(
        isAr
          ? "ما قدرناش نحفظ البيانات. ممكن رقم الموبايل مستخدم في حساب تاني."
          : "Could not save. The mobile number may belong to another account.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function changeEmail(event: React.FormEvent) {
    event.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const email = editEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNotice(
        isAr ? "اكتب بريد إلكتروني صحيح." : "Enter a valid email address.",
      );
      return;
    }
    if (email === (user?.email ?? "").toLowerCase()) {
      setNotice(
        isAr ? "ده نفس البريد الحالي." : "That is already your email.",
      );
      return;
    }
    setBusy(true);
    setNotice(null);
    // Supabase Auth confirms the new address by email before it
    // becomes the sign-in email; profiles.email heals on next load
    // (see load-account.ts), so phone sign-in keeps working.
    const { error } = await supabase.auth.updateUser({ email });
    setBusy(false);
    setNotice(
      error
        ? isAr
          ? "ما قدرناش نغيّر البريد. ممكن يكون مستخدم في حساب تاني."
          : "Could not change the email. It may belong to another account."
        : isAr
          ? "هيوصلك بريد تأكيد على البريد الجديد، اضغط الرابط اللي فيه عشان التغيير يتم."
          : "A confirmation email was sent to the new address — tap its link to finish the change.",
    );
  }

  async function deleteAccount() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setBusy(true);
    setNotice(null);
    // Real deletion happens in the delete_my_account RPC (migration
    // 0012): it removes the auth user, cascading profile + addresses
    // and detaching past orders. Until that migration is applied the
    // RPC does not exist and we must not claim success.
    const { error } = await supabase.rpc("delete_my_account");
    if (error) {
      setBusy(false);
      setConfirmDelete(false);
      // Ahmed's decision: wallet users delete through support (0016).
      const walletSupport = error.message.includes(
        "wallet_account_deletion_requires_support",
      );
      setDeleteNeedsSupport(walletSupport);
      setNotice(
        walletSupport
          ? isAr
            ? "حسابك استخدم المحفظة، تواصل مع الدعم الفني لحذف الحساب"
            : "Your account used the wallet, contact support to delete it"
          : isAr
            ? "حذف الحساب غير متاح حاليًا، حاول مرة أخرى لاحقًا."
            : "Account deletion is not available yet, please try again later.",
      );
      return;
    }
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const supportWhatsAppUrl = deleteNeedsSupport
    ? buildWhatsAppUrl(
        isAr
          ? "عايز أحذف حسابي، وحسابي استخدم المحفظة"
          : "I want to delete my account, and it used the wallet",
      )
    : null;

  const navItems = [
    {
      href: "/account/orders",
      icon: Package,
      label: isAr ? "طلباتي" : "My Orders",
    },
    {
      href: "/account/favorites",
      icon: Heart,
      label: isAr ? "المفضلة" : "Favorites",
    },
    {
      href: "/account/wallet",
      icon: Wallet,
      label: isAr ? "المحفظة" : "My Wallet",
    },
    {
      href: "/account/settings",
      icon: Gear,
      label: isAr ? "إعدادات الحساب" : "Account Settings",
    },
  ] as const;

  const sectionTitle =
    section === "orders"
      ? isAr
        ? "طلباتي"
        : "My Orders"
      : section === "favorites"
        ? isAr
          ? "المفضلة"
          : "Favorites"
        : section === "wallet"
          ? isAr
            ? "المحفظة"
            : "My Wallet"
          : isAr
            ? "إعدادات الحساب"
            : "Account Settings";

  return (
    <div className="min-h-screen bg-canvas pb-40 md:pb-16">
      <div className="mx-auto flex max-w-lg flex-col gap-5 px-4 py-8">
        {notice ? (
          <div
            role="status"
            className="rounded-xl border border-[var(--surface-card-border)] bg-card p-3 text-center text-sm text-ink-primary"
          >
            <p>{notice}</p>
            {supportWhatsAppUrl ? (
              <a
                href={supportWhatsAppUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block font-semibold text-accent underline"
              >
                {isAr ? "تواصل واتساب مع الدعم الفني" : "WhatsApp support"}
              </a>
            ) : null}
          </div>
        ) : null}

        {/* Guests: sign-in / create-account only — nothing below it,
            no orders, features or extra sections. */}
        {!user ? (
          authConfigured ? (
            <AuthForms locale={locale} />
          ) : (
            <p className="text-center text-sm text-ink-secondary">
              {isAr
                ? "مرحباً بك في One Zero Three"
                : "Welcome to One Zero Three"}
            </p>
          )
        ) : section === "home" ? (
          <>
            {/* Photo, then name + mobile under it. Nothing else here:
                addresses live in إعدادات الحساب only. */}
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-ink-disabled/10">
                {avatarUrl ? (
                  // Customer-uploaded avatar from Supabase Storage.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User size={40} className="text-ink-muted" aria-hidden />
                )}
              </div>
              <h1 className="text-xl font-bold text-ink-primary">
                {user.fullName ?? user.email ?? (isAr ? "حسابي" : "My Account")}
              </h1>
              {user.phone ? (
                <p className="mt-1 text-sm text-ink-secondary" dir="ltr">
                  {user.phone}
                </p>
              ) : null}
            </div>

            <nav className="flex flex-col gap-2" aria-label={isAr ? "حسابي" : "My account"}>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-[var(--surface-card-border)] bg-card px-5 text-sm font-bold text-ink-primary"
                >
                  <item.icon size={20} aria-hidden className="text-accent" />
                  <span className="flex-1">{item.label}</span>
                  <CaretLeft
                    size={16}
                    aria-hidden
                    className="text-ink-muted ltr:rotate-180"
                  />
                </Link>
              ))}
            </nav>
          </>
        ) : (
          <>
            <div>
              <Link
                href="/account"
                className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-accent"
              >
                <ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />
                {isAr ? "رجوع لحسابي" : "Back to my account"}
              </Link>
              <h1 className="text-xl font-bold text-ink-primary">
                {sectionTitle}
              </h1>
            </div>

            {section === "orders" ? (
              /* طلباتي — ordered list; tap an order to open its
                 live tracking (new order-tracking design). */
              <div className={cardCls}>
                {orders.length === 0 ? (
                  <p className="text-sm text-ink-secondary">
                    {isAr ? "لا توجد طلبات بعد." : "No orders yet."}
                  </p>
                ) : (
                  orders.map((order) => (
                    <OrderRow key={order.id} order={order} isAr={isAr} />
                  ))
                )}
              </div>
            ) : null}

            {section === "favorites" ? (
              <FavoritesSection locale={locale} />
            ) : null}

            {section === "wallet" ? <WalletSection locale={locale} /> : null}

            {section === "settings" ? (
              <>
                {/* Photo — add / change */}
                <div className={`${cardCls} items-center text-center`}>
                  <div className="relative h-20 w-20">
                    <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-ink-disabled/10">
                      {avatarUrl ? (
                        // Customer-uploaded avatar from Supabase Storage.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatarUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User size={40} className="text-ink-muted" aria-hidden />
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => avatarInputRef.current?.click()}
                      aria-label={
                        isAr ? "إضافة صورة شخصية" : "Add a profile photo"
                      }
                      className="absolute -bottom-1 -end-1 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white disabled:opacity-60"
                    >
                      <Camera size={16} aria-hidden />
                    </button>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        if (file) void uploadAvatar(file);
                      }}
                    />
                  </div>
                  <p className="text-sm text-ink-secondary">
                    {isAr
                      ? "اضغط الكاميرا لإضافة صورة أو تغييرها"
                      : "Tap the camera to add or change your photo"}
                  </p>
                </div>

                {/* Name / mobile / governorate / area */}
                <div className={cardCls}>
                  <h2 className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                    <PencilSimple size={16} aria-hidden />
                    {isAr ? "تعديل بياناتي" : "Edit my details"}
                  </h2>
                  <form onSubmit={saveProfile} className="flex flex-col gap-2">
                    <label className="text-xs font-medium text-ink-secondary">
                      {isAr ? "الاسم" : "Name"}
                      <input
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        required
                        placeholder={isAr ? "الاسم بالكامل" : "Full name"}
                        className={`${inputCls} mt-1`}
                      />
                    </label>
                    <label className="text-xs font-medium text-ink-secondary">
                      {isAr ? "رقم الموبايل" : "Mobile number"}
                      <input
                        value={editPhone}
                        onChange={(event) => setEditPhone(event.target.value)}
                        required
                        inputMode="tel"
                        dir="ltr"
                        placeholder={
                          isAr
                            ? "رقم الهاتف (01xxxxxxxxx)"
                            : "Phone (01xxxxxxxxx)"
                        }
                        className={`${inputCls} mt-1`}
                      />
                    </label>
                    <select
                      value={editGovernorate}
                      onChange={(event) => {
                        setEditGovernorate(event.target.value);
                        setEditArea("");
                      }}
                      className={inputCls}
                      aria-label={isAr ? "المحافظة" : "Governorate"}
                    >
                      <option value="">
                        {isAr ? "المحافظة" : "Governorate"}
                      </option>
                      {EGYPT_GOVERNORATES.map((governorate) => (
                        <option key={governorate.name} value={governorate.name}>
                          {governorate.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={editArea}
                      onChange={(event) => setEditArea(event.target.value)}
                      disabled={!editGovernorate}
                      className={inputCls}
                      aria-label={isAr ? "المنطقة" : "Area"}
                    >
                      <option value="">{isAr ? "المنطقة" : "Area"}</option>
                      {areasForGovernorate(editGovernorate).map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={busy}
                      className="min-h-[44px] rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                    >
                      {isAr ? "حفظ البيانات" : "Save details"}
                    </button>
                  </form>
                </div>

                {/* Email — confirmed by a link to the new address */}
                <div className={cardCls}>
                  <h2 className="text-sm font-bold text-ink-primary">
                    {isAr ? "البريد الإلكتروني" : "Email"}
                  </h2>
                  <form onSubmit={changeEmail} className="flex flex-col gap-2">
                    <input
                      value={editEmail}
                      onChange={(event) => setEditEmail(event.target.value)}
                      required
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      aria-label={isAr ? "البريد الإلكتروني" : "Email"}
                      placeholder="name@example.com"
                      className={inputCls}
                    />
                    <p className="text-xs text-ink-secondary">
                      {isAr
                        ? "تغيير البريد محتاج تأكيد: هيوصلك رابط تأكيد على البريد الجديد."
                        : "Changing your email needs confirmation: a link will be sent to the new address."}
                    </p>
                    <button
                      type="submit"
                      disabled={busy}
                      className="min-h-[44px] rounded-xl border border-[var(--border-interactive)] px-4 text-sm font-semibold text-ink-primary disabled:opacity-60"
                    >
                      {isAr ? "تغيير البريد" : "Change email"}
                    </button>
                  </form>
                </div>

                {/* Default address — add / change (settings only) */}
                <div className={cardCls}>
                  <h2 className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                    <MapPin size={16} aria-hidden />
                    {isAr ? "العنوان الافتراضي" : "Default address"}
                  </h2>
                  {addresses.map((address) => (
                    <div key={address.id} className="rounded-xl bg-canvas p-3">
                      <p className="text-sm font-medium text-ink-primary">
                        {address.label ?? address.fullName}
                        {address.isDefault ? (
                          <span className="ms-2 text-xs text-accent">
                            {isAr ? "الافتراضي" : "Default"}
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-secondary">
                        {[address.city, address.addressLine1]
                          .filter(Boolean)
                          .join(" — ")}
                      </p>
                      <p className="text-xs text-ink-secondary" dir="ltr">
                        {address.phone}
                      </p>
                      <div className="mt-2 flex gap-2">
                        {!address.isDefault ? (
                          <form
                            action={setDefaultAddressAction.bind(
                              null,
                              address.id,
                            )}
                          >
                            <button
                              type="submit"
                              className="min-h-[36px] rounded-lg border border-[var(--border-interactive)] px-3 text-xs font-medium text-ink-primary"
                            >
                              {isAr ? "اجعله الافتراضي" : "Make default"}
                            </button>
                          </form>
                        ) : null}
                        <form
                          action={deleteAddressAction.bind(null, address.id)}
                        >
                          <button
                            type="submit"
                            className="min-h-[36px] rounded-lg border border-[var(--border-interactive)] px-3 text-xs font-medium text-error"
                          >
                            {isAr ? "حذف" : "Delete"}
                          </button>
                        </form>
                      </div>
                    </div>
                  ))}
                  {showAddressForm ? (
                    <form
                      action={createAddressAction}
                      onSubmit={() => setShowAddressForm(false)}
                      className="flex flex-col gap-2"
                    >
                      <input
                        name="fullName"
                        required
                        placeholder={isAr ? "الاسم بالكامل" : "Full name"}
                        className={inputCls}
                      />
                      <input
                        name="phone"
                        required
                        inputMode="tel"
                        placeholder={
                          isAr
                            ? "رقم الهاتف (01xxxxxxxxx)"
                            : "Phone (01xxxxxxxxx)"
                        }
                        className={inputCls}
                      />
                      <input
                        name="city"
                        placeholder={isAr ? "المدينة / المنطقة" : "City / area"}
                        className={inputCls}
                      />
                      <input
                        name="addressLine1"
                        placeholder={
                          isAr ? "العنوان بالتفصيل" : "Address details"
                        }
                        className={inputCls}
                      />
                      <label className="flex items-center gap-2 text-xs text-ink-secondary">
                        <input type="checkbox" name="isDefault" />
                        {isAr ? "العنوان الافتراضي" : "Default address"}
                      </label>
                      <button
                        type="submit"
                        className="min-h-[44px] rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                      >
                        {isAr ? "إضافة عنوان" : "Add address"}
                      </button>
                      {addresses.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setShowAddressForm(false)}
                          className="min-h-[44px] rounded-xl border border-[var(--border-interactive)] px-4 text-sm font-medium text-ink-primary"
                        >
                          {isAr ? "إلغاء" : "Cancel"}
                        </button>
                      ) : null}
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(true)}
                      className="min-h-[44px] rounded-xl border border-[var(--border-interactive)] px-4 text-sm font-semibold text-ink-primary"
                    >
                      {isAr ? "إضافة عنوان تاني" : "Add another address"}
                    </button>
                  )}
                </div>

                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="min-h-[48px] w-full rounded-2xl border border-[var(--border-interactive)] bg-card text-sm font-semibold text-ink-primary"
                  >
                    {isAr ? "تسجيل الخروج" : "Sign out"}
                  </button>
                </form>

                {/* Delete account (real deletion via RPC, migration
                    0012; wallet users go through support, 0016) */}
                <div className={cardCls}>
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="flex min-h-[44px] items-center gap-2 text-start text-sm font-semibold text-error"
                    >
                      <Trash size={16} aria-hidden />
                      {isAr ? "حذف حسابي" : "Delete my account"}
                    </button>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-ink-primary">
                        {isAr
                          ? "متأكد إنك عايز تحذف حسابك نهائيًا؟"
                          : "Are you sure you want to permanently delete your account?"}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {isAr
                          ? "هيتم حذف حسابك وعناوينك المحفوظة ومش هتقدر ترجعهم تاني."
                          : "Your account and saved addresses will be deleted and cannot be recovered."}
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void deleteAccount()}
                          className="min-h-[44px] flex-1 rounded-xl bg-error px-4 text-sm font-semibold text-white disabled:opacity-60"
                        >
                          {isAr ? "أيوه، احذف حسابي" : "Yes, delete my account"}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmDelete(false)}
                          className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-interactive)] px-4 text-sm font-medium text-ink-primary disabled:opacity-60"
                        >
                          {isAr ? "إلغاء" : "Cancel"}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
