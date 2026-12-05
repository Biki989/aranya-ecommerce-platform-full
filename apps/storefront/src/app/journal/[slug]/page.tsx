import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

const POSTS: Record<string, { title: string; eyebrow: string; date: string; image: string; body: string[] }> = {
  "reading-a-honey-label": {
    title: "How to read a honey label without being fooled.",
    eyebrow: "Field notes",
    date: "November 2026",
    image: "/images/ingredient-honeycomb.webp",
    body: [
      "“Raw” has no single legal definition in India. In practice it usually means the honey was not heated above hive temperature after extraction. Ask the brand what temperature their honey reaches, and whether it is strained or filtered.",
      "“Single-origin” should mean the honey comes from one defined area and one harvest window, not a blend of whatever was cheapest that month. A batch code is a good sign: it lets you trace the jar back to a specific harvest.",
      "Crystallisation is not a defect. Raw honey crystallises because it contains pollen and glucose; commercially “clear” honey is often finely filtered and heated to stay liquid for longer. If your honey sets, warm the jar gently in water below 40°C.",
      "Colour and flavour change with the bloom. A jar that looks identical year after year is more likely a standardised blend than a single harvest.",
    ],
  },
  "why-we-cure-soap": {
    title: "Four weeks on a rack: why cold-process soap needs patience.",
    eyebrow: "Studio",
    date: "October 2026",
    image: "/images/cat-soap.webp",
    body: [
      "Cold-process soap is made by combining oils with lye. The chemical reaction — saponification — continues for days after the pour, which is why a fresh bar is soft and mildly alkaline.",
      "Curing lets water evaporate and the reaction finish. The bar becomes harder, lasts longer in the shower, and the pH settles. We cure for four weeks before a bar is allowed to leave the studio.",
      "Because we pour by hand, every bar is slightly different. Swirls, oats and botanicals settle where they want to; that is the material, not a mistake.",
      "Store soap on a draining dish and keep it dry between uses. A bar that dries properly can last twice as long.",
    ],
  },
  "cold-pressed-explained": {
    title: "Cold-pressed is a method, not a marketing word.",
    eyebrow: "Pressing room",
    date: "September 2026",
    image: "/images/cat-oils.webp",
    body: [
      "Cold pressing means the seed or kernel is pressed without added heat. Friction still warms the material, but the temperature stays far below refining temperatures. The result is an oil that keeps more of its original colour, scent and minor compounds.",
      "Refining typically involves heat, solvents and bleaching. It produces a neutral oil with a longer shelf life and a consistent colour — useful at scale, but not what we want for a small-batch bottle.",
      "Cold-pressed oils vary between batches and have a shorter shelf life. Store them away from light and heat, and use them within a few months of opening.",
      "Our almond and sunflower oils are pressed in small lots, filtered once and bottled in amber or dark glass to protect them from light.",
    ],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = POSTS[slug];
  return { title: post?.title ?? "Journal", description: post?.body[0] };
}

export default async function JournalPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = POSTS[slug];
  if (!post) notFound();

  return (
    <article className="container-x pb-20 pt-10 md:pb-28">
      <Link href="/journal" className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/45 hover:text-ink">
        ← Journal
      </Link>
      <header className="mx-auto mt-6 max-w-3xl text-center">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-honey-deep">{post.eyebrow} · {post.date}</p>
        <h1 className="display-lg mt-3 text-[clamp(32px,5vw,58px)]">{post.title}</h1>
      </header>
      <div className="mx-auto mt-8 max-w-4xl overflow-hidden bg-bone">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.image} alt="" className="aspect-[16/9] w-full object-cover" />
      </div>
      <div className="mx-auto mt-8 max-w-2xl space-y-5 text-[14px] leading-[1.9] text-ink/70">
        {post.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
      </div>
      <div className="mx-auto mt-10 max-w-2xl border-t border-ink/12 pt-5">
        <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/35">
          Written by the Aranya studio · Product information is general and not medical advice
        </p>
      </div>
    </article>
  );
}
