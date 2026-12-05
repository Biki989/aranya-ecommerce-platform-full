import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCurrentCustomer } from "@/lib/auth-server";
import { redirect } from "next/navigation";
import { getCustomerOrders } from "@/lib/orders";
import { all } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Account", robots: { index: false, follow: false } };

export default async function AccountPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/login?next=/account");
  const orders = getCustomerOrders(customer.id).slice(0, 3);
  const addresses = all<{ id: string; label: string; full_name: string; line1: string; city: string; state: string; pincode: string; is_default: number }>(
    "SELECT * FROM addresses WHERE customer_id = ? ORDER BY is_default DESC",
    customer.id
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <section className="border border-ink/12 bg-cream p-6 lg:col-span-4">
        <p className="eyebrow text-ink/45">Profile</p>
        <h2 className="mt-2 font-display text-[26px]">{customer.firstName} {customer.lastName}</h2>
        <dl className="mt-4 space-y-2 text-[12px]">
          <div className="flex justify-between border-b border-ink/10 pb-2"><dt className="text-ink/45">Email</dt><dd>{customer.email}</dd></div>
          <div className="flex justify-between border-b border-ink/10 pb-2"><dt className="text-ink/45">Phone</dt><dd>{customer.phone || "—"}</dd></div>
          <div className="flex justify-between border-b border-ink/10 pb-2"><dt className="text-ink/45">Member since</dt><dd>{formatDate(customer.createdAt)}</dd></div>
        </dl>
        <p className="mt-5 font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-ink/35">
          Profile editing is available in the merchant admin in this build.
        </p>
      </section>

      <section className="lg:col-span-8">
        <div className="flex items-end justify-between border-b border-ink/15 pb-3">
          <h2 className="font-display text-[26px]">Recent orders</h2>
          <Link href="/account/orders" className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink/50 underline underline-offset-4">
            All orders
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="mt-8 font-display text-[22px] italic text-ink/50">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-ink/10">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/account/orders/${o.id}`} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em]">{o.number}</p>
                    <p className="mt-1 text-[12px] text-ink/55">{formatDate(o.placed_at)} · {o.items.length} items</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="hidden font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45 sm:block">{o.status}</span>
                    <span className="tnum text-[13px] font-semibold">{formatINR(o.total_cents)}</span>
                    <ArrowUpRight size={15} className="text-ink/40" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 flex items-end justify-between border-b border-ink/15 pb-3">
          <h2 className="font-display text-[26px]">Saved addresses</h2>
          <Link href="/account/addresses" className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink/50 underline underline-offset-4">
            Manage
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {addresses.length === 0 ? <p className="font-display text-[20px] italic text-ink/45">No saved addresses.</p> : null}
          {addresses.map((a) => (
            <div key={a.id} className="border border-ink/12 bg-cream p-4 text-[12px] leading-relaxed">
              <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">
                {a.label} {a.is_default ? "· Default" : ""}
              </p>
              <p className="mt-1">{a.full_name}</p>
              <p className="text-ink/55">{a.line1}, {a.city}, {a.state} {a.pincode}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
