import { NextResponse } from "next/server";
import { revokeCurrentSession } from "@/lib/auth-server";
import { assertSameOrigin } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  await revokeCurrentSession();
  return NextResponse.json({ ok: true });
}
