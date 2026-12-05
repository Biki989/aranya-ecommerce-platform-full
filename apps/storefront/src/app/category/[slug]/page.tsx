import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product/product-card";
import { ShopFilters } from "@/components/product/shop-filters";

export const revalidate = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description: category.description || category.tagline,
    alternates: { canonical: `/category/${category.slug}` },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = getCategory(slug);
  if (!category) notFound();
  const sort = (sp.sort as "featured" | "newest" | "price-asc" | "price-desc" | "rating") ?? "featured";
  const products = getProducts({ category: slug, sort });

  return (
    <>
      <section className="relative bg-ink text-porcelain">
        <div className="absolute inset-0">
          <Image src={category.image} alt="" fill priority sizes="100vw" className="object-cover opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
        </div>
        <div className="container-x relative py-20 md:py-28">
          <p className="eyebrow text-honey/80">Category — {String(category.position).padStart(2, "0")}</p>
          <h1 className="display-xl mt-4 text-[clamp(44px,7.5vw,104px)]">{category.name}</h1>
          <p className="mt-4 max-w-lg text-[14px] leading-relaxed text-porcelain/60">
            {category.description || category.tagline}
          </p>
          <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.18em] text-porcelain/45">
            {products.length} products · Prices include GST
          </p>
        </div>
      </section>

      <div className="container-x pb-20 pt-6 md:pb-28">
        <nav className="mb-4 flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-ink">Shop</Link>
          <span>/</span>
          <span className="text-ink">{category.name}</span>
        </nav>

        <ShopFilters total={products.length} />

        {products.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-display text-[34px] italic">Nothing here yet.</p>
            <p className="mt-3 text-[13px] text-ink/55">This category is being restocked. Explore the full collection.</p>
            <Link href="/shop" className="btn btn-primary mt-6">Shop all</Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 2} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
