import type { Metadata } from "next";
import { getContent, type IngredientsContent } from "@/lib/content";
import { IngredientsExplorer } from "@/components/home/ingredients-explorer";

export const metadata: Metadata = {
  title: "Ingredients",
  description: "What goes into our honey, soap and cold-pressed oils — and what does not.",
  alternates: { canonical: "/ingredients" },
};

export default function IngredientsPage() {
  const data = getContent<IngredientsContent>("ingredients");

  return (
    <>
      <section className="container-x pb-6 pt-10 md:pt-14">
        <p className="eyebrow text-ink/45">Inside the jar</p>
        <h1 className="display-xl mt-3 max-w-4xl text-[clamp(42px,7vw,96px)]">
          Nothing to <span className="italic text-cobalt">hide.</span>
        </h1>
        <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-ink/55">
          Every material we use is listed on the product page and on the label. We describe sourcing and
          processing plainly, and we do not make health claims we cannot substantiate.
        </p>
      </section>

      {data ? <IngredientsExplorer data={data} /> : null}

      <section className="container-x pb-20 md:pb-28">
        <div className="grid gap-10 border-t border-ink/12 pt-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-ink/45">Sourcing notes</p>
            <h2 className="mt-3 font-display text-[30px] leading-tight">Where each material comes from.</h2>
          </div>
          <div className="lg:col-span-8">
            <table className="table-x">
              <thead>
                <tr><th>Material</th><th>Source</th><th>Processing</th></tr>
              </thead>
              <tbody>
                <tr><td>Wild forest honey</td><td>Named apiaries, Western Ghats</td><td>Strained, unheated, bottled by harvest</td></tr>
                <tr><td>Olive &amp; coconut oil</td><td>Food-grade suppliers, batch-tested</td><td>Saponified cold, cured 4 weeks</td></tr>
                <tr><td>Sweet almond oil</td><td>Cold-pressed in Rajasthan</td><td>Filtered once, bottled in amber glass</td></tr>
                <tr><td>Sunflower oil</td><td>Cold-pressed in Maharashtra</td><td>Unrefined, solvent-free</td></tr>
                <tr><td>Lavender &amp; rose</td><td>Dried botanicals, steam-distilled oils</td><td>Dosed low, added at trace</td></tr>
              </tbody>
            </table>
            <p className="mt-6 max-w-2xl border-l-2 border-honey bg-cream px-4 py-3 text-[11px] leading-relaxed text-ink/55">
              Product information is provided for general purposes and is not medical advice. If you have a
              known allergy, check the full ingredient list before use. Batch documentation is available on request.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
