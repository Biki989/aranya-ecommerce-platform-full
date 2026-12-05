"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", orderId: "" });
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("busy");
    setError(null);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (data.ok) setState("done");
      else {
        setState("error");
        setError(data.error ?? "Could not send the message.");
      }
    } catch {
      setState("error");
      setError("Something went wrong. Please try again.");
    }
  }

  if (state === "done") {
    return (
      <div className="flex items-start gap-3 border border-honey/40 bg-honey/10 p-5">
        <Check size={18} className="mt-0.5 text-honey-deep" />
        <div>
          <p className="font-display text-[22px]">Message received.</p>
          <p className="mt-1 text-[12px] leading-relaxed text-ink/60">
            We reply to every message within one working day, Monday to Saturday.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Name</span>
          <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Email</span>
          <input className="field" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Subject</span>
        <input className="field" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
      </label>
      <label className="block">
        <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Order number (optional)</span>
        <input className="field" value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })} placeholder="ARY-2026-000104" />
      </label>
      <label className="block">
        <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Message</span>
        <textarea className="field" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
      </label>
      {state === "error" ? <p className="text-[12px] text-red-700">{error}</p> : null}
      <button type="submit" disabled={state === "busy"} className="btn btn-primary">
        {state === "busy" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
