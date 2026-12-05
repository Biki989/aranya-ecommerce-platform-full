"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const FIELDS = [
  { key: "seller_name", label: "Seller name", type: "text" },
  { key: "seller_legal_name", label: "Legal name", type: "text" },
  { key: "seller_address", label: "Seller address", type: "textarea" },
  { key: "seller_gstin", label: "GSTIN", type: "text" },
  { key: "seller_state", label: "Seller state", type: "text" },
  { key: "seller_state_code", label: "State code", type: "text" },
  { key: "support_email", label: "Support email", type: "email" },
  { key: "free_shipping_threshold_cents", label: "Free shipping threshold (paise)", type: "number" },
  { key: "shipping_standard_cents", label: "Standard shipping (paise)", type: "number" },
  { key: "shipping_express_cents", label: "Express shipping (paise)", type: "number" },
  { key: "cod_fee_cents", label: "COD handling fee (paise)", type: "number" },
];

export function SettingsForm({ initial }: { initial: Record<string, string> }) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function save(key: string) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value: values[key] ?? "" }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      setMessage(data.ok ? `${key} saved.` : data.error ?? "Could not save.");
      if (data.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {FIELDS.map((f) => (
        <div key={f.key} className="flex flex-wrap items-end gap-2 border border-ink/12 bg-white p-3">
          <label className="min-w-[220px] flex-1">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">{f.label}</span>
            {f.type === "textarea" ? (
              <textarea className="field bg-white" rows={2} value={values[f.key] ?? ""} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />
            ) : (
              <input className="field bg-white" type={f.type} value={values[f.key] ?? ""} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />
            )}
          </label>
          <button onClick={() => void save(f.key)} disabled={busy} className="btn btn-outline btn-sm">Save</button>
        </div>
      ))}
      {message ? <p className="border border-ink/15 bg-white px-3 py-2 text-[11px]">{message}</p> : null}
      <p className="max-w-xl font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-ink/35">
        GSTIN, HSN classifications and invoice format must be reviewed by the seller&apos;s accountant before going live.
        Amounts are stored in paise.
      </p>
    </div>
  );
}
