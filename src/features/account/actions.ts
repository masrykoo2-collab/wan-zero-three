"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient, getVerifiedClaims } from "@/lib/supabase/server";

/**
 * Account mutations through the customer's own session + RLS
 * ("Customers manage own addresses": customer_id = auth.uid()).
 * No DATABASE_URL dependency. Client-sent ids are never trusted for
 * ownership — RLS scopes every row to the signed-in customer.
 */

function revalidateAccount() {
  // Layout scope covers /account and its sub-pages (orders,
  // favorites, wallet, settings) in both locales.
  revalidatePath("/account", "layout");
  revalidatePath("/en/account", "layout");
}

async function customerClient() {
  const claims = await getVerifiedClaims();
  if (!claims || typeof claims.sub !== "string") return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  return { supabase, customerId: claims.sub };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  revalidateAccount();
}

export async function createAddressAction(formData: FormData): Promise<void> {
  const ctx = await customerClient();
  if (!ctx) return;
  const text = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" && value.trim() ? value.trim() : null;
  };
  const fullName = text("fullName");
  const phone = text("phone");
  if (!fullName || !phone) return;
  const isDefault = formData.get("isDefault") === "on";
  if (isDefault) {
    await ctx.supabase
      .from("customer_addresses")
      .update({ is_default: false })
      .eq("customer_id", ctx.customerId);
  }
  await ctx.supabase.from("customer_addresses").insert({
    customer_id: ctx.customerId,
    label: text("label"),
    full_name: fullName,
    phone,
    city: text("city"),
    address_line1: text("addressLine1"),
    landmark: text("landmark"),
    is_default: isDefault,
  });
  revalidateAccount();
}

export async function deleteAddressAction(addressId: string): Promise<void> {
  const ctx = await customerClient();
  if (!ctx) return;
  await ctx.supabase
    .from("customer_addresses")
    .delete()
    .eq("id", addressId)
    .eq("customer_id", ctx.customerId);
  revalidateAccount();
}

export async function setDefaultAddressAction(
  addressId: string,
): Promise<void> {
  const ctx = await customerClient();
  if (!ctx) return;
  await ctx.supabase
    .from("customer_addresses")
    .update({ is_default: false })
    .eq("customer_id", ctx.customerId);
  await ctx.supabase
    .from("customer_addresses")
    .update({ is_default: true })
    .eq("id", addressId)
    .eq("customer_id", ctx.customerId);
  revalidateAccount();
}
