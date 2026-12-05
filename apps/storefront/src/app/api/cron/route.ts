import { NextResponse } from "next/server";
import { releaseStaleReservations } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ ok: false, error: "CRON_SECRET is not configured." }, { status: 503 });
  }
  const auth = request.headers.get("authorization") ?? "";
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }
  const released = releaseStaleReservations(30);
  return NextResponse.json({ ok: true, released, at: new Date().toISOString() });
}
