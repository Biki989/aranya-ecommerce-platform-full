import { NextResponse } from "next/server";
import { getDb, one, nowIso } from "@/lib/db";
import { hashPassword, sha256 } from "@/lib/auth";
import { revokeAllSessions } from "@/lib/auth-server";
import { assertSameOrigin, rateLimit, clientIp } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`reset:${clientIp(request.headers)}`, 10, 900000)) {
    return NextResponse.json({ ok: false, error: "Too many attempts." }, { status: 429 });
  }
  const body = (await request.json()) as { token?: string; password?: string };
  if (!body.token || !body.password) {
    return NextResponse.json({ ok: false, error: "Token and new password are required." }, { status: 400 });
  }
  if (body.password.length < 8 || !/[A-Za-z]/.test(body.password) || !/\d/.test(body.password)) {
    return NextResponse.json({
      ok: false,
      error: "Password must be at least 8 characters and include a letter and a number.",
    }, { status: 400 });
  }

  const row = one<{ value: string }>("SELECT value FROM settings WHERE key = ?", `pwreset_${sha256(body.token)}`);
  if (!row) return NextResponse.json({ ok: false, error: "This reset link is invalid." }, { status: 400 });
  const payload = JSON.parse(row.value) as { customerId: string; expiresAt: number };
  if (payload.expiresAt < Date.now()) {
    getDb().prepare("DELETE FROM settings WHERE key = ?").run(`pwreset_${sha256(body.token)}`);
    return NextResponse.json({ ok: false, error: "This reset link has expired." }, { status: 400 });
  }

  getDb()
    .prepare("UPDATE customers SET password_hash = ? WHERE id = ?")
    .run(hashPassword(body.password), payload.customerId);
  getDb().prepare("DELETE FROM settings WHERE key = ?").run(`pwreset_${sha256(body.token)}`);
  revokeAllSessions(payload.customerId);
  getDb()
    .prepare(
      `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, '', 'auth.password_reset', '', '{}', '', ?)`
    )
    .run(payload.customerId, nowIso());
  return NextResponse.json({ ok: true });
}
