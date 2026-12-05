import { NextResponse } from "next/server";
import { one } from "@/lib/db";
import { isRazorpayConfigured } from "@/lib/payments/razorpay";
import { isShiprocketConfigured } from "@/lib/fulfillment/shiprocket";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  try {
    one("SELECT 1 AS ok");
    const products = one<{ n: number }>("SELECT COUNT(*) AS n FROM products")?.n ?? 0;
    return NextResponse.json({
      ok: true,
      database: "ok",
      products,
      payments: isRazorpayConfigured() ? "live" : "simulator",
      fulfilment: isShiprocketConfigured() ? "live" : "sandbox",
      latencyMs: Date.now() - started,
      time: new Date().toISOString(),
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, database: "error", error: e instanceof Error ? e.message : "Unknown error" },
      { status: 503 }
    );
  }
}
