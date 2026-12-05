"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { slug: "", label: "All" },
  { slug: "honey", label: "Honey" },
  { slug: "soap", label: "Soap" },
  { slug: "oils", label: "Oils" },
  { slug: "gifts", label: "Gifts" },
];

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

export function ShopFilters({ total }: { total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const category = params.get("category") ?? "";
  const sort = params.get("sort") ?? "featured";

  function update(next: Record<string, string | null>) {
    const sp = new URLSearchParams(params.toString());
    Object.entries(next).forEach(([k, v]) => {
      if (v) sp.set(k, v);
      else sp.delete(k);
    });
    router.push(`${pathname}${sp.toString() ? `?${sp.toString()}` : ""}`, { scroll: false });
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-ink/12 py-3">
      <div className="flex flex-wrap items-center gap-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.slug}
            onClick={() => update({ category: c.slug || null })}
            className={cn(
              "px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] transition-colors",
              category === c.slug ? "bg-ink text-porcelain" : "text-ink/55 hover:text-ink"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-4">
        <span className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-ink/40 sm:block">
          {total} products
        </span>
        <label className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/55">
          Sort
          <select
            value={sort}
            onChange={(e) => update({ sort: e.target.value })}
            className="border border-ink/20 bg-transparent px-2 py-1.5 text-[10px] uppercase tracking-[0.1em] outline-none"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
