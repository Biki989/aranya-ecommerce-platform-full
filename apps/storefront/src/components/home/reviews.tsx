import { all } from "@/lib/db";
import { Rating } from "@/components/ui/rating";
import { Reveal } from "@/components/ui/reveal";

type ReviewRow = {
  id: string;
  author_name: string;
  rating: number;
  title: string;
  body: string;
  created_at: string;
  product_name: string;
};

export function Reviews() {
  const reviews = all<ReviewRow>(
    `SELECT r.*, p.name AS product_name FROM reviews r
     JOIN products p ON p.id = r.product_id
     WHERE r.status = 'approved' AND r.rating >= 4
     ORDER BY r.created_at DESC LIMIT 6`
  );

  const featured = reviews.slice(0, 3);

  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="reviews-heading">
      <div className="section-head">
        <h2 id="reviews-heading" className="display-lg text-[clamp(30px,3.6vw,46px)]">
          Loved by our customers
        </h2>
        <p className="max-w-xs text-[12px] leading-relaxed text-ink/45">
          Verified reviews · Collected from delivered orders
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {featured.map((r, i) => (
          <Reveal key={r.id} delay={i * 90} as="article" className="flex flex-col rounded-xl bg-cream p-6 md:p-7">
            <div className="flex items-center justify-between">
              <Rating value={r.rating} size={10} />
              <span className="font-display text-[40px] leading-none text-forest/30">“</span>
            </div>
            <h3 className="mt-2 font-display text-[21px] font-semibold leading-snug">{r.title}</h3>
            <p className="mt-3 text-[13px] leading-relaxed text-ink/65">{r.body}</p>
            <div className="mt-auto flex items-center justify-between border-t border-ink/10 pt-4">
              <div>
                <p className="text-[12px] font-semibold">{r.author_name}</p>
                <p className="mt-0.5 text-[11px] text-ink/45">{r.product_name}</p>
              </div>
              <span className="text-[11px] text-ink/35">
                {new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(new Date(r.created_at))}
              </span>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
