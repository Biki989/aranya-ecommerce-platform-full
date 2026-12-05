import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentCustomer } from "@/lib/auth-server";
import { getOrder, getShipments } from "@/lib/orders";
import { formatINR } from "@/lib/money";
import { formatDateLong } from "@/lib/utils";
import { ReturnForm } from "@/components/store/return-form";

export const metadata: Metadata = { title: "Order detail", robots: { index: false, follow: false } };

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await getCurrentCustomer();
  const order = getOrder(id);
  if (!customer || !order || order.customer_id !== customer.id) notFound();

  const shipments = getShipments(order.id);
  const shipment = shipments[0];
  const events = shipment ? (JSON.parse(shipment.tracking_events || "[]") as { at: string; status: string; location: string }[]) : [];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-3">
        <div>
          <p className="eyebrow text-ink/45">Order</p>
          <h2 className="mt-1 font-display text-[32px]">{order.number}</h2>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/45">
            Placed {formatDateLong(order.placed_at)} · {order.status} · {order.payment_status}
          </p>
        </div>
        <a
          href={`/api/orders/${order.id}/invoice`}
          className="btn btn-outline btn-sm"
        >
          GST invoice
        </a>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <ul className="divide-y divide-ink/10 border-y border-ink/12">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-[13px]">{item.title}</p>
                  <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/40">
                    {item.variant_title} · ×{item.quantity}
                  </p>
                </div>
                <span className="tnum text-[12px]">{formatINR(item.total_cents)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1.5 font-mono text-[9px] uppercase tracking-[0.1em]">
            <div className="flex justify-between text-ink/55"><span>Subtotal</span><span className="tnum">{formatINR(order.subtotal_cents)}</span></div>
            {order.discount_cents > 0 ? <div className="flex justify-between text-honey-deep"><span>Coupon</span><span className="tnum">−{formatINR(order.discount_cents)}</span></div> : null}
            <div className="flex justify-between text-ink/55"><span>Shipping</span><span className="tnum">{formatINR(order.shipping_cents)}</span></div>
            <div className="flex justify-between border-t border-ink/12 pt-2 text-[12px] text-ink"><span>Total</span><span className="tnum font-semibold">{formatINR(order.total_cents)}</span></div>
          </div>

          {["delivered", "shipped"].includes(order.status) ? (
            <div className="mt-6 border border-ink/12 p-4">
              <p className="font-display text-[20px]">Need to return this order?</p>
              <p className="mt-1 text-[11px] text-ink/50">Unopened products can be returned within 7 days of delivery.</p>
              <div className="mt-3">
                <ReturnForm orderId={order.id} />
              </div>
            </div>
          ) : null}
        </section>

        <aside className="space-y-4 lg:col-span-5">
          <div className="border border-ink/12 bg-cream p-4">
            <p className="eyebrow text-ink/45">Delivery address</p>
            <p className="mt-2 text-[12px] leading-relaxed">
              {order.shippingAddress.name}<br />
              {order.shippingAddress.line1}{order.shippingAddress.line2 ? <><br />{order.shippingAddress.line2}</> : null}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}<br />
              {order.shippingAddress.phone}
            </p>
          </div>

          <div className="border border-ink/12 p-4">
            <p className="eyebrow text-ink/45">Payment</p>
            <p className="mt-2 text-[12px]">
              {order.payment_method === "cod" ? "Cash on delivery" : "Razorpay"} · {order.payment_status}
            </p>
            <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/40">
              {order.payment_method === "cod" ? "Pay the courier on delivery" : "Verified server-side"}
            </p>
          </div>

          <div className="border border-ink/12 p-4">
            <p className="eyebrow text-ink/45">Tracking</p>
            {shipment?.awb_code ? (
              <>
                <p className="mt-2 font-mono text-[10px]">{shipment.courier_name} · {shipment.awb_code}</p>
                <ol className="mt-3 space-y-3 border-l border-ink/15 pl-3">
                  {events.map((e, i) => (
                    <li key={i} className="relative">
                      <span className="absolute -left-[18px] top-1 h-[7px] w-[7px] rounded-full border border-ink bg-porcelain" />
                      <p className="text-[11px]">{e.status}</p>
                      <p className="font-mono text-[7px] uppercase tracking-[0.1em] text-ink/40">{e.location}</p>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="mt-2 text-[12px] text-ink/55">Tracking is assigned once the parcel is picked up.</p>
            )}
          </div>

          <Link href="/account/orders" className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink/50 underline underline-offset-4">
            ← Back to orders
          </Link>
        </aside>
      </div>
    </div>
  );
}
