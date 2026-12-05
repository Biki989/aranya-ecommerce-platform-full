import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/auth-server";
import { getDb, all } from "@/lib/db";
import { assertSameOrigin, rateLimit, clientIp, sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

type Address = {
  id: string;
  label: string;
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  state_code: string;
  pincode: string;
  is_default: number;
};

export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) return NextResponse.json({ addresses: [] });
  const addresses = all<Address>(
    "SELECT * FROM addresses WHERE customer_id = ? ORDER BY is_default DESC, rowid DESC",
    customer.id
  );
  return NextResponse.json({ addresses });
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`address:${clientIp(request.headers)}`, 40, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const customer = await getCurrentCustomer();
  if (!customer) return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });

  const body = (await request.json()) as {
    action?: "add" | "delete" | "default";
    id?: string;
    label?: string;
    fullName?: string;
    phone?: string;
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };

  if (body.action === "delete" && body.id) {
    getDb()
      .prepare("DELETE FROM addresses WHERE id = ? AND customer_id = ?")
      .run(body.id, customer.id);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "default" && body.id) {
    getDb().prepare("UPDATE addresses SET is_default = 0 WHERE customer_id = ?").run(customer.id);
    getDb()
      .prepare("UPDATE addresses SET is_default = 1 WHERE id = ? AND customer_id = ?")
      .run(body.id, customer.id);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "add") {
    if (!body.fullName || !body.phone || !body.line1 || !body.city || !body.state || !/^[1-9][0-9]{5}$/.test(body.pincode ?? "")) {
      return NextResponse.json({ ok: false, error: "Please complete all required address fields." }, { status: 400 });
    }
    const id = `adr_${Date.now()}`;
    getDb()
      .prepare(
        `INSERT INTO addresses (id, customer_id, label, full_name, phone, line1, line2, city, state, state_code, pincode, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, 0)`
      )
      .run(
        id,
        customer.id,
        sanitizeText(body.label || "Home", 30),
        sanitizeText(body.fullName, 80),
        sanitizeText(body.phone, 20),
        sanitizeText(body.line1, 160),
        sanitizeText(body.line2 ?? "", 160),
        sanitizeText(body.city, 60),
        sanitizeText(body.state, 60),
        body.pincode ?? ""
      );
    return NextResponse.json({ ok: true, id });
  }

  return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
}
