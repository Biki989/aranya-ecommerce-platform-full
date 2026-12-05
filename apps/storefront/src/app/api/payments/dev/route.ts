import { NextResponse } from "next/server";
import { getDb, nowIso } from "@/lib/db";
import { confirmOrder, getOrder, cancelOrder, orderAccessToken } from "@/lib/orders";
import { assertSameOrigin, rateLimit, clientIp } from "@/lib/security";
import { isRazorpayConfigured } from "@/lib/payments/razorpay";

export const dynamic = "force-dynamic";

/**
 * Development payment simulator. Only available when Razorpay keys are absent
 * AND the environment is not production (or explicitly allowed). It is
 * labelled as a simulator in the interface and writes no external charges.
 */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (isRazorpayConfigured()) {
    return NextResponse.json({ ok: false, error: "Live payments are configured." }, { status: 403 });
  }
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEV_PAYMENTS !== "1") {
    return NextResponse.json({ ok: false, error: "Not available." }, { status: 404 });
  }
  if (!rateLimit(`devpay:${clientIp(request.headers)}`, 30, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many attempts." }, { status: 429 });
  }

  const body = (await request.json()) as { orderId?: string; outcome?: "success" | "failure" };
  if (!body.orderId) return NextResponse.json({ ok: false, error: "Order required." }, { status: 400 });
  const order = getOrder(body.orderId);
  if (!order) return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
  if (order.status !== "payment_pending") {
    return NextResponse.json({ ok: false, error: "This order is already processed." }, { status: 400 });
  }

  if (body.outcome === "failure") {
    getDb()
      .prepare("UPDATE payments SET status = 'failed', failure_reason = ?, updated_at = ? WHERE order_id = ?")
      .run("Simulated customer cancellation in development", nowIso(), order.id);
    cancelOrder(order.id, "Payment failed (development simulator)", "dev-simulator");
    return NextResponse.json({ ok: true, failed: true });
  }

  const result = confirmOrder(order.id, {
    providerPaymentId: `pay_dev_${Date.now()}`,
    providerOrderId: `order_dev_${order.number}`,
  });
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true, number: order.number, orderId: order.id, token: orderAccessToken(order.id) });
}
