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
import { getVerifiedClaims } from "@/lib/supabase/server";
import { getDb, isDatabaseConfigured } from "@/lib/backend/db";
import {
  ensureProfile,
  listAddresses,
  listMyOrders,
} from "@/lib/backend/accounts";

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
      phone: null,
    };
    if (isDatabaseConfigured()) {
      try {
        const db = getDb();
        const profile = await ensureProfile(db, claims, {
          fullName: user.fullName,
        });
        user = {
          email: user.email,
          fullName: profile.fullName ?? user.fullName,
          phone: profile.phone,
        };
        addresses = (await listAddresses(db, claims)).map((a) => ({
          id: a.id,
          label: a.label,
          fullName: a.fullName,
          phone: a.phone,
          city: a.city,
          addressLine1: a.addressLine1,
          isDefault: a.isDefault,
        }));
        orders = (await listMyOrders(db, claims)).map((o) => ({
          id: o.id,
          referenceId: o.referenceId,
          status: o.status,
          totalEgp: o.totalEgp,
          createdAt: o.createdAt.toISOString(),
        }));
      } catch {
        // DB unreachable/misconfigured: show the signed-in shell with
        // empty lists rather than an error page.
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
