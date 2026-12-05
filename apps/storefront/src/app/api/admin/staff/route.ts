import { NextResponse } from "next/server";
import { getDb, all, one, nowIso } from "@/lib/db";
import { staffFor, deny } from "@/lib/admin-auth";
import { isStaff } from "@/lib/auth-server";
import { assertSameOrigin, rateLimit, clientIp } from "@/lib/security";

export const dynamic = "force-dynamic";

const ROLES = ["admin", "inventory", "orders", "support", "marketing", "customer"];

export async function GET() {
  const staff = await staffFor("staff");
  if (!staff) return deny();
  const rows = all<{
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    totp_enabled: number;
    created_at: string;
  }>(
    `SELECT id, email, first_name, last_name, role, totp_enabled, created_at FROM customers
     WHERE role <> 'customer' ORDER BY CASE role WHEN 'owner' THEN 0 ELSE 1 END, created_at ASC`
  );
  return NextResponse.json({ staff: rows });
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`admin-staff:${clientIp(request.headers)}`, 20, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const staff = await staffFor("staff");
  if (!staff || staff.role !== "owner") return deny();

  const body = (await request.json()) as { customerId?: string; role?: string };
  if (!body.customerId || !body.role || !ROLES.includes(body.role)) {
    return NextResponse.json({ ok: false, error: "Invalid role." }, { status: 400 });
  }
  if (body.customerId === staff.id && body.role !== "owner") {
    return NextResponse.json({ ok: false, error: "You cannot remove your own owner access." }, { status: 400 });
  }
  const target = one<{ id: string; role: string }>("SELECT id, role FROM customers WHERE id = ?", body.customerId);
  if (!target) return NextResponse.json({ ok: false, error: "Account not found." }, { status: 404 });
  if (target.role === "owner" && body.role !== "owner") {
    const owners = one<{ n: number }>("SELECT COUNT(*) AS n FROM customers WHERE role = 'owner'")?.n ?? 0;
    if (owners <= 1) {
      return NextResponse.json({ ok: false, error: "At least one owner must remain." }, { status: 400 });
    }
  }

  getDb().prepare("UPDATE customers SET role = ? WHERE id = ?").run(body.role, body.customerId);
  getDb()
    .prepare(
      `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, ?, 'staff.role_change', ?, ?, '', ?)`
    )
    .run(staff.id, staff.email, body.customerId, JSON.stringify({ role: body.role }), nowIso());
  return NextResponse.json({ ok: true });
}
