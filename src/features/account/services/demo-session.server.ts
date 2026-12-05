import "server-only";

import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

const COOKIE_NAME = "ozt_demo_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;
const DEMO_USER_ID = "demo-account-103";
const SCRYPT_MAX_MEMORY = 128 * 1024 * 1024;

export interface DemoSession {
  userId: string;
  isDemo: true;
  expiresAt: number;
}

function isDemoEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.DEMO_ACCOUNT_ENABLED === "true"
  );
}

function normalizePhone(value: string): string {
  return value.replace(/[\s()-]/g, "");
}

function readScryptConfig(): { salt: Buffer; digest: Buffer; cost: number } | null {
  const value = process.env.DEMO_ACCOUNT_PASSWORD_HASH;
  if (!value) return null;
  const parts = value.split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") return null;
  const cost = Number(parts[1]);
  const blockSize = Number(parts[2]);
  const parallelization = Number(parts[3]);
  if (cost !== 32768 || blockSize !== 8 || parallelization !== 1) return null;

  const salt = Buffer.from(parts[4], "base64");
  const digest = Buffer.from(parts[5], "base64");
  if (salt.length !== 16 || digest.length !== 64) return null;
  return { salt, digest, cost };
}

function derivePassword(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      64,
      { N: 32768, r: 8, p: 1, maxmem: SCRYPT_MAX_MEMORY },
      (error, key) => {
        if (error) reject(error);
        else resolve(key as Buffer);
      }
    );
  });
}

export async function verifyDemoCredentials(
  phone: string,
  password: string
): Promise<boolean> {
  if (!isDemoEnabled() || password.length > 128 || phone.length > 32) return false;
  const configuredPhone = process.env.DEMO_ACCOUNT_PHONE;
  const passwordConfig = readScryptConfig();
  if (!configuredPhone || !passwordConfig) return false;
  if (normalizePhone(phone) !== normalizePhone(configuredPhone)) return false;

  try {
    const candidate = await derivePassword(password, passwordConfig.salt);
    return timingSafeEqual(candidate, passwordConfig.digest);
  } catch {
    return false;
  }
}

function getSessionKey(): Buffer | null {
  const secret = process.env.DEMO_SESSION_SECRET;
  if (!secret) return null;
  const key = Buffer.from(secret, "base64");
  return key.length >= 32 ? key : null;
}

function signSession(payload: string, key: Buffer): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export async function createDemoSession(): Promise<boolean> {
  if (!isDemoEnabled()) return false;
  const key = getSessionKey();
  if (!key) return false;

  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = DEMO_USER_ID + "." + String(expiresAt);
  const value = payload + "." + signSession(payload, key);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, value, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return true;
}

export async function clearDemoSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getDemoSession(): Promise<DemoSession | null> {
  if (!isDemoEnabled()) return null;
  await connection();
  const key = getSessionKey();
  if (!key) return null;

  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return null;
  const [userId, expiryText, signature, ...extra] = value.split(".");
  if (extra.length > 0 || userId !== DEMO_USER_ID || !expiryText || !signature) {
    return null;
  }
  const expiresAt = Number(expiryText);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) {
    return null;
  }

  const payload = userId + "." + expiryText;
  const expected = Buffer.from(signSession(payload, key));
  const provided = Buffer.from(signature);
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
    return null;
  }

  return { userId, isDemo: true, expiresAt };
}
