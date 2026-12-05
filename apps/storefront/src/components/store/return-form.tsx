"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export function ReturnForm({ orderId }: { orderId: string }) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, reason }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (data.ok) setState("done");
      else {
        setState("error");
        setError(data.error ?? "Could not request a return.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (state === "done") {
    return (
      <div className="flex items-center gap-3 border border-honey/40 bg-honey/10 px-4 py-3">
        <Check size={16} className="text-honey-deep" />
        <p className="text-[12px]">Return requested. We will email you pickup instructions within one working day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <textarea
        className="field"
        rows={3}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Tell us what went wrong, or why you are returning the item."
        required
        minLength={5}
      />
      {state === "error" ? <p className="text-[12px] text-red-700">{error}</p> : null}
      <button type="submit" disabled={busy} className="btn btn-outline btn-sm">
        {busy ? "Sending…" : "Request return"}
      </button>
    </form>
  );
}
