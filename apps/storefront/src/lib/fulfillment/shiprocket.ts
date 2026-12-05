import { one, getDb, nowIso, all } from "../db";
import { getOrder } from "../orders";

type TokenResponse = { token?: string };

let cachedToken: { token: string; expiresAt: number } | null = null;

export function isShiprocketConfigured(): boolean {
  return Boolean(process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD);
}

export function shiprocketMode(): "live" | "sandbox" {
  return isShiprocketConfigured() ? "live" : "sandbox";
}

async function getToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60000) return cachedToken.token;
  if (!isShiprocketConfigured()) return "sandbox-token";

  const res = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.SHIPROCKET_EMAIL,
      password: process.env.SHIPROCKET_PASSWORD,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Shiprocket authentication failed");
  const data = (await res.json()) as TokenResponse;
  if (!data.token) throw new Error("Shiprocket token missing");
  cachedToken = { token: data.token, expiresAt: Date.now() + 8 * 3600000 };
  return data.token;
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const res = await fetch(`https://apiv2.shiprocket.in/v1/external${path}`, {
    ...init,
    headers: {
      ...(init.headers ?? {}),
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Shiprocket ${path} failed (${res.status}): ${body.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

export type Serviceability = {
  serviceable: boolean;
  codAvailable: boolean;
  reason?: string;
  estimatedDays?: string;
};

export async function checkServiceability(pincode: string): Promise<Serviceability> {
  // Demo PIN-code rule. Replace with the courier serviceability API once
  // credentials are configured.
  if (!isShiprocketConfigured()) {
    const serviceable = /^[1-9][0-9]{5}$/.test(pincode) && !pincode.startsWith("0");
    return {
      serviceable,
      codAvailable: serviceable && Number(pincode.slice(0, 2)) % 3 !== 0,
      estimatedDays: serviceable ? "2–5 working days" : undefined,
      reason: serviceable ? undefined : "This PIN code is not serviceable in the demo dataset.",
    };
  }
  try {
    const data = await api<{ data?: { serviceable?: string; cod?: string } }>(
      `/courier/serviceability?pickup_postcode=${process.env.SHIPROCKET_PICKUP_PINCODE ?? "411038"}&delivery_postcode=${pincode}&weight=0.5&cod=1`
    );
    const serviceable = data.data?.serviceable === "1" || data.data?.serviceable === "true";
    return {
      serviceable,
      codAvailable: serviceable && (data.data?.cod === "1" || data.data?.cod === "true"),
      estimatedDays: "2–5 working days",
    };
  } catch (e) {
    console.error("serviceability check failed", e);
    return { serviceable: true, codAvailable: true, reason: "Serviceability check unavailable; allowing order." };
  }
}

export type ShipmentResult = {
  ok: boolean;
  shipmentId?: string;
  awb?: string;
  courier?: string;
  labelUrl?: string;
  error?: string;
  sandbox?: boolean;
};

export async function createShipment(orderId: string): Promise<ShipmentResult> {
  const shipment = one<{
    id: string;
    order_id: string;
    status: string;
    awb_code: string | null;
    is_cod: number;
  }>("SELECT * FROM shipments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1", orderId);
  if (!shipment) return { ok: false, error: "Shipment record missing." };
  if (shipment.awb_code) {
    return {
      ok: true,
      shipmentId: shipment.id,
      awb: shipment.awb_code,
      courier: "Shiprocket",
      sandbox: !isShiprocketConfigured(),
    };
  }
  const order = getOrder(orderId);
  if (!order) return { ok: false, error: "Order not found." };

  if (!isShiprocketConfigured()) {
    // Deterministic sandbox AWB so retries stay idempotent.
    const awb = `SRSBX${String(1000000 + (order.id.length * 7919) % 8999999)}`;
    const now = nowIso();
    getDb()
      .prepare(
        `UPDATE shipments SET provider_shipment_id = ?, awb_code = ?, courier_name = 'Sandbox Express',
         status = 'pickup_scheduled', label_url = ?, updated_at = ? WHERE id = ?`
      )
      .run(`sbox_${shipment.id.slice(-8)}`, awb, `/api/admin/shipments/${shipment.id}/label`, now, shipment.id);
    return { ok: true, shipmentId: shipment.id, awb, courier: "Sandbox Express", sandbox: true };
  }

  try {
    const data = await api<{ shipment_id?: number; awb_code?: string; courier_name?: string }>(
      "/shipments/create",
      {
        method: "POST",
        body: JSON.stringify({
          order_id: orderId,
          order_date: order.placed_at.slice(0, 10),
          pickup_location: process.env.SHIPROCKET_PICKUP_LOCATION ?? "Warehouse",
          billing_customer_name: order.shippingAddress.name,
          billing_address_1: order.shippingAddress.line1,
          billing_address_2: order.shippingAddress.line2 ?? "",
          billing_city: order.shippingAddress.city,
          billing_pincode: order.shippingAddress.pincode,
          billing_state: order.shippingAddress.state,
          billing_country: "India",
          billing_email: order.email,
          billing_phone: order.shippingAddress.phone,
          shipping_is_billing: true,
          order_items: order.items.map((i) => ({
            name: i.title,
            sku: i.sku,
            units: i.quantity,
            selling_price: i.unit_price_cents / 100,
          })),
          payment_method: order.payment_method === "cod" ? "COD" : "Prepaid",
          sub_total: order.total_cents / 100,
          length: 20,
          breadth: 15,
          height: 8,
          weight: Math.max(0.2, order.items.reduce((s, i) => s + 0.2 * i.quantity, 0)),
        }),
      }
    );
    const awb = data.awb_code ?? "";
    const now = nowIso();
    getDb()
      .prepare(
        `UPDATE shipments SET provider_shipment_id = ?, awb_code = ?, courier_name = ?, status = 'pickup_scheduled', updated_at = ? WHERE id = ?`
      )
      .run(String(data.shipment_id ?? ""), awb, data.courier_name ?? "Shiprocket", now, shipment.id);
    return { ok: true, shipmentId: shipment.id, awb, courier: data.courier_name ?? "Shiprocket", sandbox: false };
  } catch (e) {
    console.error("shipment creation failed", e);
    return { ok: false, error: e instanceof Error ? e.message : "Shipment creation failed." };
  }
}

export async function trackShipment(awb: string): Promise<
  { ok: true; events: { at: string; status: string; location: string }[] } | { ok: false; error: string }
> {
  const shipment = one<{ id: string; tracking_events: string }>(
    "SELECT id, tracking_events FROM shipments WHERE awb_code = ?",
    awb
  );
  if (!shipment) return { ok: false, error: "Shipment not found." };

  if (!isShiprocketConfigured()) {
    const current = JSON.parse(shipment.tracking_events || "[]") as {
      at: string;
      status: string;
      location: string;
    }[];
    if (current.length === 0) {
      const now = nowIso();
      const events = [
        { at: now, status: "Label created", location: "Pune" },
        { at: new Date(Date.now() + 3600000).toISOString(), status: "Pickup scheduled", location: "Pune" },
      ];
      getDb()
        .prepare("UPDATE shipments SET tracking_events = ?, updated_at = ? WHERE id = ?")
        .run(JSON.stringify(events), now, shipment.id);
      return { ok: true, events };
    }
    return { ok: true, events: current };
  }

  try {
    const data = await api<{ tracking_data?: { tracking_history?: { date: string; status: string; location: string }[] } }>(
      `/courier/track/awb/${awb}`
    );
    const events = (data.tracking_data?.tracking_history ?? []).map((e) => ({
      at: e.date,
      status: e.status,
      location: e.location,
    }));
    return { ok: true, events };
  } catch (e) {
    console.error("tracking failed", e);
    return { ok: false, error: "Tracking is temporarily unavailable." };
  }
}

export async function cancelShipment(shipmentId: string): Promise<{ ok: boolean; error?: string }> {
  const shipment = one<{ id: string; awb_code: string | null }>(
    "SELECT id, awb_code FROM shipments WHERE id = ?",
    shipmentId
  );
  if (!shipment?.awb_code) return { ok: false, error: "No AWB assigned yet." };
  if (!isShiprocketConfigured()) {
    getDb()
      .prepare("UPDATE shipments SET status = 'cancelled', updated_at = ? WHERE id = ?")
      .run(nowIso(), shipmentId);
    return { ok: true };
  }
  try {
    await api(`/shipments/cancel`, {
      method: "POST",
      body: JSON.stringify({ awb: shipment.awb_code }),
    });
    getDb()
      .prepare("UPDATE shipments SET status = 'cancelled', updated_at = ? WHERE id = ?")
      .run(nowIso(), shipmentId);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Cancellation failed." };
  }
}

export function listShipments() {
  return all<{
    id: string;
    order_id: string;
    status: string;
    awb_code: string | null;
    courier_name: string | null;
    is_cod: number;
    created_at: string;
  }>("SELECT * FROM shipments ORDER BY created_at DESC");
}
