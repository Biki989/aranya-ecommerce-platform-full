import type { Metadata } from "next";
import { getCategories } from "@/lib/catalog";
import { ProductEditor } from "@/components/admin/product-editor";

export const metadata: Metadata = { title: "New product", robots: { index: false, follow: false } };

export default function NewProductPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Catalogue</p>
        <h1 className="mt-1 font-display text-[32px]">New product</h1>
      </div>
      <ProductEditor product={null} categories={getCategories()} />
    </div>
  );
}
