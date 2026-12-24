import type { Metadata } from "next";
import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { AccountClient } from "@/features/account/account-client";
import type {
  AccountAddressView,
  AccountOrderView,
  AccountUserView,
} from "@/features/account/types";
import { IS_SUPABASE_CONFIGURED } from "@/lib/supabase/env";
import {
  createSupabaseServerClient,
  getVerifiedClaims,
} from "@/lib/supabase/server";

// Session-dependent content lives in AccountContent inside Suspense:
// it reads cookies, so with Cache Components it renders per request
// (a static shell hid the Google sign-in button before).

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";

  return {
    title: isAr ? "حسابي — One Zero Three" : "My Account — One Zero Three",
    robots: { index: false, follow: false },
  };
}

export default async function AccountPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="min-h-[50vh]" />}>
      <AccountContent locale={locale} />
    </Suspense>
  );
}

async function AccountContent({ locale }: { locale: string }) {
  let user: AccountUserView | null = null;
  let addresses: AccountAddressView[] = [];
  let orders: AccountOrderView[] = [];

  const claims = IS_SUPABASE_CONFIGURED ? await getVerifiedClaims() : null;
  if (claims) {
    const metadata = (claims.user_metadata ?? {}) as Record<string, unknown>;
    user = {
      email: typeof claims.email === "string" ? claims.email : null,
      fullName:
        typeof metadata.full_name === "string"
          ? metadata.full_name
          : typeof metadata.name === "string"
            ? metadata.name
            : null,
      phone:
        typeof metadata.phone === "string" ? metadata.phone : null,
      governorate:
        typeof metadata.governorate === "string"
          ? metadata.governorate
          : null,
      area: typeof metadata.area === "string" ? metadata.area : null,
      avatarUrl:
        typeof metadata.avatar_url === "string" ? metadata.avatar_url : null,
    };
    // Read through the customer's own session + RLS (own profile,
    // addresses and orders only). No DATABASE_URL dependency: a wrong
    // direct-connection string must not empty the account page.
    const supabase = await createSupabaseServerClient();
    if (supabase && typeof claims.sub === "string") {
      try {
        const [profile, avatar, addressRows, orderRows] = await Promise.all([
          supabase
            .from("profiles")
            .select("full_name,phone,governorate,area")
            .eq("id", claims.sub)
            .maybeSingle(),
          // Separate query: avatar_url arrives with migration 0012, so
          // before it is applied this errors alone and the rest of the
          // profile still loads (metadata avatar_url is the fallback).
          supabase
            .from("profiles")
            .select("avatar_url")
            .eq("id", claims.sub)
            .maybeSingle(),
          supabase
            .from("customer_addresses")
            .select("id,label,full_name,phone,city,address_line1,is_default")
            .eq("customer_id", claims.sub)
            .order("is_default", { ascending: false })
            .order("created_at", { ascending: false }),
          supabase
            .from("orders")
            .select("id,reference_id,status,total_egp,created_at")
            .eq("customer_id", claims.sub)
            .order("created_at", { ascending: false })
            .limit(50),
        ]);
        if (profile.data) {
          user = {
            ...user,
            fullName: profile.data.full_name ?? user.fullName,
            phone: profile.data.phone ?? user.phone,
            governorate: profile.data.governorate ?? user.governorate,
            area: profile.data.area ?? user.area,
          };
        }
        if (avatar.data?.avatar_url) {
          user = { ...user, avatarUrl: avatar.data.avatar_url };
        }
        addresses = (addressRows.data ?? []).map((a) => ({
          id: a.id,
          label: a.label,
          fullName: a.full_name,
          phone: a.phone,
          city: a.city,
          addressLine1: a.address_line1,
          isDefault: a.is_default,
        }));
        orders = (orderRows.data ?? []).map((o) => ({
          id: o.id,
          referenceId: o.reference_id,
          status: o.status,
          totalEgp: String(o.total_egp),
          createdAt: o.created_at,
        }));
      } catch {
        // Data API unreachable: show the signed-in shell with empty
        // lists rather than an error page.
      }
    }
  }

  return (
    <AccountClient
      locale={locale}
      authConfigured={IS_SUPABASE_CONFIGURED}
      user={user}
      addresses={addresses}
      orders={orders}
    />
  );
}
