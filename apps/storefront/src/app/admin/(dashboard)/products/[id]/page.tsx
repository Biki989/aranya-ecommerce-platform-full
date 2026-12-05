import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductById, getCategories } from "@/lib/catalog";
import { ProductEditor } from "@/components/admin/product-editor";

export const metadata: Metadata = { title: "Edit product", robots: { index: false, follow: false } };

export default async function AdminProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) notFound();
  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Catalogue · {product.slug}</p>
        <h1 className="mt-1 font-display text-[32px]">{product.name}</h1>
      </div>
      <ProductEditor product={product} categories={getCategories()} />
    </div>
  );
}
