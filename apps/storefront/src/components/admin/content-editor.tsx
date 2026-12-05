"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ContentEditor({
  initialHero,
  initialFaqs,
  announcement,
}: {
  initialHero: unknown;
  initialFaqs: unknown;
  announcement: string;
}) {
  const router = useRouter();
  const [heroText, setHeroText] = useState(JSON.stringify(initialHero, null, 2));
  const [faqText, setFaqText] = useState(JSON.stringify(initialFaqs, null, 2));
  const [announcementValue, setAnnouncementValue] = useState(announcement);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function save(key: string, text: string) {
    setBusy(true);
    setMessage(null);
    try {
      let value: unknown;
      try {
        value = JSON.parse(text);
      } catch {
        setMessage("The content is not valid JSON.");
        return;
      }
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      setMessage(data.ok ? `${key} saved.` : data.error ?? "Could not save.");
      if (data.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function saveAnnouncement() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "announcement", value: announcementValue }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      setMessage(data.ok ? "Announcement saved." : data.error ?? "Could not save.");
      if (data.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="border border-ink/12 bg-white p-5">
        <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Announcement bar</p>
        <div className="mt-3 flex gap-2">
          <input className="field bg-white" value={announcementValue} onChange={(e) => setAnnouncementValue(e.target.value)} />
          <button onClick={() => void saveAnnouncement()} disabled={busy} className="btn btn-primary btn-sm">Save</button>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="border border-ink/12 bg-white p-5">
          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Homepage hero · JSON</p>
          <p className="mt-1 text-[10px] text-ink/45">Eyebrow, headline, subtitle, CTAs, image path and stats.</p>
          <textarea
            className="field mt-3 bg-white font-mono text-[11px]"
            rows={18}
            value={heroText}
            onChange={(e) => setHeroText(e.target.value)}
            spellCheck={false}
          />
          <button onClick={() => void save("hero", heroText)} disabled={busy} className="btn btn-primary btn-sm mt-3">Save hero</button>
        </section>

        <section className="border border-ink/12 bg-white p-5">
          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">FAQs · JSON array</p>
          <p className="mt-1 text-[10px] text-ink/45">Array of {"{ \"q\": string, \"a\": string }"} objects.</p>
          <textarea
            className="field mt-3 bg-white font-mono text-[11px]"
            rows={18}
            value={faqText}
            onChange={(e) => setFaqText(e.target.value)}
            spellCheck={false}
          />
          <button onClick={() => void save("faqs", faqText)} disabled={busy} className="btn btn-primary btn-sm mt-3">Save FAQs</button>
        </section>
      </div>

      {message ? <p className="border border-ink/15 bg-white px-3 py-2 text-[11px]">{message}</p> : null}
      <p className="font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-ink/35">
        Content changes are versioned in the audit log. Product descriptions and ingredients are edited under Products.
      </p>
    </div>
  );
}
