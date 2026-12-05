import Image from "next/image";
import Link from "next/link";
import { getContent, type StoryContent } from "@/lib/content";
import { Reveal } from "@/components/ui/reveal";

export function Story() {
  const story = getContent<StoryContent>("story");
  if (!story) return null;

  return (
    <section className="bg-cream py-16 md:py-24" aria-labelledby="story-heading">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <Reveal>
            <h2 id="story-heading" className="display-lg max-w-lg text-[clamp(32px,3.8vw,48px)]">
              {story.title}
            </h2>
            <p className="mt-5 max-w-md text-[14px] leading-[1.8] text-ink/65">{story.body[0]}</p>
          </Reveal>

          <ol className="mt-9 max-w-md">
            {story.steps.map((step, i) => (
              <Reveal key={step.n} delay={i * 80} as="li" className="border-b border-ink/12">
                <div className="grid grid-cols-[44px_1fr] items-baseline gap-3 py-4">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-ink/40">{step.n}</span>
                  <div>
                    <p className="font-display text-[22px] font-semibold leading-snug">{step.title}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink/55">{step.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>

          <Link href="/about" className="section-link mt-7 inline-block">
            Read the full story
          </Link>
        </div>

        <Reveal delay={120}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-tile lg:aspect-[5/4]">
            <Image
              src={story.image}
              alt="A forest apiary in soft morning light"
              fill
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-cover"
            />
          </div>
          <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-ink/50">{story.aside}</p>
        </Reveal>
      </div>
    </section>
  );
}
