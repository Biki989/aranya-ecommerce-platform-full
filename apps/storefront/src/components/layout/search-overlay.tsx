"use client";

import { Search, X, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";

type Result = {
  slug: string;
  name: string;
  subtitle: string;
  image: string;
  price: number;
  category: string;
};

const POPULAR = ["Wild forest honey", "Lavender soap", "Almond oil", "Gift set"];

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => {
      document.body.style.overflow = "";
      window.clearTimeout(t);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    const t = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        if (res.ok) setResults((await res.json()) as Result[]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => window.clearTimeout(t);
  }, [query, open]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[90] flex flex-col bg-porcelain transition-all duration-500 [transition-timing-function:var(--ease-expo)]",
        open ? "visible opacity-100" : "invisible opacity-0"
      )}
      role="dialog"
      aria-modal="true"
      aria-label="Search products"
      aria-hidden={!open}
    >
      <div className="border-b border-ink/12">
        <div className="container-x flex h-[86px] items-center gap-4">
          <Search size={20} strokeWidth={1.5} className="shrink-0 text-ink/50" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search honey, soap, oils…"
            className="h-full flex-1 bg-transparent font-display text-[24px] text-ink outline-none placeholder:text-ink/30 md:text-[32px]"
            aria-label="Search products"
          />
          <button onClick={onClose} className="icon-btn" aria-label="Close search">
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="container-x flex-1 overflow-y-auto py-8">
        {query.trim().length < 2 ? (
          <div>
            <p className="eyebrow text-ink/45">Popular right now</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {POPULAR.map((p) => (
                <button
                  key={p}
                  onClick={() => setQuery(p)}
                  className="border border-ink/15 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/70 transition-colors hover:border-ink hover:text-ink"
                >
                  {p}
                </button>
              ))}
            </div>
            <p className="mt-12 max-w-md font-display text-[26px] leading-tight text-ink/80">
              Raw honey, small-batch soap and cold-pressed oils — searched by ingredient, name or origin.
            </p>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square bg-ink/10" />
                <div className="mt-3 h-3 w-2/3 bg-ink/10" />
              </div>
            ))}
          </div>
        ) : results.length === 0 ? (
          <div>
            <p className="font-display text-[28px] italic">No matches for “{query}”.</p>
            <p className="mt-2 text-[13px] text-ink/55">Try a broader term, or browse the full collection.</p>
            <Link href="/shop" onClick={onClose} className="btn btn-outline btn-sm mt-5">
              Browse all products
            </Link>
          </div>
        ) : (
          <>
            <p className="eyebrow text-ink/45">{results.length} results</p>
            <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
              {results.map((r) => (
                <Link key={r.slug} href={`/product/${r.slug}`} onClick={onClose} className="group">
                  <div className="img-zoom aspect-square overflow-hidden bg-bone">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                  </div>
                  <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/45">{r.category}</p>
                  <p className="mt-1 font-display text-[19px] leading-tight group-hover:underline underline-offset-4">
                    {r.name}
                  </p>
                  <p className="mt-1 tnum text-[12px] text-ink/60">{formatINR(r.price)}</p>
                </Link>
              ))}
            </div>
            <Link
              href={`/search?q=${encodeURIComponent(query)}`}
              onClick={onClose}
              className="mt-10 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink underline underline-offset-4"
            >
              View all results <ArrowUpRight size={13} />
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
