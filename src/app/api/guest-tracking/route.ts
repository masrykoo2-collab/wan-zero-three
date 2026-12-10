import { NextResponse, type NextRequest } from "next/server";
import { getDb, isDatabaseConfigured } from "@/lib/backend/db";
import { trackGuestOrder } from "@/lib/backend/guest-tracking";

/**
 * Guest order tracking: exact reference + exact phone.
 * Every failure — wrong reference, wrong phone, malformed input,
 * locked reference, backend off — returns the identical generic
 * { found: false } so the endpoint is not an existence oracle.
 * Attempt limiting/lockout lives in the RPC (5 failures / 15 min).
 */
export async function POST(request: NextRequest) {
  let body: { reference?: unknown; phone?: unknown } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ found: false });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ found: false });
  }
  try {
    const result = await trackGuestOrder(getDb(), {
      reference: body.reference,
      phone: body.phone,
    });
    if (!result.found) return NextResponse.json({ found: false });
    return NextResponse.json({
      found: true,
      order: {
        referenceId: result.order.referenceId,
        status: result.order.status,
        totalEgp: result.order.totalEgp,
        createdAt: result.order.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ found: false });
  }
}
