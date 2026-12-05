import { NextResponse } from "next/server";
import { getDb, one, nowIso } from "@/lib/db";
import { confirmOrder, getOrder } from "@/lib/orders";
import { verifyWebhookSignature, type RazorpayEvent } from "@/lib/payments/razorpay";

export const dynamic = "force-dynamic";

/**
 * Razorpay webhook receiver.
 * - verifies the raw-body HMAC
 * - deduplicates by event id
 * - ignores out-of-order failures after a capture
 * - never trusts the event payload for amounts without re-checking the local order
 */
export async function POST(request: Request) {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) {
    return NextResponse.json({ ok: false, error: "Webhook secret not configured." }, { status: 503 });
  }
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ ok: false, error: "Invalid signature." }, { status: 400 });
  }

  let event: RazorpayEvent;
  try {
    event = JSON.parse(raw) as RazorpayEvent;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid payload." }, { status: 400 });
  }

  const eventId =
    request.headers.get("x-razorpay-event-id") ??
    `evt_${Buffer.from(raw).toString("base64url").slice(0, 40)}`;

  try {
    getDb()
      .prepare("INSERT INTO payment_events (id, event_id, event_type, payload, processed_at) VALUES (?, ?, ?, ?, ?)")
      .run(`pe_${Date.now()}`, eventId, event.event, raw.slice(0, 20000), nowIso());
  } catch {
    // Duplicate event: already processed. Acknowledge so Razorpay stops retrying.
    return NextResponse.json({ ok: true, duplicate: true });
  }

  const payment = event.payload.payment?.entity;
  if (payment) {
    const local = one<{ id: string; order_id: string; amount_cents: number; status: string }>(
      "SELECT * FROM payments WHERE provider_order_id = ?",
      payment.order_id
    );

    if (event.event === "payment.captured" || event.event === "order.paid") {
      if (local) {
        const order = getOrder(local.order_id);
        if (order && order.total_cents === payment.amount) {
          confirmOrder(local.order_id, {
            providerPaymentId: payment.id,
            providerOrderId: payment.order_id,
          });
        } else {
          getDb()
            .prepare(
              `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at)
               VALUES ('system', 'razorpay', 'payment.amount_mismatch', ?, ?, '', ?)`
            )
            .run(local.order_id, JSON.stringify({ expected: order?.total_cents, received: payment.amount }), nowIso());
        }
      }
    } else if (event.event === "payment.failed") {
      if (local) {
        const order = getOrder(local.order_id);
        // Out-of-order protection: never downgrade a captured order.
        if (order && order.payment_status !== "paid" && order.status === "payment_pending") {
          getDb()
            .prepare("UPDATE payments SET status = 'failed', failure_reason = ?, updated_at = ? WHERE id = ?")
            .run(payment.error_description ?? "Failed at provider", nowIso(), local.id);
          getDb()
            .prepare(
              "UPDATE orders SET status = 'payment_failed', payment_status = 'failed', fulfillment_status = 'cancelled' WHERE id = ?"
            )
            .run(local.order_id);
        }
      }
    }
  }

  const refund = event.payload.refund?.entity;
  if (refund && (event.event === "refund.created" || event.event === "refund.processed")) {
    const local = one<{ id: string; order_id: string }>("SELECT id, order_id FROM payments WHERE provider_payment_id = ?", refund.payment_id);
    if (local) {
      getDb()
        .prepare("UPDATE payments SET status = ?, updated_at = ? WHERE id = ?")
        .run(refund.status === "processed" ? "refunded" : "refund_pending", nowIso(), local.id);
      getDb()
        .prepare("UPDATE orders SET payment_status = 'refunded' WHERE id = ? AND status <> 'cancelled'")
        .run(local.order_id);
    }
  }

  return NextResponse.json({ ok: true });
}
