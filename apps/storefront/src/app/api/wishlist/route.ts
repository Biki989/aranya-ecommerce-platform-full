import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/auth-server";
import { all, getDb, nowIso } from "@/lib/db";
import { assertSameOrigin, rateLimit, clientIp } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) return NextResponse.json({ ids: [] });
  const rows = all<{ product_id: string }>(
    "SELECT product_id FROM wishlists WHERE customer_id = ?",
    customer.id
  );
  return NextResponse.json({ ids: rows.map((r) => r.product_id) });
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`wishlist:${clientIp(request.headers)}`, 60, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const customer = await getCurrentCustomer();
  if (!customer) return NextResponse.json({ ok: false, error: "Sign in to save items." }, { status: 401 });

  const body = (await request.json()) as { action?: string; productId?: string };
  if (!body.productId) return NextResponse.json({ ok: false, error: "Product required." }, { status: 400 });

  if (body.action === "remove") {
    getDb()
      .prepare("DELETE FROM wishlists WHERE customer_id = ? AND product_id = ?")
      .run(customer.id, body.productId);
    return NextResponse.json({ ok: true });
  }

  getDb()
    .prepare(
      `INSERT INTO wishlists (customer_id, product_id, created_at) VALUES (?, ?, ?)
       ON CONFLICT(customer_id, product_id) DO NOTHING`
    )
    .run(customer.id, body.productId, nowIso());
  return NextResponse.json({ ok: true });
}
