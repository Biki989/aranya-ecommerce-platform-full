"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, next: "/admin" }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; redirect?: string; customer?: { role: string } };
      if (!data.ok) {
        setError(data.error ?? "Could not sign in.");
        return;
      }
      if (data.customer && !["owner", "admin", "inventory", "orders", "support", "marketing"].includes(data.customer.role)) {
        setError("This account does not have staff access.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-[#F7F6F2] px-5 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-2">
          <ShieldCheck size={16} className="text-honey-deep" />
          <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-ink/50">Merchant access</p>
        </div>
        <p className="font-display text-[40px] leading-none">ARANYA</p>
        <p className="mt-1 font-mono text-[7px] uppercase tracking-[0.32em] text-ink/35">Operations</p>
        <h1 className="mt-8 font-display text-[28px]">Sign in to manage the store.</h1>

        <form onSubmit={submit} className="mt-6 space-y-3">
          <label className="block">
            <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Email</span>
            <input className="field bg-white" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Password</span>
            <input className="field bg-white" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </label>
          {error ? <p role="alert" className="border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</p> : null}
          <button type="submit" disabled={busy} className="btn btn-primary btn-full">
            {busy ? "Signing in…" : "Sign in"} <ArrowRight size={14} />
          </button>
        </form>

        <div className="mt-5 border border-ink/12 bg-white p-3 font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-ink/40">
          <p className="text-ink/70">Demo staff access</p>
          <p>owner@aranya.in / AranyaOwner@2026</p>
          <p>ops@aranya.in / Ops@2026</p>
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-ink/40">
          Staff accounts are separate from customer accounts. Access is enforced server-side on every admin route.
        </p>
      </div>
    </div>
  );
}
