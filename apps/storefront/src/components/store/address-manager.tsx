"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Plus, Trash2 } from "lucide-react";
import { INDIAN_STATES } from "@/lib/india";

type Address = {
  id: string;
  label: string;
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  is_default: number;
};

export function AddressManager() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const empty = { label: "Home", fullName: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "" };
  const [form, setForm] = useState(empty);

  async function load() {
    const res = await fetch("/api/addresses", { cache: "no-store" });
    if (res.ok) setAddresses(((await res.json()) as { addresses: Address[] }).addresses);
  }

  useEffect(() => {
    void load();
  }, []);

  async function mutate(body: Record<string, unknown>) {
    setBusy(true);
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    setBusy(false);
    if (!data.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }
    setError(null);
    setAdding(false);
    setForm(empty);
    await load();
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-end justify-between border-b border-ink/15 pb-3">
        <h2 className="font-display text-[28px]">Saved addresses</h2>
        <button onClick={() => setAdding((a) => !a)} className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/60 hover:text-ink">
          <Plus size={13} /> Add address
        </button>
      </div>

      {addresses.length === 0 && !adding ? (
        <p className="mt-8 font-display text-[22px] italic text-ink/50">No saved addresses yet.</p>
      ) : null}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {addresses.map((a) => (
          <div key={a.id} className="border border-ink/12 bg-cream p-4">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">
                {a.label} {a.is_default ? "· Default" : ""}
              </p>
              <button
                onClick={() => void mutate({ action: "delete", id: a.id })}
                className="text-ink/35 transition-colors hover:text-ink"
                aria-label="Delete address"
              >
                <Trash2 size={13} />
              </button>
            </div>
            <p className="mt-1 text-[12px]">{a.full_name}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink/55">
              {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pincode}
            </p>
            {!a.is_default ? (
              <button
                onClick={() => void mutate({ action: "default", id: a.id })}
                className="mt-2 font-mono text-[8px] uppercase tracking-[0.12em] text-cobalt underline underline-offset-2"
              >
                Make default
              </button>
            ) : (
              <p className="mt-2 flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.12em] text-honey-deep">
                <Check size={10} /> Default
              </p>
            )}
          </div>
        ))}
      </div>

      {adding ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void mutate({ action: "add", ...form });
          }}
          className="mt-6 grid gap-3 border border-ink/12 bg-cream p-5 sm:grid-cols-2"
        >
          <label className="block">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Label</span>
            <input className="field h-11 text-[12px]" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Full name</span>
            <input className="field h-11 text-[12px]" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Phone</span>
            <input className="field h-11 text-[12px]" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">PIN code</span>
            <input className="field h-11 text-[12px]" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })} required />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Address line 1</span>
            <input className="field h-11 text-[12px]" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} required />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Address line 2</span>
            <input className="field h-11 text-[12px]" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">City</span>
            <input className="field h-11 text-[12px]" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">State</span>
            <select className="field h-11 text-[12px]" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required>
              <option value="">Select</option>
              {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          {error ? <p className="sm:col-span-2 text-[12px] text-red-700">{error}</p> : null}
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" disabled={busy} className="btn btn-primary btn-sm">Save address</button>
            <button type="button" onClick={() => setAdding(false)} className="btn btn-outline btn-sm">Cancel</button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
