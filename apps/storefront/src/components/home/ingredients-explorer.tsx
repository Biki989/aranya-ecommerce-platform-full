"use client";

import { useEffect, useState } from "react";
import type { IngredientsContent } from "@/lib/content";
import { cn } from "@/lib/utils";

export function IngredientsExplorer({ data }: { data: IngredientsContent }) {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => setProgress((p) => (p >= 100 ? 0 : p + 0.5)), 100);
    return () => window.clearInterval(t);
  }, [active]);

  if (!data) return null;
  const tab = data.tabs[active] ?? data.tabs[0];

  return (
    <section className="bg-cream py-16 md:py-24" aria-labelledby="ingredients-heading">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h2 id="ingredients-heading" className="display-lg max-w-md text-[clamp(32px,3.8vw,48px)]">
            {data.title}
          </h2>
          <p className="mt-5 max-w-md text-[14px] leading-relaxed text-ink/60">{data.intro}</p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {data.tabs.map((t, i) => (
              <button
                key={t.id}
                onClick={() => {
                  setActive(i);
                  setProgress(0);
                }}
                className={cn(
                  "rounded-full px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors",
                  active === i
                    ? "bg-lime text-forest"
                    : "bg-white text-ink/55 hover:text-ink"
                )}
                aria-pressed={active === i}
              >
                {t.label}
              </button>
            ))}
          </div>

          <p className="mt-7 max-w-md text-[11px] leading-relaxed text-ink/45">{data.disclaimer}</p>
        </div>

        <div className="lg:col-span-7">
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-tile md:aspect-[5/4]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={tab.id}
              src={tab.image}
              alt={tab.title}
              className="h-full w-full object-cover fade-in"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest/90 via-forest/35 to-transparent p-6 pt-20 md:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-lime">{tab.label}</p>
              <p className="mt-2 max-w-sm font-display text-[26px] font-semibold leading-tight text-white md:text-[30px]">
                {tab.title}
              </p>
              <ul className="mt-3 space-y-1">
                {tab.facts.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-[12px] text-white/70">
                    <span className="h-1 w-1 rounded-full bg-lime" />
                    {f}
                  </li>
                ))}
              </ul>
              <p className="mt-3 max-w-md text-[11.5px] leading-relaxed text-white/60">{tab.text}</p>
            </div>
            <div className="absolute left-0 top-0 h-[3px] w-full bg-white/15">
              <div className="h-full bg-lime transition-[width] duration-100" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
