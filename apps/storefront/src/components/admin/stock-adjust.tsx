"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function StockAdjust({
  variantId,
  stock,
  reserved,
}: {
  variantId: string;
  stock: number;
  reserved: number;
}) {
  const router = useRouter();
  const [delta, setDelta] = useState("");
  const [reason, setReason] = useState("Manual adjustment");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function apply() {
    const value = Number(delta);
    if (!value) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId, delta: value, reason }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) {
        setError(data.error ?? "Could not adjust.");
        return;
      }
      setDelta("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <input
        value={delta}
        onChange={(e) => setDelta(e.target.value)}
        placeholder="+/-"
        inputMode="numeric"
        className="h-8 w-16 border border-ink/20 px-2 text-[11px] outline-none focus:border-ink"
        aria-label="Stock adjustment"
      />
      <button onClick={() => void apply()} disabled={busy || !delta} className="border border-ink/20 px-2 py-1 font-mono text-[7px] uppercase tracking-[0.1em] hover:border-ink disabled:opacity-30">
        Apply
      </button>
      {error ? <span className="text-[9px] text-red-700">{error}</span> : null}
      <span className="font-mono text-[8px] text-ink/35">{reserved} reserved</span>
    </div>
  );
}
