/**
 * RN Express shipping client (server-only).
 * Docs: API-Documentation-rn-express.com.pdf (14 Nov 2026).
 * Credentials come only from environment variables — never client code:
 *   RN_EXPRESS_USER, RN_EXPRESS_PASSWORD,
 *   RN_EXPRESS_SENDER_NAME, RN_EXPRESS_SENDER_PHONE,
 *   RN_EXPRESS_SENDER_ADDRESS, RN_EXPRESS_SENDER_SECTOR,
 *   RN_EXPRESS_WEBHOOK_KEY (optional, webhook header value check)
 */
const BASE = "https://rn-express.com/api/shipment.php";

export interface RnConfig {
  user: string;
  password: string;
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  senderSector: string;
}

export function rnConfig(): RnConfig | null {
  const user = process.env.RN_EXPRESS_USER;
  const password = process.env.RN_EXPRESS_PASSWORD;
  const senderName = process.env.RN_EXPRESS_SENDER_NAME;
  const senderPhone = process.env.RN_EXPRESS_SENDER_PHONE;
  const senderAddress = process.env.RN_EXPRESS_SENDER_ADDRESS;
  const senderSector = process.env.RN_EXPRESS_SENDER_SECTOR;
  if (!user || !password || !senderName || !senderPhone || !senderAddress || !senderSector) {
    return null;
  }
  return { user, password, senderName, senderPhone, senderAddress, senderSector };
}

async function rnPost(action: string, body: Record<string, unknown>): Promise<unknown> {
  const res = await fetch(`${BASE}?action=${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  const text = await res.text();
  let data: unknown;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) throw new Error(`RN Express ${action}: HTTP ${res.status}`);
  if (typeof data === "string" && /user not found/i.test(data)) {
    throw new Error("RN Express: بيانات الدخول غلط (User Not Found)");
  }
  return data;
}

export interface RnSector { id: string; name: string; gov_id?: string; gov_name?: string; key_words?: string }

export async function rnGetSectors(cfg: RnConfig): Promise<RnSector[]> {
  const data = await rnPost("getAllSectors", { user: cfg.user, password: cfg.password });
  return Array.isArray(data) ? (data as RnSector[]) : [];
}

export async function rnDeliveryCost(cfg: RnConfig, sectorId: string) {
  const data = await rnPost("getDeliveryCost", { user: cfg.user, password: cfg.password, sector_id: sectorId });
  return Array.isArray(data) ? data[0] ?? null : data;
}

export async function rnAllDeliveryCosts(cfg: RnConfig) {
  const data = await rnPost("getAllDeliveryCost", { user: cfg.user, password: cfg.password });
  return Array.isArray(data) ? data : [];
}

/** Match destination sector by area/city keyword, then governorate name. */
export function matchSector(sectors: RnSector[], city: string | null, governorate: string | null): RnSector | null {
  const norm = (s: string) => s.trim().replace(/\s+/g, " ");
  const cityN = city ? norm(city) : "";
  if (cityN) {
    const exact = sectors.find((s) => norm(s.name ?? "") === cityN);
    if (exact) return exact;
    const kw = sectors.find((s) => (s.key_words ?? "").split(/[,،]/).some((k) => norm(k) === cityN));
    if (kw) return kw;
    const partial = sectors.find((s) => norm(s.name ?? "").includes(cityN) || cityN.includes(norm(s.name ?? "")));
    if (partial) return partial;
  }
  if (governorate) {
    const g = norm(governorate);
    const inGov = sectors.filter((s) => norm(s.gov_name ?? "") === g);
    if (inGov.length === 1) return inGov[0];
  }
  return null;
}

export interface RnOrderInput {
  referenceId: string;
  customerName: string;
  phone: string;
  altPhone?: string | null;
  city: string | null;
  governorate: string | null;
  address: string | null;
  notes?: string | null;
  totalEgp: number;
  itemsSummary: string;
  quantity: number;
}

export interface RnShipmentResult {
  waybill: string;
  qrCode: string | null;
  sectorId: string;
  sectorStoreName: string | null;
  deliveryCost: number | null;
}

export async function rnCreateShipment(cfg: RnConfig, order: RnOrderInput): Promise<RnShipmentResult> {
  const sectors = await rnGetSectors(cfg);
  const sector = matchSector(sectors, order.city, order.governorate);
  if (!sector) {
    throw new Error(`RN Express: مش لاقي منطقة الشحن لـ«${order.city ?? order.governorate ?? ""}»`);
  }
  let deliveryCost: number | null = null;
  try {
    const cost = await rnDeliveryCost(cfg, sector.id) as { costing_delivery?: string } | null;
    deliveryCost = cost?.costing_delivery != null ? Number(cost.costing_delivery) : null;
  } catch { /* cost is informational */ }

  const data = await rnPost("addBulkShipments", {
    user: cfg.user,
    password: cfg.password,
    shipments: [{
      sector_id: sector.id,
      keyword: order.city ?? undefined,
      product_name: order.itemsSummary.slice(0, 250),
      phone_1: order.phone,
      phone_2: order.altPhone ?? undefined,
      service_type: 1,
      price: Math.round(order.totalEgp),
      address: [order.address, order.city, order.governorate].filter(Boolean).join(" - "),
      notes: order.notes ?? undefined,
      client_name: order.customerName,
      order_id: order.referenceId,
      quantity: String(order.quantity),
      sender_name: cfg.senderName,
      sender_phone: cfg.senderPhone,
      sender_address: cfg.senderAddress,
      sender_sector: cfg.senderSector,
      allow_open: "0",
      allow_partial: "0",
      paid_online: "0",
    }],
  });
  const first = Array.isArray(data) ? data[0] as Record<string, unknown> | undefined : undefined;
  if (!first?.waybill) {
    throw new Error(`RN Express: إنشاء الشحنة فشل — ${JSON.stringify(data).slice(0, 200)}`);
  }
  return {
    waybill: String(first.waybill),
    qrCode: first.qr_code ? String(first.qr_code) : null,
    sectorId: sector.id,
    sectorStoreName: first.sector_store_name ? String(first.sector_store_name) : null,
    deliveryCost,
  };
}
