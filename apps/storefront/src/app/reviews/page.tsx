import type { Metadata } from "next";
import { all } from "@/lib/db";
import { Rating } from "@/components/ui/rating";

export const metadata: Metadata = {
  title: "Reviews",
  description: "Verified customer reviews across honey, soap and oils.",
  alternates: { canonical: "/reviews" },
};

export default function ReviewsPage() {
  const reviews = all<{
    id: string;
    author_name: string;
    rating: number;
    title: string;
    body: string;
    created_at: string;
    product_name: string;
  }>(
    `SELECT r.*, p.name AS product_name FROM reviews r JOIN products p ON p.id = r.product_id
     WHERE r.status = 'approved' ORDER BY r.created_at DESC`
  );
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <div className="container-x pb-20 pt-10 md:pb-28">
      <header className="border-b border-ink/15 pb-6">
        <p className="eyebrow text-ink/45">Customer reviews</p>
        <h1 className="display-xl mt-2 text-[clamp(40px,6vw,80px)]">
          In their <span className="italic text-cobalt">words.</span>
        </h1>
        <div className="mt-4 flex items-center gap-3">
          <span className="font-display text-[32px] leading-none">{avg.toFixed(1)}</span>
          <div>
            <Rating value={avg} size={13} />
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40">
              {reviews.length} verified reviews
            </p>
          </div>
        </div>
      </header>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r) => (
          <article key={r.id} className="border border-ink/12 bg-cream p-5">
            <div className="flex items-center justify-between">
              <Rating value={r.rating} size={10} />
              <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink/35">
                {new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(new Date(r.created_at))}
              </span>
            </div>
            <h2 className="mt-3 font-display text-[20px]">{r.title}</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-ink/60">{r.body}</p>
            <div className="mt-4 border-t border-ink/10 pt-3">
              <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/60">{r.author_name}</p>
              <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/35">{r.product_name}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
