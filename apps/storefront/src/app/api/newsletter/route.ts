import { NextResponse } from "next/server";
import { getDb, nowIso } from "@/lib/db";
import { assertSameOrigin, rateLimit, clientIp } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`newsletter:${clientIp(request.headers)}`, 10, 3600000)) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Try again later." }, { status: 429 });
  }
  const body = (await request.json()) as { email?: string };
  const email = (body.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });
  }
  getDb()
    .prepare(
      `INSERT INTO newsletter_subscribers (email, source, created_at) VALUES (?, 'storefront', ?)
       ON CONFLICT(email) DO NOTHING`
    )
    .run(email, nowIso());
  return NextResponse.json({ ok: true });
}
