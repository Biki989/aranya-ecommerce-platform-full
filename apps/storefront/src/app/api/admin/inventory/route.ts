import { NextResponse } from "next/server";
import { getDb, one, transaction, nowIso } from "@/lib/db";
import { staffFor, deny } from "@/lib/admin-auth";
import { assertSameOrigin, rateLimit, clientIp, sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`admin-inv:${clientIp(request.headers)}`, 120, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const staff = await staffFor("inventory");
  if (!staff) return deny();

  const body = (await request.json()) as { variantId?: string; delta?: number; reason?: string; set?: number };
  if (!body.variantId) return NextResponse.json({ ok: false, error: "Variant required." }, { status: 400 });

  try {
    return transaction(() => {
      const variant = one<{ id: string; stock: number; reserved: number }>(
        "SELECT id, stock, reserved FROM product_variants WHERE id = ?",
        body.variantId
      );
      if (!variant) return NextResponse.json({ ok: false, error: "Variant not found." }, { status: 404 });

      let delta = 0;
      if (typeof body.set === "number") {
        const target = Math.max(0, Math.floor(body.set));
        if (target < variant.reserved) {
          return NextResponse.json({ ok: false, error: `Cannot set stock below ${variant.reserved} reserved units.` }, { status: 400 });
        }
        delta = target - variant.stock;
      } else {
        delta = Math.trunc(Number(body.delta ?? 0));
        if (!Number.isFinite(delta) || delta === 0) {
          return NextResponse.json({ ok: false, error: "Enter a non-zero adjustment." }, { status: 400 });
        }
      }

      const updated = getDb()
        .prepare("UPDATE product_variants SET stock = stock + ? WHERE id = ? AND stock + ? >= 0")
        .run(delta, variant.id, delta);
      if (updated.changes !== 1) {
        return NextResponse.json({ ok: false, error: "That adjustment would make stock negative." }, { status: 400 });
      }
      getDb()
        .prepare("INSERT INTO inventory_ledger (variant_id, delta, reason, reference, created_at) VALUES (?, ?, ?, ?, ?)")
        .run(variant.id, delta, sanitizeText(body.reason || "Manual adjustment", 160), staff.id, nowIso());
      getDb()
        .prepare(
          `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, ?, 'inventory.adjust', ?, ?, '', ?)`
        )
        .run(staff.id, staff.email, variant.id, JSON.stringify({ delta }), nowIso());

      const fresh = one<{ stock: number; reserved: number }>("SELECT stock, reserved FROM product_variants WHERE id = ?", variant.id);
      return NextResponse.json({ ok: true, stock: fresh?.stock, reserved: fresh?.reserved });
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not adjust inventory." }, { status: 500 });
  }
}
