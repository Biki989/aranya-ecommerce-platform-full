import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { newId } from "@/lib/auth";
import { assertSameOrigin, rateLimit, clientIp, sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`support:${clientIp(request.headers)}`, 5, 3600000)) {
    return NextResponse.json({ ok: false, error: "Too many messages. Please try later." }, { status: 429 });
  }
  const body = (await request.json()) as { name?: string; email?: string; subject?: string; message?: string; orderId?: string };
  if (!body.name || !body.email || !body.subject || !body.message) {
    return NextResponse.json({ ok: false, error: "Please complete every field." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(body.email)) {
    return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });
  }
  getDb()
    .prepare(
      `INSERT INTO support_tickets (id, customer_id, email, subject, body, status, source, created_at)
       VALUES (?, NULL, ?, ?, ?, 'open', 'contact-form', ?)`
    )
    .run(
      newId("tkt"),
      sanitizeText(body.email, 120),
      sanitizeText(body.subject, 160),
      sanitizeText(`${body.message}${body.orderId ? `\n\nOrder: ${body.orderId}` : ""}`, 4000),
      new Date().toISOString()
    );
  return NextResponse.json({ ok: true });
}
