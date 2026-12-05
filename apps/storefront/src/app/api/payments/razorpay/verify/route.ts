import { NextResponse } from "next/server";
import { one } from "@/lib/db";
import { confirmOrder, getOrder, orderAccessToken } from "@/lib/orders";
import { verifyPaymentSignature } from "@/lib/payments/razorpay";
import { assertSameOrigin, rateLimit, clientIp } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`payverify:${clientIp(request.headers)}`, 20, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many attempts." }, { status: 429 });
  }

  const body = (await request.json()) as {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };
  if (!body.razorpay_order_id || !body.razorpay_payment_id || !body.razorpay_signature) {
    return NextResponse.json({ ok: false, error: "Payment response is incomplete." }, { status: 400 });
  }
  if (!verifyPaymentSignature(body.razorpay_order_id, body.razorpay_payment_id, body.razorpay_signature)) {
    return NextResponse.json({ ok: false, error: "Payment signature verification failed." }, { status: 400 });
  }

  const payment = one<{ id: string; order_id: string; amount_cents: number; status: string }>(
    "SELECT * FROM payments WHERE provider_order_id = ?",
    body.razorpay_order_id
  );
  if (!payment) {
    return NextResponse.json({ ok: false, error: "Payment not found." }, { status: 404 });
  }
  const order = getOrder(payment.order_id);
  if (!order) return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
  if (order.total_cents !== payment.amount_cents) {
    return NextResponse.json({ ok: false, error: "Payment amount does not match the order." }, { status: 400 });
  }

  const result = confirmOrder(payment.order_id, {
    providerPaymentId: body.razorpay_payment_id,
    providerOrderId: body.razorpay_order_id,
  });
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: 400 });

  return NextResponse.json({ ok: true, number: order.number, orderId: order.id, token: orderAccessToken(order.id) });
}
