import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder, getShipments, orderAccessToken } from "@/lib/orders";
import { formatINR } from "@/lib/money";
import { formatDateLong } from "@/lib/utils";
import { AdminOrderActions } from "@/components/admin/admin-order-actions";

export const metadata: Metadata = { title: "Order", robots: { index: false, follow: false } };

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) notFound();
  const shipments = getShipments(order.id);
  const shipment = shipments[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Order</p>
          <h1 className="mt-1 font-display text-[32px]">{order.number}</h1>
          <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">
            Placed {formatDateLong(order.placed_at)} · {order.email}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/order/${order.number}?k=${orderAccessToken(order.id)}`} className="btn btn-outline btn-sm">
            Customer view
          </Link>
          <a href={`/api/orders/${order.id}/invoice`} className="btn btn-outline btn-sm">Invoice</a>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="border border-ink/12 bg-white p-5 xl:col-span-2">
          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Items</p>
          <table className="table-x mt-2">
            <thead><tr><th>Product</th><th>Variant</th><th>Qty</th><th className="text-right">Price</th><th className="text-right">Tax</th><th className="text-right">Total</th></tr></thead>
            <tbody>
              {order.items.map((i) => (
                <tr key={i.id}>
                  <td className="text-[12px]">{i.title}</td>
                  <td className="text-[11px] text-ink/55">{i.variant_title}</td>
                  <td className="text-[12px]">{i.quantity}</td>
                  <td className="text-right tnum text-[11px]">{formatINR(i.unit_price_cents)}</td>
                  <td className="text-right tnum text-[11px]">{formatINR(i.tax_cents)}</td>
                  <td className="text-right tnum text-[12px] font-semibold">{formatINR(i.total_cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 ml-auto max-w-xs space-y-1.5 font-mono text-[9px] uppercase tracking-[0.1em]">
            <div className="flex justify-between text-ink/55"><span>Subtotal</span><span className="tnum">{formatINR(order.subtotal_cents)}</span></div>
            {order.discount_cents > 0 ? <div className="flex justify-between text-honey-deep"><span>Discount</span><span className="tnum">−{formatINR(order.discount_cents)}</span></div> : null}
            <div className="flex justify-between text-ink/55"><span>Shipping</span><span className="tnum">{formatINR(order.shipping_cents)}</span></div>
            <div className="flex justify-between border-t border-ink/12 pt-2 text-[12px] text-ink"><span>Total</span><span className="tnum font-semibold">{formatINR(order.total_cents)}</span></div>
          </div>
        </section>

        <div className="space-y-4">
          <section className="border border-ink/12 bg-white p-5">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Customer</p>
            <p className="mt-2 text-[12px] leading-relaxed">
              {order.shippingAddress.name}<br />
              {order.shippingAddress.line1}{order.shippingAddress.line2 ? <><br />{order.shippingAddress.line2}</> : null}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}<br />
              {order.shippingAddress.phone}
            </p>
            <p className="mt-2 text-[11px] text-ink/55">{order.email}</p>
          </section>

          <section className="border border-ink/12 bg-white p-5">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Payment</p>
            <div className="mt-2 space-y-1 text-[11px]">
              <p><span className="text-ink/45">Method:</span> {order.payment_method}</p>
              <p><span className="text-ink/45">Status:</span> {order.payment_status}</p>
              <p><span className="text-ink/45">Place of supply:</span> {order.place_of_supply}</p>
            </div>
          </section>

          <section className="border border-ink/12 bg-white p-5">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Shipment</p>
            {shipment?.awb_code ? (
              <div className="mt-2 space-y-1 text-[11px]">
                <p><span className="text-ink/45">AWB:</span> <span className="font-mono">{shipment.awb_code}</span></p>
                <p><span className="text-ink/45">Courier:</span> {shipment.courier_name}</p>
                <p><span className="text-ink/45">Status:</span> {shipment.status}</p>
                <a href={`/api/admin/shipments/${shipment.id}/label`} className="mt-1 inline-block font-mono text-[8px] uppercase tracking-[0.12em] text-cobalt underline underline-offset-2">
                  Print shipping label
                </a>
              </div>
            ) : (
              <p className="mt-2 text-[11px] text-ink/50">No AWB assigned yet.</p>
            )}
          </section>
        </div>
      </div>

      <section className="border border-ink/12 bg-white p-5">
        <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Actions</p>
        <div className="mt-3">
          <AdminOrderActions orderId={order.id} status={order.status} hasAwb={Boolean(shipment?.awb_code)} />
        </div>
      </section>

      <section className="border border-ink/12 bg-white p-5">
        <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Audit trail</p>
        <p className="mt-2 text-[11px] text-ink/50">
          Every status change, shipment, cancellation and refund is written to the audit log with the staff actor and timestamp.
        </p>
      </section>
    </div>
  );
}
