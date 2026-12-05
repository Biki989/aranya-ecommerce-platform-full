import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/auth-server";
import { answerAssistant } from "@/lib/ai/assistant";
import { assertSameOrigin, rateLimit, clientIp, sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`assistant:${clientIp(request.headers)}`, 20, 60000)) {
    return NextResponse.json({ error: "Too many messages. Please wait a moment." }, { status: 429 });
  }
  const body = (await request.json()) as { message?: string; conversationId?: string | null };
  if (!body.message || typeof body.message !== "string" || body.message.trim().length === 0) {
    return NextResponse.json({ error: "Ask me something about the products." }, { status: 400 });
  }

  const customer = await getCurrentCustomer();
  try {
    const result = await answerAssistant({
      message: sanitizeText(body.message, 800),
      conversationId: body.conversationId ?? null,
      actor: customer ? { id: customer.id, email: customer.email } : null,
      ip: clientIp(request.headers),
    });
    return NextResponse.json(result);
  } catch (e) {
    console.error("assistant failed", e);
    return NextResponse.json({
      reply: "I could not answer that just now. You can keep shopping, or write to care@aranya.in for help.",
      conversationId: body.conversationId ?? null,
    });
  }
}
