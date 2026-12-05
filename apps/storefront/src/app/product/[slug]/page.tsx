import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getReviews, getRelatedProducts, getCategory } from "@/lib/catalog";
import { ProductPurchase } from "@/components/product/product-purchase";
import { ProductCard } from "@/components/product/product-card";
import { Rating } from "@/components/ui/rating";
import { formatINR } from "@/lib/money";
import { Reveal } from "@/components/ui/reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const first = product.variants[0];
  return {
    title: `${product.name} — ${product.subtitle}`,
    description: product.description.split("\n\n")[0],
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${product.name} — Aranya`,
      description: product.subtitle,
      images: [{ url: product.images[0] }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const reviews = getReviews(product.id);
  const related = getRelatedProducts(product, 4);
  const category = getCategory(product.categoryId.replace("cat_", ""));
  const first = product.variants[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images.map((i) => `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}${i}`),
    description: product.description.split("\n\n")[0],
    sku: first?.sku,
    brand: { "@type": "Brand", name: "Aranya" },
    offers: {
      "@type": "Offer",
      url: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/product/${product.slug}`,
      priceCurrency: "INR",
      price: ((first?.price ?? 0) / 100).toFixed(2),
      availability: first && first.available > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating.toFixed(1),
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container-x pb-20 pt-8 md:pb-28">
        <nav className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-ink">Shop</Link>
          <span>/</span>
          {category ? (
            <>
              <Link href={`/category/${category.slug}`} className="hover:text-ink">{category.name}</Link>
              <span>/</span>
            </>
          ) : null}
          <span className="text-ink">{product.name}</span>
        </nav>

        <ProductPurchase product={product} />

        <section className="mt-16 grid gap-10 border-t border-ink/12 pt-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-ink/45">The detail</p>
            <h2 className="display-lg mt-3 text-[clamp(30px,3.6vw,46px)]">
              Grown, poured, <span className="italic text-cobalt">bottled.</span>
            </h2>
            <div className="mt-6 space-y-4 text-[13px] leading-[1.8] text-ink/65">
              {product.description.split("\n\n").map((p) => (
                <p key={p.slice(0, 30)}>{p}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <details open className="border-b border-ink/12">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                <span className="font-display text-[22px]">Ingredients</span>
                <span className="font-mono text-[10px] text-ink/40">+</span>
              </summary>
              <ul className="pb-5 space-y-1.5 text-[13px] text-ink/65">
                {product.ingredients.map((i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-[9px] h-[3px] w-[3px] shrink-0 rounded-full bg-honey" />
                    {i}
                  </li>
                ))}
              </ul>
              <p className="pb-5 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/35">
                Product information is general and is not medical advice.
              </p>
            </details>
            <details className="border-b border-ink/12">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                <span className="font-display text-[22px]">How to use</span>
                <span className="font-mono text-[10px] text-ink/40">+</span>
              </summary>
              <p className="pb-5 text-[13px] leading-[1.8] text-ink/65">{product.usage}</p>
            </details>
            <details className="border-b border-ink/12">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                <span className="font-display text-[22px]">Shipping &amp; returns</span>
                <span className="font-mono text-[10px] text-ink/40">+</span>
              </summary>
              <div className="pb-5 text-[13px] leading-[1.8] text-ink/65">
                <p>
                  Orders dispatch within one working day. Standard shipping is ₹49, complimentary above ₹999.
                  Cash on delivery is available on eligible PIN codes with a ₹49 handling fee.
                </p>
                <p className="mt-2">
                  Unopened products can be returned within 7 days of delivery. See our{" "}
                  <Link href="/returns-policy" className="underline underline-offset-2">returns policy</Link>.
                </p>
              </div>
            </details>
            <details className="border-b border-ink/12">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                <span className="font-display text-[22px]">GST invoice</span>
                <span className="font-mono text-[10px] text-ink/40">+</span>
              </summary>
              <p className="pb-5 text-[13px] leading-[1.8] text-ink/65">
                Every order includes a GST invoice with HSN code {product.hsn}, the applicable CGST/SGST or IGST
                split, and the seller&apos;s GSTIN. Download it from your account after delivery.
              </p>
            </details>
          </div>
        </section>

        <section className="mt-16 border-t border-ink/12 pt-12" aria-labelledby="reviews-heading">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow text-ink/45">Reviews</p>
              <h2 id="reviews-heading" className="display-lg mt-3 text-[clamp(30px,3.6vw,46px)]">
                What people <span className="italic text-cobalt">notice.</span>
              </h2>
              {product.reviewCount > 0 ? (
                <div className="mt-5 flex items-center gap-3">
                  <span className="font-display text-[48px] leading-none">{product.rating.toFixed(1)}</span>
                  <div>
                    <Rating value={product.rating} size={13} />
                    <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40">
                      Based on {product.reviewCount} reviews
                    </p>
                  </div>
                </div>
              ) : null}
              <p className="mt-4 max-w-xs text-[11px] leading-relaxed text-ink/45">
                Reviews are collected from customers after delivery. We publish them as written.
              </p>
            </div>
            <div className="lg:col-span-8">
              {reviews.length === 0 ? (
                <p className="font-display text-[22px] italic text-ink/50">No reviews yet — this one is new.</p>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2">
                  {reviews.map((r) => (
                    <article key={r.id} className="border border-ink/12 bg-cream p-5">
                      <div className="flex items-center justify-between">
                        <Rating value={r.rating} size={10} />
                        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink/35">
                          {new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(new Date(r.createdAt))}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-[19px]">{r.title}</h3>
                      <p className="mt-2 text-[12px] leading-relaxed text-ink/60">{r.body}</p>
                      <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.14em] text-ink/50">{r.authorName}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {related.length ? (
          <section className="mt-16 border-t border-ink/12 pt-12">
            <div className="flex items-end justify-between">
              <h2 className="display-lg text-[clamp(28px,3.4vw,42px)]">You may also <span className="italic text-cobalt">like.</span></h2>
              <Link href="/shop" className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/50 underline underline-offset-4">
                View all
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 60}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </section>
        ) : null}

        <p className="mt-14 border-t border-ink/12 pt-5 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/35">
          Prices shown in INR and inclusive of GST · {formatINR(product.price)} — {formatINR(product.compareAt ?? product.price)}
        </p>
      </div>
    </>
  );
}
