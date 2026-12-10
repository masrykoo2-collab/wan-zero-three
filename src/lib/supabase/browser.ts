"use client";

import { createBrowserClient } from "@supabase/ssr";
import {
  IS_SUPABASE_CONFIGURED,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
} from "./env";

/**
 * Browser Supabase client (publishable key only).
 * Returns null when not configured so callers degrade to the legacy UI
 * instead of crashing.
 */
export function createSupabaseBrowserClient() {
  if (!IS_SUPABASE_CONFIGURED) return null;
  return createBrowserClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
}
