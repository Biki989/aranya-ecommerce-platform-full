import type { Metadata } from "next";
import { getCurrentCustomer } from "@/lib/auth-server";
import { redirect } from "next/navigation";
import { all } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Returns", robots: { index: false, follow: false } };

export default async function ReturnsPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/login?next=/account/returns");
  const returns = all<{
    id: string;
    order_id: string;
    reason: string;
    status: string;
    refund_cents: number;
    created_at: string;
  }>("SELECT * FROM return_requests WHERE customer_id = ? ORDER BY created_at DESC", customer.id);

  return (
    <div>
      <div className="border-b border-ink/15 pb-3">
        <h2 className="font-display text-[28px]">Returns &amp; refunds</h2>
        <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40">
          Unopened products within 7 days of delivery
        </p>
      </div>

      {returns.length === 0 ? (
        <div className="py-12 text-center">
          <p className="font-display text-[24px] italic text-ink/50">No return requests.</p>
          <p className="mt-2 text-[12px] text-ink/45">Open a delivered order to request a return.</p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-ink/10">
          {returns.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em]">Request {r.id.slice(-6).toUpperCase()}</p>
                <p className="mt-1 text-[12px] text-ink/55">{r.reason}</p>
                <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/35">
                  {formatDate(r.created_at)} · {r.refund_cents > 0 ? `Refund ${formatINR(r.refund_cents)}` : "Refund pending"}
                </p>
              </div>
              <span className="border border-ink/15 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.12em]">{r.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
