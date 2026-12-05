import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getContent, type StoryContent } from "@/lib/content";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Our story",
  description: "How Aranya began — and why we still keep every batch small.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  { n: "01", title: "Named sources", text: "We buy from beekeepers and growers we know, not anonymous commodity markets. Every batch is traceable to a place and a harvest window." },
  { n: "02", title: "Low intervention", text: "Honey is strained, never heated. Soap is cold-processed and cured for four weeks. Oils are pressed in small lots without solvents." },
  { n: "03", title: "Honest labels", text: "We list what is inside and where it comes from. We do not invent certifications, health benefits or sustainability claims." },
  { n: "04", title: "Small batches", text: "Small runs mean more attention, less waste and a product that still behaves like something made by hand." },
];

export default function AboutPage() {
  const story = getContent<StoryContent>("story");

  return (
    <>
      <section className="container-x pb-12 pt-10 md:pb-16 md:pt-14">
        <p className="eyebrow text-ink/45">Our story</p>
        <h1 className="display-xl mt-3 max-w-4xl text-[clamp(42px,7vw,96px)]">
          The land does the <span className="italic text-cobalt">work.</span>
        </h1>
        <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-ink/55">
          Aranya began with a single estate and a simple refusal: to stop correcting what nature had already got right.
        </p>
      </section>

      <section className="relative h-[52vh] min-h-[360px] overflow-hidden bg-ink md:h-[68vh]">
        <Image src={story?.image ?? "/images/story-apiary.webp"} alt="A forest apiary in morning light" fill sizes="100vw" className="object-cover opacity-85" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
        <div className="absolute bottom-6 left-6 font-mono text-[8px] uppercase tracking-[0.18em] text-porcelain/60 md:bottom-10 md:left-10">
          Western Ghats · Harvest 2026
        </div>
      </section>

      <section className="container-x py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-ink/45">Why we started</p>
            <h2 className="mt-3 font-display text-[32px] leading-tight">Slower, on purpose.</h2>
          </div>
          <div className="space-y-5 text-[14px] leading-[1.85] text-ink/70 lg:col-span-7 lg:col-start-6">
            {(story?.body ?? []).map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
            <p>
              We are a small team based in Pune. The honey comes from forest apiaries, the soap is poured in our
              studio, and the oils are pressed in small lots by partners we visit. When something is not good
              enough, it does not leave the building.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-bone py-16 md:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-5">
            <h2 className="display-lg text-[clamp(30px,4vw,48px)]">What we <span className="italic text-cobalt">hold to.</span></h2>
            <p className="max-w-xs font-mono text-[8px] uppercase leading-relaxed tracking-[0.14em] text-ink/40">
              Four principles, applied to every batch
            </p>
          </div>
          <div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <Reveal key={v.n} delay={i * 80}>
                <p className="font-mono text-[10px] tracking-[0.16em] text-honey-deep">{v.n}</p>
                <h3 className="mt-2 font-display text-[24px]">{v.title}</h3>
                <p className="mt-2 text-[12px] leading-relaxed text-ink/55">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16 md:py-24">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-ink/45">The people</p>
            <h2 className="mt-3 font-display text-[32px]">A small team, a long chain of hands.</h2>
            <p className="mt-4 text-[13px] leading-relaxed text-ink/55">
              Beekeepers in the Ghats, growers in Rajasthan and Maharashtra, and a studio in Pune. We pay for
              quality, not for volume, and we visit the people we buy from.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:col-span-7">
            {[
              ["/images/ingredient-honeycomb.webp", "Honeycomb, harvest 2026"],
              ["/images/ingredient-oats.webp", "Oats, lavender and almond"],
              ["/images/lifestyle-stone.webp", "The studio shelf"],
              ["/images/cat-gifts.webp", "Boxed in Pune"],
            ].map(([src, caption]) => (
              <figure key={src} className="relative aspect-square overflow-hidden bg-bone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={caption} className="h-full w-full object-cover" loading="lazy" />
                <figcaption className="absolute bottom-2 left-2 bg-porcelain/90 px-2 py-1 font-mono text-[7px] uppercase tracking-[0.1em] text-ink/60">
                  {caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x pb-20 md:pb-28">
        <div className="flex flex-col items-start justify-between gap-6 border-t border-ink/15 pt-8 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-[28px]">Read the labels. Ask us anything.</p>
            <p className="mt-1 text-[12px] text-ink/50">We answer every message ourselves, within one working day.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/ingredients" className="btn btn-outline btn-sm">Ingredients</Link>
            <Link href="/contact" className="btn btn-primary btn-sm">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
