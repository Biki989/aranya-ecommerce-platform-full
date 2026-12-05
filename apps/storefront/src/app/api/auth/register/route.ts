import { NextResponse } from "next/server";
import { registerCustomer, createSession, setSessionCookie } from "@/lib/auth-server";
import { assertSameOrigin, rateLimit, clientIp, sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`register:${clientIp(request.headers)}`, 8, 3600000)) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const body = (await request.json()) as {
    email?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
  };
  const result = registerCustomer({
    email: sanitizeText(body.email ?? "", 120),
    password: body.password ?? "",
    firstName: sanitizeText(body.firstName ?? "", 60),
    lastName: sanitizeText(body.lastName ?? "", 60),
    phone: sanitizeText(body.phone ?? "", 20),
  });
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: 400 });

  const token = createSession(result.customer.id);
  await setSessionCookie(token);
  return NextResponse.json({ ok: true, redirect: "/account" });
}
