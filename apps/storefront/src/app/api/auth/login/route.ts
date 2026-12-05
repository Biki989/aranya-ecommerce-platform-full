import { NextResponse } from "next/server";
import { verifyCredentials, createSession, setSessionCookie } from "@/lib/auth-server";
import { getDb, nowIso } from "@/lib/db";
import { assertSameOrigin, rateLimit, clientIp, sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  const ip = clientIp(request.headers);
  if (!rateLimit(`login:${ip}`, 12, 900000)) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  }

  const body = (await request.json()) as { email?: string; password?: string; next?: string };
  const email = sanitizeText(body.email ?? "", 120).toLowerCase();
  const password = body.password ?? "";
  if (!email || !password) {
    return NextResponse.json({ ok: false, error: "Email and password are required." }, { status: 400 });
  }

  const customer = verifyCredentials(email, password);
  if (!customer) {
    getDb()
      .prepare(
        `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES ('', ?, 'auth.login_failed', '', ?, ?, ?)`
      )
      .run(email, JSON.stringify({ reason: "invalid_credentials" }), ip, nowIso());
    return NextResponse.json({ ok: false, error: "Email or password is incorrect." }, { status: 401 });
  }

  if (!rateLimit(`loginuser:${customer.id}`, 8, 600000)) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Try again shortly." }, { status: 429 });
  }

  const token = createSession(customer.id);
  await setSessionCookie(token);
  getDb()
    .prepare(
      `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, ?, 'auth.login', '', '{}', ?, ?)`
    )
    .run(customer.id, customer.email, ip, nowIso());

  const next = body.next && body.next.startsWith("/") && !body.next.startsWith("//") ? body.next : "/account";
  return NextResponse.json({
    ok: true,
    redirect: ["owner", "admin", "inventory", "orders", "support", "marketing"].includes(customer.role) && next === "/account" ? "/admin" : next,
    customer: { firstName: customer.firstName, role: customer.role },
  });
}
