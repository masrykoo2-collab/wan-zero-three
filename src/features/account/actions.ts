"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient, getVerifiedClaims } from "@/lib/supabase/server";
import { getDb, isDatabaseConfigured } from "@/lib/backend/db";
import {
  createAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/lib/backend/accounts";

/**
 * Account mutations. Every action re-verifies the session server-side;
 * owner scoping lives in backend/accounts.ts (client-sent ids are
 * never trusted for ownership).
 */

function revalidateAccount() {
  revalidatePath("/account");
  revalidatePath("/en/account");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  revalidateAccount();
}

export async function createAddressAction(formData: FormData): Promise<void> {
  const claims = await getVerifiedClaims();
  if (!claims || !isDatabaseConfigured()) return;
  const text = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" && value.trim() ? value.trim() : null;
  };
  await createAddress(getDb(), claims, {
    label: text("label"),
    fullName: text("fullName") ?? "",
    phone: text("phone") ?? "",
    city: text("city"),
    addressLine1: text("addressLine1"),
    landmark: text("landmark"),
    isDefault: formData.get("isDefault") === "on",
  });
  revalidateAccount();
}

export async function deleteAddressAction(addressId: string): Promise<void> {
  const claims = await getVerifiedClaims();
  if (!claims || !isDatabaseConfigured()) return;
  await deleteAddress(getDb(), claims, addressId);
  revalidateAccount();
}

export async function setDefaultAddressAction(
  addressId: string,
): Promise<void> {
  const claims = await getVerifiedClaims();
  if (!claims || !isDatabaseConfigured()) return;
  await setDefaultAddress(getDb(), claims, addressId);
  revalidateAccount();
}
