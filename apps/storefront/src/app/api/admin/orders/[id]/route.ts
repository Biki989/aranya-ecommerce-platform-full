import { NextResponse } from "next/server";
import { getDb, nowIso } from "@/lib/db";
import { staffFor, deny } from "@/lib/admin-auth";
import { cancelOrder, getOrder } from "@/lib/orders";
import { createShipment, shiprocketMode } from "@/lib/fulfillment/shiprocket";
import { assertSameOrigin, rateLimit, clientIp, sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`admin-order:${clientIp(request.headers)}`, 60, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const staff = await staffFor("orders");
  if (!staff) return deny();
  const { id } = await params;
  const order = getOrder(id);
  if (!order) return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });

  const body = (await request.json()) as { action?: string; reason?: string; status?: string };

  if (body.action === "cancel") {
    if (!["owner", "admin", "orders"].includes(staff.role)) return deny();
    const result = cancelOrder(id, sanitizeText(body.reason || "Cancelled by staff", 300), staff.email);
    return result.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  }

  if (body.action === "ship") {
    const result = await createShipment(id);
    if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: 502 });
    getDb()
      .prepare(
        `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, ?, 'order.ship', ?, ?, '', ?)`
      )
      .run(staff.id, staff.email, id, JSON.stringify({ awb: result.awb, sandbox: result.sandbox }), nowIso());
    return NextResponse.json({ ok: true, awb: result.awb, sandbox: result.sandbox ?? false, mode: shiprocketMode() });
  }

  if (body.action === "status") {
    const allowed = ["processing", "shipped", "delivered", "confirmed"];
    if (!body.status || !allowed.includes(body.status)) {
      return NextResponse.json({ ok: false, error: "Invalid status." }, { status: 400 });
    }
    getDb()
      .prepare(
        "UPDATE orders SET status = ?, fulfillment_status = ?, payment_status = CASE WHEN ? = 'delivered' AND payment_method = 'cod' THEN 'paid' ELSE payment_status END WHERE id = ?"
      )
      .run(body.status, body.status === "delivered" ? "delivered" : body.status === "shipped" ? "shipped" : "processing", body.status, id);
    if (body.status === "delivered") {
      getDb().prepare("UPDATE payments SET status = 'captured', captured_at = ? WHERE order_id = ? AND status = 'cod_pending'").run(nowIso(), id);
    }
    getDb()
      .prepare(
        `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, ?, 'order.status', ?, ?, '', ?)`
      )
      .run(staff.id, staff.email, id, JSON.stringify({ status: body.status }), nowIso());
    return NextResponse.json({ ok: true });
  }

  if (body.action === "refund") {
    if (!["owner", "admin", "orders"].includes(staff.role)) return deny();
    if (order.payment_status !== "paid" && order.payment_status !== "cod_pending") {
      return NextResponse.json({ ok: false, error: "Only paid or COD orders can be refunded." }, { status: 400 });
    }
    getDb().prepare("UPDATE payments SET status = 'refunded', updated_at = ? WHERE order_id = ?").run(nowIso(), id);
    getDb()
      .prepare("UPDATE orders SET payment_status = 'refunded', status = CASE WHEN status = 'delivered' THEN 'returned' ELSE status END WHERE id = ?")
      .run(id);
    getDb()
      .prepare(
        `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, ?, 'order.refund', ?, ?, '', ?)`
      )
      .run(staff.id, staff.email, id, JSON.stringify({ amount: order.total_cents }), nowIso());
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
}
