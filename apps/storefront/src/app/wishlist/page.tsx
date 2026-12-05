import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/auth-server";
import { all } from "@/lib/db";
import { getProductById } from "@/lib/catalog";
import { ProductCard } from "@/components/product/product-card";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false, follow: false } };

export default async function WishlistPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/login?next=/wishlist");

  const rows = all<{ product_id: string }>("SELECT product_id FROM wishlists WHERE customer_id = ? ORDER BY created_at DESC", customer.id);
  const products = rows.map((r) => getProductById(r.product_id)).filter(Boolean);

  return (
    <div className="container-x pb-20 pt-10 md:pb-28">
      <header className="border-b border-ink/15 pb-6">
        <p className="eyebrow text-ink/45">Saved for later</p>
        <h1 className="display-xl mt-2 text-[clamp(40px,6vw,80px)]">
          The <span className="italic text-cobalt">wishlist.</span>
        </h1>
      </header>
      {products.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-display text-[32px] italic">Nothing saved yet.</p>
          <p className="mt-3 text-[13px] text-ink/55">Tap the heart on any product to keep it here.</p>
          <Link href="/shop" className="btn btn-primary mt-6">Explore the collection</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
          {products.map((p) => (p ? <ProductCard key={p.id} product={p} /> : null))}
        </div>
      )}
    </div>
  );
}
