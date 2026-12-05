"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

export function LoginForm({ next }: { next: string }) {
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
        body: JSON.stringify({ email, password, next }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; redirect?: string };
      if (!data.ok) {
        setError(data.error ?? "Could not sign in.");
        return;
      }
      router.push(data.redirect ?? "/account");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Email</span>
        <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
      </label>
      <label className="block">
        <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Password</span>
        <input className="field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
      </label>
      {error ? <p role="alert" className="border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</p> : null}
      <button type="submit" disabled={busy} className="btn btn-primary btn-full">
        {busy ? "Signing in…" : "Sign in"} <ArrowRight size={14} />
      </button>
      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em]">
        <Link href="/forgot-password" className="text-ink/50 underline underline-offset-4 hover:text-ink">Forgot password?</Link>
        <Link href="/register" className="text-ink/50 underline underline-offset-4 hover:text-ink">Create account</Link>
      </div>
      <div className="mt-4 border border-ink/12 bg-cream p-3 font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-ink/45">
        <p className="text-ink/70">Demo access</p>
        <p>Customer — demo@aranya.in / Demo@2026</p>
        <p>Admin — owner@aranya.in / AranyaOwner@2026</p>
      </div>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) {
        setError(data.error ?? "Could not create the account.");
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">First name</span>
          <input className="field" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} autoComplete="given-name" required />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Last name</span>
          <input className="field" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} autoComplete="family-name" required />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Email</span>
        <input className="field" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" required />
      </label>
      <label className="block">
        <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Phone (optional)</span>
        <input className="field" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" />
      </label>
      <label className="block">
        <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Password</span>
        <input className="field" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" required minLength={8} />
        <span className="mt-1 block font-mono text-[8px] text-ink/40">At least 8 characters, with a letter and a number.</span>
      </label>
      {error ? <p role="alert" className="border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</p> : null}
      <button type="submit" disabled={busy} className="btn btn-primary btn-full">
        {busy ? "Creating…" : "Create account"} <ArrowRight size={14} />
      </button>
      <p className="font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-ink/40">
        By creating an account you agree to our terms and privacy policy.
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await fetch("/api/auth/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setBusy(false);
    setDone(true);
  }

  if (done) {
    return (
      <div className="border border-ink/12 bg-cream p-5">
        <p className="font-display text-[24px]">Check your inbox.</p>
        <p className="mt-2 text-[12px] leading-relaxed text-ink/55">
          If an account exists for {email}, a reset link is valid for 30 minutes. Email delivery is not
          configured in this development environment; the link is written to the server log.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">Email</span>
        <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <button type="submit" disabled={busy} className="btn btn-primary btn-full">
        {busy ? "Sending…" : "Send reset link"} <ArrowRight size={14} />
      </button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    setBusy(false);
    if (!data.ok) {
      setError(data.error ?? "Could not reset the password.");
      return;
    }
    router.push("/login?reset=1");
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">New password</span>
        <input className="field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
      </label>
      {error ? <p role="alert" className="border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</p> : null}
      <button type="submit" disabled={busy} className="btn btn-primary btn-full">
        {busy ? "Saving…" : "Set new password"} <ArrowRight size={14} />
      </button>
    </form>
  );
}
