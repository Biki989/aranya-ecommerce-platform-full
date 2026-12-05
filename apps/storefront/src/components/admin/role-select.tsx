"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const ROLES = ["owner", "admin", "inventory", "orders", "support", "marketing", "customer"];

export function RoleSelect({ customerId, role, canEdit }: { customerId: string; role: string; canEdit: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(role);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function change(next: string) {
    setValue(next);
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId, role: next }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) {
        setValue(role);
        setMessage(data.error ?? "Could not change role.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (!canEdit) {
    return <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink/55">{role}</span>;
  }

  return (
    <div>
      <select
        value={value}
        onChange={(e) => void change(e.target.value)}
        disabled={busy}
        className="h-8 border border-ink/20 bg-white px-2 text-[10px] outline-none focus:border-ink"
        aria-label="Change role"
      >
        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
      {message ? <p className="mt-1 text-[9px] text-red-700">{message}</p> : null}
    </div>
  );
}
