"use server";

import { z } from "zod";
import {
  clearDemoSession,
  createDemoSession,
  verifyDemoCredentials,
} from "./demo-session.server";

export type DemoLoginState =
  | { status: "idle" }
  | { status: "error"; code: "invalid_credentials" | "demo_unavailable" }
  | { status: "success" };

const loginSchema = z.object({
  phone: z.string().trim().min(1).max(32),
  password: z.string().min(1).max(128),
});

export async function signInDemoAction(
  _previous: DemoLoginState,
  formData: FormData
): Promise<DemoLoginState> {
  if (process.env.NODE_ENV !== "development" || process.env.DEMO_ACCOUNT_ENABLED !== "true") {
    return { status: "error", code: "demo_unavailable" };
  }

  const parsed = loginSchema.safeParse({
    phone: formData.get("phone"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { status: "error", code: "invalid_credentials" };

  const valid = await verifyDemoCredentials(parsed.data.phone, parsed.data.password);
  if (!valid) return { status: "error", code: "invalid_credentials" };

  const sessionCreated = await createDemoSession();
  if (!sessionCreated) return { status: "error", code: "demo_unavailable" };
  return { status: "success" };
}

export async function signOutDemoAction(): Promise<void> {
  if (process.env.NODE_ENV !== "development") return;
  await clearDemoSession();
}
