import { NextResponse } from "next/server";
import { getDb, one } from "@/lib/db";
import { staffFor, deny } from "@/lib/admin-auth";
import { assertSameOrigin, rateLimit, clientIp } from "@/lib/security";

export const dynamic = "force-dynamic";

const ALLOWED = new Set(["hero", "story", "ingredients", "faqs", "footer"]);

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`admin-content:${clientIp(request.headers)}`, 60, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const staff = await staffFor("content");
  if (!staff) return deny();

  const body = (await request.json()) as { key?: string; value?: unknown };
  if (!body.key || !ALLOWED.has(body.key)) {
    return NextResponse.json({ ok: false, error: "Unknown content key." }, { status: 400 });
  }
  let serialized: string;
  try {
    serialized = JSON.stringify(body.value);
    JSON.parse(serialized);
  } catch {
    return NextResponse.json({ ok: false, error: "Content must be valid JSON." }, { status: 400 });
  }

  getDb()
    .prepare(
      `INSERT INTO content (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    )
    .run(body.key, serialized, new Date().toISOString());
  getDb()
    .prepare(
      `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, ?, 'content.update', ?, '{}', '', ?)`
    )
    .run(staff.id, staff.email, body.key, new Date().toISOString());
  return NextResponse.json({ ok: true });
}

export async function GET(request: Request) {
  const staff = await staffFor("content");
  if (!staff) return deny();
  const url = new URL(request.url);
  const key = url.searchParams.get("key");
  if (!key || !ALLOWED.has(key)) return NextResponse.json({ ok: false, error: "Unknown key." }, { status: 400 });
  const row = one<{ value: string }>("SELECT value FROM content WHERE key = ?", key);
  return NextResponse.json({ key, value: row ? JSON.parse(row.value) : null });
}
