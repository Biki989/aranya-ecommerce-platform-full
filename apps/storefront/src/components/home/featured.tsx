import Link from "next/link";
import { getFeaturedProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";

export function Featured() {
  const products = getFeaturedProducts(4);
  if (!products.length) return null;

  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="featured-heading">
      <div className="section-head">
        <h2 id="featured-heading" className="display-lg text-[clamp(30px,3.6vw,46px)]">
          New in the collection
        </h2>
        <Link href="/shop" className="section-link">
          Show all
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p, i) => (
          <Reveal key={p.id} delay={i * 70}>
            <ProductCard product={p} priority={i < 2} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
