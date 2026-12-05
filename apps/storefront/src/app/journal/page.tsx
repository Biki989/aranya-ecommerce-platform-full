import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes from the apiary, the studio and the pressing room.",
  alternates: { canonical: "/journal" },
};

const POSTS = [
  {
    slug: "reading-a-honey-label",
    eyebrow: "Field notes · 04 min read",
    title: "How to read a honey label without being fooled.",
    excerpt: "Raw, pure, multiflora, single-origin — the words are loose. Here is what actually tells you what is in the jar.",
    image: "/images/ingredient-honeycomb.webp",
    date: "Nov 2026",
  },
  {
    slug: "why-we-cure-soap",
    eyebrow: "Studio · 03 min read",
    title: "Four weeks on a rack: why cold-process soap needs patience.",
    excerpt: "Saponification finishes after the pour. Curing is where a soft bar becomes a hard, long-lasting one.",
    image: "/images/cat-soap.webp",
    date: "Oct 2026",
  },
  {
    slug: "cold-pressed-explained",
    eyebrow: "Pressing room · 05 min read",
    title: "Cold-pressed is a method, not a marketing word.",
    excerpt: "What happens to an almond or a sunflower seed between the farm and the bottle — and why heat matters.",
    image: "/images/cat-oils.webp",
    date: "Sep 2026",
  },
];

export default function JournalPage() {
  return (
    <div className="container-x pb-20 pt-10 md:pb-28">
      <header className="border-b border-ink/15 pb-6">
        <p className="eyebrow text-ink/45">The journal</p>
        <h1 className="display-xl mt-2 text-[clamp(40px,6vw,80px)]">
          Notes from the <span className="italic text-cobalt">slow work.</span>
        </h1>
      </header>

      <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        {POSTS.map((p) => (
          <Link key={p.slug} href={`/journal/${p.slug}`} className="group block">
            <div className="img-zoom aspect-[4/5] overflow-hidden bg-bone">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt="" className="h-full w-full object-cover" loading="lazy" />
            </div>
            <div className="mt-4 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">
              <span>{p.eyebrow}</span>
              <span>{p.date}</span>
            </div>
            <h2 className="mt-2 font-display text-[26px] leading-tight group-hover:text-cobalt">{p.title}</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-ink/55">{p.excerpt}</p>
            <span className="mt-3 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/60">
              Read the note <ArrowUpRight size={12} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
