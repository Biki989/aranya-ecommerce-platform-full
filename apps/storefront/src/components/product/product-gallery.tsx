"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : ["/images/placeholder.svg"];
  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden bg-bone">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={list[active]}
          src={list[active]}
          alt={`${name} — view ${active + 1}`}
          className="h-full w-full object-cover fade-in"
        />
        <span className="absolute bottom-3 right-3 bg-porcelain/90 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-ink/60">
          {String(active + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
        </span>
      </div>
      {list.length > 1 ? (
        <div className="mt-3 flex gap-2">
          {list.map((src, i) => (
            <button
              key={src + i}
              onClick={() => setActive(i)}
              className={cn(
                "relative aspect-square w-[72px] overflow-hidden border transition-colors",
                i === active ? "border-ink" : "border-transparent opacity-60 hover:opacity-100"
              )}
              aria-label={`View image ${i + 1}`}
              aria-pressed={i === active}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
