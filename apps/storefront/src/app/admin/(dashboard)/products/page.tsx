import type { Metadata } from "next";
import Link from "next/link";
import { getAllProducts, getCategories } from "@/lib/catalog";
import { formatINR } from "@/lib/money";

export const metadata: Metadata = { title: "Products", robots: { index: false, follow: false } };

export default function AdminProductsPage() {
  const products = getAllProducts();
  const categories = getCategories();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Catalogue</p>
          <h1 className="mt-1 font-display text-[32px]">Products</h1>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary btn-sm">New product</Link>
      </div>

      <div className="overflow-x-auto border border-ink/12 bg-white">
        <table className="table-x min-w-[820px]">
          <thead>
            <tr><th>Product</th><th>Category</th><th>Variants</th><th>Price</th><th>Stock</th><th>Status</th><th /></tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const stock = p.variants.reduce((s, v) => s + Math.max(0, v.stock - v.reserved), 0);
              const category = categories.find((c) => c.id === p.categoryId);
              return (
                <tr key={p.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.images[0]} alt="" className="h-10 w-8 object-cover" />
                      <div>
                        <p className="text-[12px]">{p.name}</p>
                        <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink/35">{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-[11px] text-ink/55">{category?.name ?? "—"}</td>
                  <td className="text-[11px]">{p.variants.length}</td>
                  <td className="tnum text-[11px]">{formatINR(p.price)}</td>
                  <td className={`tnum text-[11px] ${stock < 10 ? "text-honey-deep" : ""}`}>{stock}</td>
                  <td><span className="border border-ink/15 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.1em]">{p.status}</span></td>
                  <td className="text-right">
                    <Link href={`/admin/products/${p.id}`} className="font-mono text-[8px] uppercase tracking-[0.1em] text-cobalt underline underline-offset-2">
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
