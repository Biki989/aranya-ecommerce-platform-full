import type { Metadata } from "next";
import { getProducts, getCategories } from "@/lib/catalog";
import { ProductCard } from "@/components/product/product-card";
import { ShopFilters } from "@/components/product/shop-filters";

export const metadata: Metadata = {
  title: "Shop",
  description: "Raw honey, handmade soap, cold-pressed oils and gift sets. All prices include GST.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const category = sp.category ?? "";
  const sort = (sp.sort as "featured" | "newest" | "price-asc" | "price-desc" | "rating") ?? "featured";
  const products = getProducts({ category: category || undefined, sort });
  const categories = getCategories();

  return (
    <div className="container-x pb-20 pt-10 md:pb-28">
      <header className="pb-8 md:pb-10">
        <p className="eyebrow text-ink/45">The collection</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
          <h1 className="display-xl text-[clamp(44px,7vw,96px)]">
            Everything, <span className="italic text-cobalt">slowly made.</span>
          </h1>
          <p className="max-w-sm pb-2 text-[12px] leading-relaxed text-ink/50">
            Honey from named apiaries, soap poured by hand and oils pressed in small lots. Prices include GST.
          </p>
        </div>
      </header>

      <ShopFilters total={products.length} />

      {products.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-[34px] italic">Nothing in this edit.</p>
          <p className="mt-3 text-[13px] text-ink/55">Try another category or clear the filters.</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      )}
    </div>
  );
}
