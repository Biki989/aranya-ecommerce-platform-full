import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/auth-server";
import { createReturnRequest } from "@/lib/orders";
import { assertSameOrigin, rateLimit, clientIp, sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`returns:${clientIp(request.headers)}`, 10, 3600000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const customer = await getCurrentCustomer();
  if (!customer) return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });

  const body = (await request.json()) as { orderId?: string; reason?: string };
  if (!body.orderId || !body.reason || body.reason.trim().length < 5) {
    return NextResponse.json({ ok: false, error: "Tell us briefly why you are returning this order." }, { status: 400 });
  }
  const result = createReturnRequest(body.orderId, sanitizeText(body.reason, 1000), customer.id);
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true, id: result.id });
}
