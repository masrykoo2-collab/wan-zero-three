import { createHash, randomBytes, randomInt, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
function scrypt(password: string, salt: Buffer, keyLength: number, options: { N: number; r: number; p: number }): Promise<Buffer> {
  return new Promise((resolve, reject) => scryptCallback(password, salt, keyLength, { ...options, maxmem: 128 * 1024 * 1024 }, (error, derived) => error ? reject(error) : resolve(derived as Buffer)));
}
type Role = "customer" | "admin";
type User = { id: string; phoneE164: string; role: Role; passwordHash: string };
type Session = { tokenHash: string; userId: string; expiresAt: number; revoked: boolean };
type Otp = { digest: string; expiresAt: number; used: boolean; attempts: number };

export function normalizeE164(value: string): string {
  const normalized = value.replace(/[\s()-]/g, "");
  if (!/^\+[1-9]\d{7,14}$/.test(normalized)) throw new Error("INVALID_E164");
  return normalized;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = (await scrypt(password, salt, 64, { N: 32768, r: 8, p: 1 })) as Buffer;
  return `scrypt:32768:8:1:${salt.toString("base64url")}:${derived.toString("base64url")}`;
}

export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  const [, n, r, p, saltText, hashText] = encoded.split(":");
  const expected = Buffer.from(hashText, "base64url");
  const actual = (await scrypt(password, Buffer.from(saltText, "base64url"), expected.length, { N: Number(n), r: Number(r), p: Number(p) })) as Buffer;
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export class AuthCore {
  readonly users = new Map<string, User>();
  readonly sessions = new Map<string, Session>();
  readonly otps = new Map<string, Otp>();

  async register(phone: string, password: string, role: Role = "customer"): Promise<User> {
    const phoneE164 = normalizeE164(phone);
    if ([...this.users.values()].some((user) => user.phoneE164 === phoneE164)) throw new Error("PHONE_EXISTS");
    const user = { id: randomBytes(12).toString("hex"), phoneE164, role, passwordHash: await hashPassword(password) };
    this.users.set(user.id, user);
    return user;
  }

  async login(phone: string, password: string, now = Date.now()): Promise<string> {
    const phoneE164 = normalizeE164(phone);
    const user = [...this.users.values()].find((candidate) => candidate.phoneE164 === phoneE164);
    if (!user || !(await verifyPassword(password, user.passwordHash))) throw new Error("INVALID_CREDENTIALS");
    const raw = randomBytes(32).toString("base64url");
    this.sessions.set(createHash("sha256").update(raw).digest("hex"), { tokenHash: createHash("sha256").update(raw).digest("hex"), userId: user.id, expiresAt: now + 60_000, revoked: false });
    return raw;
  }

  session(token: string, now = Date.now()): User {
    const hash = createHash("sha256").update(token).digest("hex");
    const session = this.sessions.get(hash);
    if (!session || session.revoked || session.expiresAt <= now) throw new Error("SESSION_INVALID");
    return this.users.get(session.userId)!;
  }

  revoke(token: string): void {
    const hash = createHash("sha256").update(token).digest("hex");
    const session = this.sessions.get(hash);
    if (session) session.revoked = true;
  }

  issueOtp(phone: string, now = Date.now()): string {
    const phoneE164 = normalizeE164(phone);
    const code = String(randomInt(100000, 1000000));
    this.otps.set(phoneE164, { digest: createHash("sha256").update(code).digest("hex"), expiresAt: now + 60_000, used: false, attempts: 0 });
    return code;
  }

  verifyOtp(phone: string, code: string, now = Date.now()): boolean {
    const record = this.otps.get(normalizeE164(phone));
    if (!record || record.used || record.expiresAt <= now || record.attempts >= 3) return false;
    record.attempts += 1;
    const actual = createHash("sha256").update(code).digest("hex");
    if (actual !== record.digest) return false;
    record.used = true;
    return true;
  }

  authorize(token: string, role: Role, now = Date.now()): User {
    const user = this.session(token, now);
    if (user.role !== role) throw new Error("FORBIDDEN");
    return user;
  }
}
