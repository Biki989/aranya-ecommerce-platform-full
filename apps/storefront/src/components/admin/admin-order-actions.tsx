"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";

export function AdminOrderActions({ orderId, status, hasAwb }: { orderId: string; status: string; hasAwb: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function act(action: string, extra: Record<string, unknown> = {}) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...extra }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; awb?: string; sandbox?: boolean };
      setMessage(
        data.ok
          ? { ok: true, text: action === "ship" ? `Shipment created${data.awb ? ` · AWB ${data.awb}` : ""}${data.sandbox ? " (sandbox)" : ""}` : "Updated." }
          : { ok: false, text: data.error ?? "Action failed." }
      );
      if (data.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {message ? (
        <p className={`flex items-center gap-2 border px-3 py-2 text-[11px] ${message.ok ? "border-honey/40 bg-honey/10 text-ink" : "border-red-200 bg-red-50 text-red-700"}`}>
          {message.ok ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
          {message.text}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {!hasAwb && ["confirmed", "processing"].includes(status) ? (
          <button onClick={() => void act("ship")} disabled={busy} className="btn btn-primary btn-sm">Create shipment</button>
        ) : null}
        {hasAwb && status === "confirmed" ? (
          <button onClick={() => void act("status", { status: "processing" })} disabled={busy} className="btn btn-outline btn-sm">Mark processing</button>
        ) : null}
        {["confirmed", "processing"].includes(status) ? (
          <button onClick={() => void act("status", { status: "shipped" })} disabled={busy} className="btn btn-outline btn-sm">Mark shipped</button>
        ) : null}
        {["processing", "shipped"].includes(status) ? (
          <button onClick={() => void act("status", { status: "delivered" })} disabled={busy} className="btn btn-outline btn-sm">Mark delivered</button>
        ) : null}
        {["confirmed", "processing"].includes(status) ? (
          <button
            onClick={() => {
              const reason = window.prompt("Reason for cancellation (visible in the audit log):");
              if (reason) void act("cancel", { reason });
            }}
            disabled={busy}
            className="btn btn-outline btn-sm"
          >
            Cancel order
          </button>
        ) : null}
      </div>
      <p className="font-mono text-[7px] uppercase tracking-[0.12em] text-ink/35">
        Shipment creation is idempotent. Refunds and cancellations are recorded in the audit log.
      </p>
    </div>
  );
}
