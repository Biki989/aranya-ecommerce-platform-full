import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getContent, type HeroContent } from "@/lib/content";

export function Hero() {
  const hero =
    getContent<HeroContent>("hero") ?? {
      eyebrow: "Raw · Wild · Unrefined",
      titleTop: "The Art of",
      titleItalic: "Nature",
      subtitle: "Single-origin honey, cold-pressed oils and small-batch soap.",
      primaryCta: { label: "Shop the collection", href: "/shop" },
      secondaryCta: { label: "Explore ingredients", href: "/ingredients" },
      image: "/images/hero-honey.webp",
      stats: [],
    };

  return (
    <section className="bg-forest text-white" aria-label="Featured collection">
      <div className="relative h-[46vh] overflow-hidden md:h-[58vh]">
        <Image
          src={hero.image}
          alt="A jar of raw wild forest honey on dark stone, lit from the side"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-85"
        />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-forest to-transparent" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-forest/60 to-transparent" />
      </div>

      <div className="container-x pb-16 pt-8 text-center md:pb-24 md:pt-10">
        <p className="flex items-center justify-center gap-3 text-[12px] font-medium uppercase tracking-[0.22em] text-lime">
          <span className="h-px w-8 bg-lime/50" />
          {hero.eyebrow}
          <span className="h-px w-8 bg-lime/50" />
        </p>
        <h1 className="display-xl mx-auto mt-5 max-w-4xl text-[clamp(46px,7vw,96px)] text-lime">
          {hero.titleTop} <span className="italic">{hero.titleItalic}</span>
        </h1>
        <p className="mx-auto mt-5 max-w-[520px] text-[14.5px] leading-relaxed text-white/65 md:text-[15.5px]">
          {hero.subtitle}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href={hero.primaryCta.href} className="btn btn-light">
            {hero.primaryCta.label} <ArrowRight size={15} />
          </Link>
          <Link href={hero.secondaryCta.href} className="btn btn-outline text-white/80 hover:text-white">
            {hero.secondaryCta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
