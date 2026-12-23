import { createHash, createHmac } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminGate } from "@/features/admin/guard";

/**
 * Dashboard image upload to Cloudflare R2 (original bytes, no
 * compression or re-encoding). Server-side only, admin aal2 only.
 *
 * Required server env (preview/production, never NEXT_PUBLIC_*):
 *   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
 *   R2_BUCKET (one-zero-three-media), R2_PUBLIC_BASE_URL
 * Without them this returns 501 with the exact missing names so the
 * owner can supply them through secure entry — never in chat.
 */

export const maxDuration = 60;

const REQUIRED = [
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET",
  "R2_PUBLIC_BASE_URL",
] as const;

function sha256(data: Buffer | string): string {
  return createHash("sha256").update(data).digest("hex");
}
function hmac(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data).digest();
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.nextUrl.host) {
    return NextResponse.json({ error: "bad origin" }, { status: 403 });
  }
  const gate = await getAdminGate();
  if (gate.state !== "ok") {
    return NextResponse.json(
      { error: gate.state },
      { status: gate.state === "signed-out" ? 401 : 403 },
    );
  }

  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    return NextResponse.json(
      { error: "r2-not-configured", missing },
      { status: 501 },
    );
  }

  // Accept JSON { dataUrl } (dashboard default: multipart uploads are
  // blocked in the owner's browser) and multipart file as fallback.
  let contentType = "";
  let bytes: Buffer;
  let ext = "jpg";
  if ((request.headers.get("content-type") ?? "").includes("application/json")) {
    const body = await request.json().catch(() => null) as { dataUrl?: string } | null;
    const match = /^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/i.exec(body?.dataUrl ?? "");
    if (!match) {
      return NextResponse.json({ error: "invalid image" }, { status: 400 });
    }
    contentType = match[1].toLowerCase();
    bytes = Buffer.from(match[2], "base64");
    ext = (contentType.split("/")[1] || "jpg").replace(/[^a-z0-9]/g, "");
  } else {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      return NextResponse.json({ error: "invalid image" }, { status: 400 });
    }
    contentType = file.type;
    bytes = Buffer.from(await file.arrayBuffer());
    ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  }
  if (bytes.length === 0 || bytes.length > 4_000_000) {
    return NextResponse.json({ error: "image size not allowed" }, { status: 413 });
  }
  console.log(`admin upload received: ${contentType} ${bytes.length} bytes`);
  const key = `dashboard/${Date.now()}-${sha256(bytes).slice(0, 12)}.${ext || "jpg"}`;

  const accountId = process.env.R2_ACCOUNT_ID!;
  const bucket = process.env.R2_BUCKET!;
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const path = `/${bucket}/${key}`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256(bytes);
  const canonicalHeaders =
    `content-type:${contentType}\nhost:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = [
    "PUT",
    path,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");
  const scope = `${dateStamp}/auto/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256(canonicalRequest),
  ].join("\n");
  const signingKey = hmac(
    hmac(
      hmac(hmac(`AWS4${process.env.R2_SECRET_ACCESS_KEY}`, dateStamp), "auto"),
      "s3",
    ),
    "aws4_request",
  );
  const signature = createHmac("sha256", signingKey)
    .update(stringToSign)
    .digest("hex");

  let res: Response;
  try {
    res = await fetch(`https://${host}${path}`, {
      method: "PUT",
      headers: {
        "Content-Type": contentType,
        "x-amz-content-sha256": payloadHash,
        "x-amz-date": amzDate,
        Authorization:
          `AWS4-HMAC-SHA256 Credential=${process.env.R2_ACCESS_KEY_ID}/${scope}, ` +
          `SignedHeaders=${signedHeaders}, Signature=${signature}`,
      },
      body: new Uint8Array(bytes),
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    // Never let a network failure crash the route into an HTML 500 the
    // dashboard can only report as "Failed to fetch".
    return NextResponse.json(
      { error: `r2 unreachable: ${error instanceof Error ? error.message : "network"}` },
      { status: 502 },
    );
  }
  if (!res.ok) {
    return NextResponse.json(
      { error: `r2 upload failed: ${res.status}` },
      { status: 502 },
    );
  }
  const base = process.env.R2_PUBLIC_BASE_URL!.replace(/\/$/, "");
  return NextResponse.json({
    ok: true,
    url: `${base}/${key}`,
    sizeBytes: bytes.length,
    sha256: payloadHash,
  });
}
