import { NextResponse } from "next/server";
import { checkServiceability } from "@/lib/fulfillment/shiprocket";
import { isValidPincode } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const pincode = url.searchParams.get("pincode") ?? "";
  if (!isValidPincode(pincode)) {
    return NextResponse.json({ ok: false, error: "Enter a valid 6-digit PIN code." }, { status: 400 });
  }
  const result = await checkServiceability(pincode);
  return NextResponse.json({
    ok: true,
    ...result,
    mode: process.env.SHIPROCKET_EMAIL ? "live" : "sandbox",
  });
}
