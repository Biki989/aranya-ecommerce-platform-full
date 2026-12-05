"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (res.ok) {
      setState("done");
      setEmail("");
    } else {
      setState("error");
    }
  }

  if (state === "done") {
    return <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-honey">You are on the list.</p>;
  }

  return (
    <form onSubmit={submit} className="mt-4 flex max-w-[300px] border-b border-porcelain/25">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email address"
        aria-label="Email address"
        className="h-11 flex-1 bg-transparent text-[12px] text-porcelain outline-none placeholder:text-porcelain/30"
      />
      <button
        type="submit"
        disabled={state === "loading"}
        className="flex w-11 items-center justify-center text-porcelain/60 transition-colors hover:text-honey disabled:opacity-40"
        aria-label="Subscribe"
      >
        <ArrowRight size={16} strokeWidth={1.5} />
      </button>
    </form>
  );
}
