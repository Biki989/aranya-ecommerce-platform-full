import Link from "next/link";
import { getContent, type Faq } from "@/lib/content";

export function FaqSection() {
  const faqs = getContent<Faq[]>("faqs") ?? [];

  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="faq-heading">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="faq-heading" className="display-lg text-[clamp(30px,3.6vw,46px)]">
            Before you ask.
          </h2>
          <p className="mt-5 max-w-xs text-[13.5px] leading-relaxed text-ink/55">
            Shipping, storage, returns and GST — answered plainly. Anything else, write to us.
          </p>
          <Link href="/contact" className="section-link mt-6 inline-block">
            Contact support
          </Link>
        </div>

        <div className="lg:col-span-8">
          {faqs.map((f, i) => (
            <details key={f.q} className="group border-b border-ink/12" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5">
                <span className="flex items-baseline gap-4">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-ink/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-[20px] font-semibold leading-tight md:text-[22px]">{f.q}</span>
                </span>
                <span className="relative block h-4 w-4 shrink-0" aria-hidden="true">
                  <span className="absolute left-0 top-1/2 h-px w-4 bg-ink/50" />
                  <span className="absolute left-1/2 top-0 h-4 w-px bg-ink/50 transition-transform duration-300 group-open:scale-y-0" />
                </span>
              </summary>
              <p className="pb-6 pl-8 pr-10 text-[13.5px] leading-[1.8] text-ink/60 md:pl-9">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
