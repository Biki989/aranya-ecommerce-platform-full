"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ReturnActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [refund, setRefund] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function act(action: "approve" | "reject") {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action, refundCents: action === "approve" ? Math.round(Number(refund || 0) * 100) : 0 }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      setMessage(data.ok ? "Updated." : data.error ?? "Failed.");
      if (data.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (status === "refunded" || status === "rejected") {
    return <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink/40">{status}</span>;
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink/40">Refund ₹</span>
        <input value={refund} onChange={(e) => setRefund(e.target.value)} inputMode="decimal" className="h-8 w-20 border border-ink/20 px-2 text-[11px] outline-none focus:border-ink" />
      </div>
      <div className="flex gap-2">
        <button onClick={() => void act("approve")} disabled={busy} className="btn btn-primary btn-sm">Approve &amp; restock</button>
        <button onClick={() => void act("reject")} disabled={busy} className="btn btn-outline btn-sm">Reject</button>
      </div>
      {message ? <p className="text-[10px] text-ink/60">{message}</p> : null}
    </div>
  );
}
