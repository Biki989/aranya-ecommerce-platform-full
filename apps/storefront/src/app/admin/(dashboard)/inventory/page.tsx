import type { Metadata } from "next";
import Link from "next/link";
import { getAllProducts } from "@/lib/catalog";
import { StockAdjust } from "@/components/admin/stock-adjust";

export const metadata: Metadata = { title: "Inventory", robots: { index: false, follow: false } };

export default function AdminInventoryPage() {
  const products = getAllProducts();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Stock</p>
          <h1 className="mt-1 font-display text-[32px]">Inventory</h1>
        </div>
        <p className="max-w-xs font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-ink/35">
          Reserved units are held by unpaid orders and released on cancellation
        </p>
      </div>

      <div className="overflow-x-auto border border-ink/12 bg-white">
        <table className="table-x min-w-[820px]">
          <thead>
            <tr><th>Variant</th><th>SKU</th><th className="text-right">Stock</th><th className="text-right">Reserved</th><th className="text-right">Available</th><th>Adjust</th></tr>
          </thead>
          <tbody>
            {products.flatMap((p) =>
              p.variants.map((v) => (
                <tr key={v.id}>
                  <td>
                    <Link href={`/admin/products/${p.id}`} className="text-[12px] hover:underline">
                      {p.name}
                    </Link>
                    <span className="ml-2 font-mono text-[9px] text-ink/45">{v.title}</span>
                  </td>
                  <td className="font-mono text-[10px] text-ink/55">{v.sku}</td>
                  <td className="text-right tnum text-[11px]">{v.stock}</td>
                  <td className="text-right tnum text-[11px] text-ink/55">{v.reserved}</td>
                  <td className={`text-right tnum text-[11px] font-semibold ${v.available < 10 ? "text-honey-deep" : ""}`}>{v.available}</td>
                  <td><StockAdjust variantId={v.id} stock={v.stock} reserved={v.reserved} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
