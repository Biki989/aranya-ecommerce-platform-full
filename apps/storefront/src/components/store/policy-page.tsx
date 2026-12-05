import type { Metadata } from "next";
import { getContent } from "@/lib/content";

type Policy = { title: string; updated: string; body: string[] };

export function PolicyPage({ slug, fallbackTitle }: { slug: string; fallbackTitle: string }) {
  const policies = getContent<Record<string, Policy>>("policies") ?? {};
  const policy = policies[slug];
  return (
    <div className="container-x pb-20 pt-10 md:pb-28">
      <div className="grid gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <p className="eyebrow text-ink/45">Legal</p>
          <h1 className="display-lg mt-3 text-[clamp(32px,4.4vw,52px)]">{policy?.title ?? fallbackTitle}</h1>
          <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">
            Last updated {policy?.updated ?? "—"}
          </p>
          <p className="mt-6 max-w-xs text-[11px] leading-relaxed text-ink/45">
            Questions about this policy? Write to care@aranya.in and we will answer within one working day.
          </p>
        </aside>
        <div className="lg:col-span-7 lg:col-start-6">
          <div className="space-y-5 text-[14px] leading-[1.9] text-ink/70">
            {(policy?.body ?? ["This policy is being updated. Please contact care@aranya.in for details."]).map((p) => (
              <p key={p.slice(0, 30)}>{p}</p>
            ))}
          </div>
          <div className="mt-10 border-t border-ink/12 pt-5">
            <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink/35">
              Aranya Botanicals Pvt. Ltd. · Pune, Maharashtra · GSTIN 27AAACA0000A1Z5
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function policyMetadata(title: string, path: string): Metadata {
  return {
    title,
    description: `${title} for Aranya Botanicals.`,
    alternates: { canonical: path },
  };
}
