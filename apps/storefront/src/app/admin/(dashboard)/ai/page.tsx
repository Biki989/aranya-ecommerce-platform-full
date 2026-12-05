import type { Metadata } from "next";
import Link from "next/link";
import { all, one } from "@/lib/db";
import { getSetting } from "@/lib/content";

export const metadata: Metadata = { title: "AI assistant", robots: { index: false, follow: false } };

export default function AdminAiPage() {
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
  const enabled = getSetting("ai_enabled", "1") === "1";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Agentic AI</p>
          <h1 className="mt-1 font-display text-[32px]">Assistant</h1>
        </div>
        <span className={`border px-2 py-1 font-mono text-[8px] uppercase tracking-[0.12em] ${enabled ? "border-honey/50 text-honey-deep" : "border-ink/20 text-ink/45"}`}>
          {enabled ? "Enabled" : "Disabled"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Conversations" value={String(conversations)} />
        <Stat label="Messages" value={String(messages)} />
        <Stat label="Tool calls logged" value={String(logs.length)} />
        <Stat label="Provider" value="Z-AI" />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="border border-ink/12 bg-white p-5">
          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Guardrails</p>
          <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-ink/60">
            <li>— Answers are grounded in live catalogue data and approved FAQs.</li>
            <li>— Order access requires an authenticated session and ownership.</li>
            <li>— No health, medical or sustainability claims are generated.</li>
            <li>— Tools are allowlisted; no SQL, shell or arbitrary HTTP access.</li>
            <li>— PII is redacted from tool logs; every call is audited.</li>
            <li>— The site remains fully functional if the provider is unavailable.</li>
            <li>— Cart changes require explicit confirmation in the chat.</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/admin/settings" className="btn btn-outline btn-sm">Open settings</Link>
            <Link href="/admin/content" className="btn btn-outline btn-sm">Edit knowledge content</Link>
          </div>
        </section>

        <section className="border border-ink/12 bg-white p-5">
          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Knowledge sources</p>
          <ul className="mt-3 space-y-2 text-[11px] text-ink/60">
            <li>— Published product descriptions and ingredients</li>
            <li>— Approved FAQs and policies</li>
            <li>— Brand story and ingredient content</li>
            <li>— Live price, stock and order data (server-side)</li>
          </ul>
          <p className="mt-4 border-l-2 border-honey bg-cream px-3 py-2 text-[10px] leading-relaxed text-ink/55">
            Add or correct approved knowledge by editing Content, FAQs and product pages. The assistant reads
            those sources at request time; there is no separate training step.
          </p>
        </section>
      </div>

      <section className="border border-ink/12 bg-white">
        <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Recent tool activity</p>
          <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink/35">Last 30 calls</p>
        </div>
        <table className="table-x">
          <thead><tr><th>Time</th><th>Tool</th><th>Arguments</th><th>Result</th><th className="text-right">ms</th></tr></thead>
          <tbody>
            {logs.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-[11px] text-ink/45">No tool calls yet. Ask the storefront assistant something.</td></tr>
            ) : null}
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="text-[10px] text-ink/45">{new Date(l.created_at).toLocaleString("en-IN")}</td>
                <td className="font-mono text-[9px]">{l.tool}</td>
                <td className="max-w-[220px] truncate font-mono text-[9px] text-ink/50">{l.arguments}</td>
                <td className="max-w-[220px] truncate text-[10px] text-ink/50">{l.result_summary}</td>
                <td className="text-right text-[10px]">{l.duration_ms}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-ink/12 bg-white p-4">
      <p className="font-mono text-[7px] uppercase tracking-[0.16em] text-ink/40">{label}</p>
      <p className="mt-2 font-display text-[26px] leading-none">{value}</p>
    </div>
  );
}
