import { NextResponse, type NextRequest } from "next/server";
import { getAdminGate } from "@/features/admin/guard";
import { rnAllDeliveryCosts, rnConfig, rnDeliveryCost, rnGetSectors } from "@/lib/backend/rn-express";

/** Admin-only RN Express lookups: ?action=sectors | costs | cost&sector_id= */
export async function GET(request: NextRequest) {
  const gate = await getAdminGate();
  if (gate.state === "signed-out") return NextResponse.json({ error: "signed-out" }, { status: 401 });
  if (gate.state !== "ok") return NextResponse.json({ error: gate.state }, { status: 403 });
  const cfg = rnConfig();
  if (!cfg) return NextResponse.json({ unconfigured: true }, { status: 503 });
  const action = request.nextUrl.searchParams.get("action") ?? "sectors";
  try {
    if (action === "sectors") return NextResponse.json({ sectors: await rnGetSectors(cfg) });
    if (action === "costs") return NextResponse.json({ costs: await rnAllDeliveryCosts(cfg) });
    if (action === "cost") {
      const sectorId = request.nextUrl.searchParams.get("sector_id") ?? "";
      if (!sectorId) return NextResponse.json({ error: "sector_id required" }, { status: 400 });
      return NextResponse.json({ cost: await rnDeliveryCost(cfg, sectorId) });
    }
    return NextResponse.json({ error: "unknown action" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "rn error" }, { status: 502 });
  }
}
