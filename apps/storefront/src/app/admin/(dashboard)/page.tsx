import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, AlertTriangle, CheckCircle2, Clock, IndianRupee, Package, Repeat, Truck } from "lucide-react";
import { getAdminOverview } from "@/lib/analytics";
import { formatINR } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { RevenueChart, BarList } from "@/components/admin/charts";

export const metadata: Metadata = { title: "Overview", robots: { index: false, follow: false } };

export default function AdminOverviewPage() {
  const data = getAdminOverview();
  const series = getAdminOverview().revenueByDay;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Merchant overview</p>
          <h1 className="mt-1 font-display text-[32px]">Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}.</h1>
        </div>
        <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink/40">
          Live transactional data · {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date())}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Gross revenue" value={formatINR(data.revenue)} sub={`${data.orderCount} orders`} icon={IndianRupee} />
        <Kpi label="Average order" value={formatINR(data.aov)} sub={`${data.units} units sold`} icon={Package} />
        <Kpi label="Repeat customers" value={String(data.repeatCustomers)} sub={`of ${data.customerCount} customers`} icon={Repeat} />
        <Kpi label="Return rate" value={`${data.returnRate}%`} sub={`${formatINR(data.refunds)} refunded`} icon={Truck} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="border border-ink/12 bg-white p-5 xl:col-span-2">
          <div className="flex items-end justify-between">
            <div>
              <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Revenue · last 30 days</p>
              <p className="mt-1 font-display text-[26px]">{formatINR(data.revenue)}</p>
            </div>
            <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink/35">Gross, incl. COD</span>
          </div>
          <div className="mt-4">
            <RevenueChart data={series} />
          </div>
        </section>

        <div className="space-y-4">
          <section className="border border-ink/12 bg-white p-5">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Top products</p>
            <div className="mt-3">
              <BarList items={data.topProducts.map((p) => ({ label: p.name, value: p.qty }))} format={(v) => `${v} sold`} />
            </div>
          </section>
          <section className="border border-ink/12 bg-white p-5">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Revenue by category</p>
            <div className="mt-3">
              <BarList items={data.byCategory.map((c) => ({ label: c.category, value: c.revenue }))} format={(v) => formatINR(v)} />
            </div>
          </section>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="border border-ink/12 bg-white p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Recent orders</p>
            <Link href="/admin/orders" className="font-mono text-[8px] uppercase tracking-[0.12em] text-cobalt underline underline-offset-2">
              All orders
            </Link>
          </div>
          <table className="table-x mt-2">
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Status</th><th className="text-right">Total</th></tr>
            </thead>
            <tbody>
              {data.recent.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-[11px]">{o.number}</td>
                  <td className="max-w-[180px] truncate text-[11px] text-ink/60">{o.email}</td>
                  <td><span className="border border-ink/15 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.1em]">{o.status}</span></td>
                  <td className="text-right tnum">{formatINR(o.total_cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="space-y-4">
          <section className="border border-ink/12 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Reconciliation</p>
              <CheckCircle2 size={13} className="text-ink/30" />
            </div>
            <dl className="mt-3 space-y-2 text-[11px]">
              <div className="flex justify-between"><dt className="text-ink/50">Razorpay captured</dt><dd className="tnum">{formatINR(data.captured)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/50">COD in transit</dt><dd className="tnum">{formatINR(data.codPending)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/50">Refunds issued</dt><dd className="tnum">{formatINR(data.refunds)}</dd></div>
              <div className="flex justify-between border-t border-ink/10 pt-2"><dt className="text-ink/50">Pending payments</dt><dd className="tnum">{data.pendingPayments}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/50">Open support tickets</dt><dd className="tnum">{data.openTickets}</dd></div>
            </dl>
          </section>

          <section className="border border-ink/12 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Low stock</p>
              <AlertTriangle size={13} className="text-honey-deep" />
            </div>
            <ul className="mt-3 space-y-2">
              {data.lowStock.length === 0 ? <li className="text-[11px] text-ink/45">All variants above threshold.</li> : null}
              {data.lowStock.map((v) => (
                <li key={v.name + v.title} className="flex items-center justify-between text-[11px]">
                  <span className="truncate text-ink/65">{v.name} <span className="text-ink/35">· {v.title}</span></span>
                  <span className={`font-mono ${v.available <= 3 ? "text-red-700" : "text-honey-deep"}`}>{v.available} left</span>
                </li>
              ))}
            </ul>
            <Link href="/admin/inventory" className="mt-3 block font-mono text-[8px] uppercase tracking-[0.12em] text-cobalt underline underline-offset-2">
              Manage inventory
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, sub, icon: Icon }: { label: string; value: string; sub: string; icon: typeof IndianRupee }) {
  return (
    <div className="border border-ink/12 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[7px] uppercase tracking-[0.16em] text-ink/40">{label}</p>
        <Icon size={13} className="text-ink/25" />
      </div>
      <p className="mt-2 font-display text-[27px] leading-none tnum">{value}</p>
      <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/35">{sub}</p>
    </div>
  );
}
