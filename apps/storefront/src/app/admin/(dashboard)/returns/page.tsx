import type { Metadata } from "next";
import Link from "next/link";
import { getReturns } from "@/lib/orders";
import { formatINR } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { ReturnActions } from "@/components/admin/return-actions";

export const metadata: Metadata = { title: "Returns", robots: { index: false, follow: false } };

export default function AdminReturnsPage() {
  const returns = getReturns();

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Aftercare</p>
        <h1 className="mt-1 font-display text-[32px]">Returns &amp; refunds</h1>
      </div>

      <div className="overflow-x-auto border border-ink/12 bg-white">
        <table className="table-x min-w-[760px]">
          <thead>
            <tr><th>Request</th><th>Order</th><th>Reason</th><th>Status</th><th>Refund</th><th>Action</th></tr>
          </thead>
          <tbody>
            {returns.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-[12px] text-ink/45">No return requests.</td></tr>
            ) : null}
            {returns.map((r) => (
              <tr key={r.id}>
                <td className="font-mono text-[10px]">{r.id.slice(-6).toUpperCase()}<span className="ml-2 text-[9px] text-ink/35">{formatDate(r.created_at)}</span></td>
                <td><Link href={`/admin/orders/${r.order_id}`} className="font-mono text-[10px] text-cobalt underline underline-offset-2">View order</Link></td>
                <td className="max-w-[260px] truncate text-[11px] text-ink/60">{r.reason}</td>
                <td><span className="border border-ink/15 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.1em]">{r.status}</span></td>
                <td className="tnum text-[11px]">{r.refund_cents ? formatINR(r.refund_cents) : "—"}</td>
                <td><ReturnActions id={r.id} status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
