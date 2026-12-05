import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCategories } from "@/lib/catalog";
import { Reveal } from "@/components/ui/reveal";

const LAYOUT: Record<string, string> = {
  honey: "md:col-span-7 md:row-span-2 min-h-[320px] md:min-h-0",
  soap: "md:col-span-5 aspect-square md:aspect-auto",
  oils: "md:col-span-5 aspect-square md:aspect-auto",
  gifts: "md:col-span-12 aspect-[16/7] md:aspect-[16/6]",
};

export function CategoryGrid() {
  const categories = getCategories();
  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="categories-heading">
      <div className="section-head">
        <h2 id="categories-heading" className="display-lg text-[clamp(30px,3.6vw,46px)]">
          Shop the collection
        </h2>
        <Link href="/shop" className="section-link">
          Show all
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-12 md:grid-rows-[auto_auto]">
        {categories.map((c, i) => (
          <Reveal key={c.id} delay={i * 60} className={LAYOUT[c.slug] ?? "md:col-span-6 aspect-square"}>
            <Link
              href={`/category/${c.slug}`}
              className="group relative flex h-full min-h-[280px] overflow-hidden rounded-xl bg-tile"
            >
              <Image
                src={c.image}
                alt={`${c.name} — ${c.tagline}`}
                fill
                sizes={c.slug === "honey" ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 41vw, 100vw"}
                className="object-cover transition-all duration-1000 [transition-timing-function:var(--ease-expo)] group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(1,62,33,0.06)_40%,rgba(1,20,11,0.72)_100%)]" />
              <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 transition-all duration-500 group-hover:opacity-100">
                <ArrowUpRight size={15} />
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 md:p-6">
                <div>
                  <p className="font-display text-[clamp(24px,2.6vw,34px)] font-semibold leading-none text-white">
                    {c.name}
                  </p>
                  <p className="mt-2 max-w-[260px] text-[12.5px] leading-relaxed text-white/65">
                    {c.tagline}
                  </p>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
