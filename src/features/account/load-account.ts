import { IS_SUPABASE_CONFIGURED } from "@/lib/supabase/env";
import {
  createSupabaseServerClient,
  getVerifiedClaims,
} from "@/lib/supabase/server";
import type {
  AccountAddressView,
  AccountOrderView,
  AccountUserView,
} from "./types";

export interface AccountPageData {
  authConfigured: boolean;
  user: AccountUserView | null;
  addresses: AccountAddressView[];
  orders: AccountOrderView[];
}

/**
 * Session-dependent account data for /account and its sub-pages
 * (orders / favorites / wallet / settings). Reads through the
 * customer's own session + RLS (own profile, addresses and orders
 * only). No DATABASE_URL dependency: a wrong direct-connection
 * string must not empty the account page.
 */
export async function loadAccountData(): Promise<AccountPageData> {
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
    const supabase = await createSupabaseServerClient();
    if (supabase && typeof claims.sub === "string") {
      try {
        const [profile, avatar, addressRows, orderRows] = await Promise.all([
          supabase
            .from("profiles")
            .select("full_name,phone,governorate,area,email")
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
          // Email change is confirmed in Supabase Auth first; the
          // profiles row (used by phone sign-in) only syncs on
          // insert, so heal it here once the new email is live.
          if (user.email && profile.data.email !== user.email) {
            await supabase
              .from("profiles")
              .update({ email: user.email })
              .eq("id", claims.sub);
          }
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

  return {
    authConfigured: IS_SUPABASE_CONFIGURED,
    user,
    addresses,
    orders,
  };
}
