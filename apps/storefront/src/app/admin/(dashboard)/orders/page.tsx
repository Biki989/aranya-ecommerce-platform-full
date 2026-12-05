import type { Metadata } from "next";
import Link from "next/link";
import { getAllOrders, countOrders } from "@/lib/orders";
import { formatINR } from "@/lib/money";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders", robots: { index: false, follow: false } };

const STATUSES = ["all", "payment_pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned", "payment_failed"];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const status = sp.status ?? "all";
  let orders = getAllOrders(300);
  if (status !== "all") orders = orders.filter((o) => o.status === status);
  if (sp.q) {
    const q = sp.q.toLowerCase();
    orders = orders.filter((o) => o.number.toLowerCase().includes(q) || o.email.toLowerCase().includes(q));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Commerce</p>
          <h1 className="mt-1 font-display text-[32px]">Orders</h1>
        </div>
        <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink/40">{countOrders()} total</p>
      </div>

      <form className="flex flex-wrap gap-2" action="/admin/orders" method="get">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="submit"
            name="status"
            value={s}
            className={`px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.12em] transition-colors ${
              status === s ? "bg-ink text-porcelain" : "border border-ink/15 text-ink/55 hover:border-ink"
            }`}
          >
            {s.replace("_", " ")}
          </button>
        ))}
        <input
          name="q"
          defaultValue={sp.q ?? ""}
          placeholder="Search order or email"
          className="field h-8 w-56 text-[11px]"
          aria-label="Search orders"
        />
      </form>

      <div className="overflow-x-auto border border-ink/12 bg-white">
        <table className="table-x min-w-[780px]">
          <thead>
            <tr>
              <th>Order</th><th>Date</th><th>Customer</th><th>Payment</th><th>Status</th><th className="text-right">Total</th><th />
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr><td colSpan={7} className="py-10 text-center text-[12px] text-ink/45">No orders match this filter.</td></tr>
            ) : null}
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="font-mono text-[11px]">{o.number}</td>
                <td className="text-[11px] text-ink/55">{formatDate(o.placed_at)}</td>
                <td className="max-w-[180px] truncate text-[11px]">{o.email}</td>
                <td className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink/50">{o.payment_method} · {o.payment_status}</td>
                <td><span className="border border-ink/15 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.1em]">{o.status}</span></td>
                <td className="text-right tnum">{formatINR(o.total_cents)}</td>
                <td className="text-right">
                  <Link href={`/admin/orders/${o.id}`} className="font-mono text-[8px] uppercase tracking-[0.1em] text-cobalt underline underline-offset-2">
                    Manage
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
