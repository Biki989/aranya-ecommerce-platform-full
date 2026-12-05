import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentCustomer } from "@/lib/auth-server";
import { redirect } from "next/navigation";
import { getCustomerOrders } from "@/lib/orders";
import { formatINR } from "@/lib/money";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders", robots: { index: false, follow: false } };

export default async function OrdersPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/login?next=/account/orders");
  const orders = getCustomerOrders(customer.id);

  return (
    <div>
      <div className="flex items-end justify-between border-b border-ink/15 pb-3">
        <h2 className="font-display text-[28px]">Order history</h2>
        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40">{orders.length} orders</p>
      </div>

      {orders.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-display text-[26px] italic">No orders yet.</p>
          <Link href="/shop" className="btn btn-primary mt-6">Shop the collection</Link>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="table-x min-w-[640px]">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Items</th>
                <th>Status</th>
                <th className="text-right">Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-[11px]">{o.number}</td>
                  <td>{formatDate(o.placed_at)}</td>
                  <td>{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                  <td>
                    <span className="border border-ink/15 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.12em]">{o.status}</span>
                  </td>
                  <td className="text-right tnum font-semibold">{formatINR(o.total_cents)}</td>
                  <td className="text-right">
                    <Link href={`/account/orders/${o.id}`} className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink/50 underline underline-offset-4">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
