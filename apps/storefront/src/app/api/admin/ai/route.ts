import { NextResponse } from "next/server";
import { getDb, all, one } from "@/lib/db";
import { staffFor, deny } from "@/lib/admin-auth";
import { getSetting } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  const staff = await staffFor("content");
  if (!staff) return deny();

  const logs = all<{
    id: number;
    tool: string;
    arguments: string;
    result_summary: string;
    duration_ms: number;
    created_at: string;
  }>("SELECT * FROM ai_tool_logs ORDER BY created_at DESC LIMIT 30");
  const conversations = one<{ n: number }>("SELECT COUNT(*) AS n FROM ai_conversations")?.n ?? 0;
  const messages = one<{ n: number }>("SELECT COUNT(*) AS n FROM ai_messages")?.n ?? 0;

  return NextResponse.json({
    enabled: getSetting("ai_enabled", "1") === "1",
    provider: getSetting("ai_provider", "z-ai"),
    conversations,
    messages,
    logs,
    mode: "z-ai CLI (server-side)",
  });
}
