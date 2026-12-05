import { NextResponse } from "next/server";
import { getDb, one, nowIso } from "@/lib/db";
import { newToken, sha256 } from "@/lib/auth";
import { findCustomerByEmail } from "@/lib/auth-server";
import { assertSameOrigin, rateLimit, clientIp, sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`forgot:${clientIp(request.headers)}`, 6, 900000)) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Try again later." }, { status: 429 });
  }
  const body = (await request.json()) as { email?: string };
  const email = sanitizeText(body.email ?? "", 120).toLowerCase();
  const customer = findCustomerByEmail(email);

  // Always respond the same way to avoid account enumeration.
  if (customer) {
    const token = newToken(24);
    const key = `pwreset_${sha256(token)}`;
    getDb()
      .prepare(
        `INSERT INTO settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`
      )
      .run(key, JSON.stringify({ customerId: customer.id, expiresAt: Date.now() + 30 * 60000 }));
    // Email delivery is not configured in this environment; the reset link is
    // written to the server log for development verification only.
    const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    console.info(`[auth] password reset link (dev only): ${base}/reset-password?token=${token}`);
  }
  return NextResponse.json({ ok: true });
}
