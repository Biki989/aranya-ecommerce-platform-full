import { NextResponse } from "next/server";
import { getDb, one, all, nowIso } from "@/lib/db";
import { staffFor, deny } from "@/lib/admin-auth";
import { approveReturn } from "@/lib/orders";
import { assertSameOrigin, rateLimit, clientIp } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const staff = await staffFor("returns");
  if (!staff) return deny();
  const rows = all<{
    id: string;
    order_id: string;
    reason: string;
    status: string;
    refund_cents: number;
    created_at: string;
  }>("SELECT * FROM return_requests ORDER BY created_at DESC");
  return NextResponse.json({ returns: rows });
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`admin-return:${clientIp(request.headers)}`, 40, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const staff = await staffFor("returns");
  if (!staff) return deny();

  const body = (await request.json()) as { id?: string; action?: string; refundCents?: number };
  if (!body.id) return NextResponse.json({ ok: false, error: "Return request required." }, { status: 400 });

  if (body.action === "approve") {
    const refund = Math.max(0, Math.round(Number(body.refundCents ?? 0)));
    const result = approveReturn(body.id, refund);
    if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    getDb()
      .prepare(
        `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, ?, 'return.approve', ?, ?, '', ?)`
      )
      .run(staff.id, staff.email, body.id, JSON.stringify({ refund }), nowIso());
    return NextResponse.json({ ok: true });
  }

  if (body.action === "reject") {
    const ret = one<{ id: string }>("SELECT id FROM return_requests WHERE id = ?", body.id);
    if (!ret) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
    getDb().prepare("UPDATE return_requests SET status = 'rejected', updated_at = ? WHERE id = ?").run(nowIso(), body.id);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
}
