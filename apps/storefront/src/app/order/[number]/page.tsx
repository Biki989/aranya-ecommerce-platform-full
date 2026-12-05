import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Download, Truck, ArrowRight } from "lucide-react";
import { getOrderByNumber, getShipments, verifyOrderToken } from "@/lib/orders";
import { getCurrentCustomer } from "@/lib/auth-server";
import { formatINR } from "@/lib/money";
import { formatDateLong } from "@/lib/utils";
import { CartSync } from "@/components/store/cart-sync";

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false, follow: false },
};

const STATUS_LABEL: Record<string, string> = {
  payment_pending: "Payment pending",
  confirmed: "Confirmed",
  processing: "In production",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
  payment_failed: "Payment failed",
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ k?: string }>;
}) {
  const { number } = await params;
  const { k } = await searchParams;
  const order = getOrderByNumber(number);
  if (!order) notFound();

  const customer = await getCurrentCustomer();
  const authorized = (customer && order.customer_id === customer.id) || verifyOrderToken(order.id, k);
  if (!authorized) notFound();

  const shipments = getShipments(order.id);
  const shipment = shipments[0];
  const events = shipment ? (JSON.parse(shipment.tracking_events || "[]") as { at: string; status: string; location: string }[]) : [];
  const token = k ?? "";

  return (
    <div className="container-x pb-20 pt-10 md:pb-28">
      <CartSync />
      <div className="mx-auto max-w-4xl">
        <div className="border-b border-ink/15 pb-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-honey/20">
            <Check size={20} className="text-honey-deep" />
          </span>
          <p className="eyebrow mt-5 text-ink/45">Order {order.number}</p>
          <h1 className="display-xl mt-3 text-[clamp(38px,6vw,76px)]">
            {order.status === "payment_pending" ? "Payment " : "Thank you, "}
            <span className="italic text-cobalt">{order.status === "payment_pending" ? "pending." : "it is ordered."}</span>
          </h1>
          <p className="mt-4 text-[13px] leading-relaxed text-ink/55">
            {order.status === "payment_pending"
              ? "Your order is reserved while payment completes. You can safely retry from this page."
              : `A confirmation has been sent to ${order.email}. We will notify you when it ships.`}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="border border-ink/15 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em]">
              {STATUS_LABEL[order.status] ?? order.status}
            </span>
            <span className="border border-ink/15 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em]">
              {order.payment_method === "cod" ? "Cash on delivery" : order.payment_status === "paid" ? "Paid" : "Payment pending"}
            </span>
            <span className="border border-ink/15 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em]">
              Placed {formatDateLong(order.placed_at)}
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <section className="border border-ink/12 bg-cream p-5">
            <h2 className="font-display text-[21px]">Items</h2>
            <ul className="mt-3 divide-y divide-ink/10">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <p className="text-[12px]">{item.title}</p>
                    <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/40">
                      {item.variant_title} · ×{item.quantity}
                    </p>
                  </div>
                  <span className="tnum text-[12px] font-semibold">{formatINR(item.total_cents)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1.5 border-t border-ink/12 pt-3 font-mono text-[9px] uppercase tracking-[0.1em]">
              <div className="flex justify-between text-ink/55"><span>Subtotal</span><span className="tnum">{formatINR(order.subtotal_cents)}</span></div>
              {order.discount_cents > 0 ? <div className="flex justify-between text-honey-deep"><span>Coupon</span><span className="tnum">−{formatINR(order.discount_cents)}</span></div> : null}
              <div className="flex justify-between text-ink/55"><span>Shipping</span><span className="tnum">{formatINR(order.shipping_cents)}</span></div>
              <div className="flex justify-between border-t border-ink/10 pt-2 text-[12px] text-ink"><span>Total</span><span className="tnum font-semibold">{formatINR(order.total_cents)}</span></div>
              <p className="pt-1 text-[8px] text-ink/35">Inclusive of GST · CGST/SGST or IGST split on invoice</p>
            </div>
          </section>

          <div className="space-y-6">
            <section className="border border-ink/12 bg-cream p-5">
              <h2 className="font-display text-[21px]">Delivery</h2>
              <p className="mt-3 text-[12px] leading-relaxed text-ink/70">
                {order.shippingAddress.name}
                <br />
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 ? <><br />{order.shippingAddress.line2}</> : null}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}
                <br />
                {order.shippingAddress.phone}
              </p>
              <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/40">
                {order.shipping_method === "express" ? "Express delivery" : "Standard delivery"} · {order.notes ? `Note: ${order.notes}` : "No delivery notes"}
              </p>
            </section>

            <section className="border border-ink/12 p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[21px]">Documents</h2>
                <Download size={15} className="text-ink/40" />
              </div>
              <a
                href={`/api/orders/${order.id}/invoice${token ? `?k=${token}` : ""}`}
                className="mt-3 flex items-center justify-between border border-ink/15 px-4 py-3 text-[12px] transition-colors hover:border-ink"
              >
                GST invoice (PDF)
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink/40">Download</span>
              </a>
            </section>
          </div>
        </div>

        {shipment ? (
          <section className="mt-8 border border-ink/12 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-[21px]"><Truck size={16} /> Tracking</h2>
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink/45">
                {shipment.courier_name ?? "Courier"} · AWB {shipment.awb_code ?? "Pending"}
              </p>
            </div>
            <ol className="mt-5 space-y-0 border-l border-ink/15 pl-5">
              {events.map((e, i) => (
                <li key={`${e.status}-${i}`} className="relative pb-5 last:pb-0">
                  <span className="absolute -left-[26px] top-1 h-[9px] w-[9px] rounded-full border-2 border-ink bg-porcelain" />
                  <p className="text-[12px] font-medium">{e.status}</p>
                  <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/40">
                    {e.location} · {formatDateLong(e.at)}
                  </p>
                </li>
              ))}
              {events.length === 0 ? (
                <li className="relative">
                  <span className="absolute -left-[26px] top-1 h-[9px] w-[9px] rounded-full border-2 border-ink bg-porcelain" />
                  <p className="text-[12px]">Label created — tracking updates appear after pickup.</p>
                </li>
              ) : null}
            </ol>
          </section>
        ) : null}

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn btn-primary">Continue shopping <ArrowRight size={14} /></Link>
          <Link href="/account/orders" className="btn btn-outline">View account orders</Link>
        </div>
      </div>
    </div>
  );
}
