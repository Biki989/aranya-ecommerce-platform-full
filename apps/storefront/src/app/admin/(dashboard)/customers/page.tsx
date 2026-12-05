import type { Metadata } from "next";
import { all, one } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Customers", robots: { index: false, follow: false } };

export default function AdminCustomersPage() {
  const customers = all<{
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    role: string;
    created_at: string;
  }>("SELECT * FROM customers ORDER BY created_at DESC");
  const orderCounts = all<{ customer_id: string; n: number; total: number }>(
    "SELECT customer_id, COUNT(*) AS n, SUM(total_cents) AS total FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id"
  );
  const map = new Map(orderCounts.map((o) => [o.customer_id, o]));

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">People</p>
        <h1 className="mt-1 font-display text-[32px]">Customers</h1>
      </div>

      <div className="overflow-x-auto border border-ink/12 bg-white">
        <table className="table-x min-w-[760px]">
          <thead><tr><th>Customer</th><th>Phone</th><th>Role</th><th>Orders</th><th className="text-right">Lifetime</th><th>Joined</th></tr></thead>
          <tbody>
            {customers.map((c) => {
              const stats = map.get(c.id);
              return (
                <tr key={c.id}>
                  <td>
                    <p className="text-[12px]">{c.first_name} {c.last_name}</p>
                    <p className="font-mono text-[8px] text-ink/40">{c.email}</p>
                  </td>
                  <td className="text-[11px] text-ink/55">{c.phone || "—"}</td>
                  <td><span className="border border-ink/15 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.1em]">{c.role}</span></td>
                  <td className="text-[11px]">{stats?.n ?? 0}</td>
                  <td className="text-right tnum text-[11px]">{stats ? formatINR(stats.total) : "—"}</td>
                  <td className="text-[10px] text-ink/45">{formatDate(c.created_at)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
