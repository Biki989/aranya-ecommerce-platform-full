import { NextResponse } from "next/server";
import { getDb, one } from "@/lib/db";
import { staffFor, deny } from "@/lib/admin-auth";
import { assertSameOrigin, rateLimit, clientIp, sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

const ALLOWED = new Set([
  "announcement",
  "seller_name",
  "seller_legal_name",
  "seller_address",
  "seller_gstin",
  "seller_state",
  "seller_state_code",
  "support_email",
  "support_phone",
  "free_shipping_threshold_cents",
  "shipping_standard_cents",
  "shipping_express_cents",
  "cod_fee_cents",
  "require_staff_mfa",
]);

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`admin-settings:${clientIp(request.headers)}`, 30, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const staff = await staffFor("settings");
  if (!staff) return deny();

  const body = (await request.json()) as { key?: string; value?: string };
  if (!body.key || !ALLOWED.has(body.key)) {
    return NextResponse.json({ ok: false, error: "This setting cannot be changed." }, { status: 400 });
  }
  if (body.key.endsWith("_cents")) {
    const n = Number(body.value);
    if (!Number.isFinite(n) || n < 0) {
      return NextResponse.json({ ok: false, error: "Enter a valid amount in paise." }, { status: 400 });
    }
  }
  getDb()
    .prepare(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`
    )
    .run(body.key, sanitizeText(body.value ?? "", 2000));
  getDb()
    .prepare(
      `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, ?, 'settings.update', ?, '{}', '', ?)`
    )
    .run(staff.id, staff.email, body.key, new Date().toISOString());
  return NextResponse.json({ ok: true });
}

export async function GET() {
  const staff = await staffFor("settings");
  if (!staff) return deny();
  const row = one<{ value: string }>("SELECT value FROM settings WHERE key = 'seller_name'");
  return NextResponse.json({ seller: row?.value ?? "" });
}
