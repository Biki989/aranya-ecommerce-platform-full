import { getDb, one } from "@/lib/db";
import { staffFor, deny } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const staff = await staffFor("orders");
  if (!staff) return deny();
  const { id } = await params;

  const shipment = one<{
    id: string;
    order_id: string;
    awb_code: string | null;
    courier_name: string | null;
    is_cod: number;
  }>("SELECT * FROM shipments WHERE id = ?", id);
  if (!shipment?.awb_code) return new Response("No AWB assigned", { status: 404 });

  const order = one<{ number: string; shipping_address: string; total_cents: number; payment_method: string }>(
    "SELECT number, shipping_address, total_cents, payment_method FROM orders WHERE id = ?",
    shipment.order_id
  );
  if (!order) return new Response("Order not found", { status: 404 });
  const address = JSON.parse(order.shipping_address) as { name: string; line1: string; line2?: string; city: string; state: string; pincode: string; phone: string };

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>Shipping label ${shipment.awb_code}</title>
<style>
  @page { size: A6; margin: 8mm; }
  body { font-family: "DejaVu Sans", Arial, sans-serif; color: #17191F; margin: 0; }
  .label { border: 1.5px solid #17191F; padding: 12px; }
  .brand { font-family: Georgia, serif; letter-spacing: 2px; font-size: 20px; }
  .sub { font-size: 7px; letter-spacing: 3px; text-transform: uppercase; color: #5C5F68; }
  .awb { margin-top: 10px; border-top: 1px dashed #17191F; border-bottom: 1px dashed #17191F; padding: 8px 0; font-size: 12px; font-weight: bold; letter-spacing: 1px; }
  .addr { margin-top: 8px; font-size: 11px; line-height: 1.5; }
  .meta { margin-top: 10px; display: flex; justify-content: space-between; font-size: 9px; }
  .bar { margin-top: 10px; height: 38px; background: repeating-linear-gradient(90deg,#17191F 0 2px,#fff 2px 4px,#17191F 4px 7px,#fff 7px 9px); }
  .note { margin-top: 8px; font-size: 8px; color: #5C5F68; }
</style></head>
<body>
  <div class="label">
    <div class="brand">ARANYA</div>
    <div class="sub">The art of nature · Shipping label</div>
    <div class="awb">${shipment.courier_name ?? "Courier"} · ${shipment.awb_code}</div>
    <div class="addr">
      <strong>${escapeHtml(address.name)}</strong><br />
      ${escapeHtml(address.line1)}${address.line2 ? `<br />${escapeHtml(address.line2)}` : ""}<br />
      ${escapeHtml(address.city)}, ${escapeHtml(address.state)} ${escapeHtml(address.pincode)}<br />
      ${escapeHtml(address.phone)}
    </div>
    <div class="meta"><span>Order ${escapeHtml(order.number)}</span><span>${order.payment_method === "cod" ? "COD" : "PREPAID"}</span></div>
    <div class="bar"></div>
    <div class="note">Ship with care. Handle: glass. ${process.env.SHIPROCKET_EMAIL ? "" : "SANDBOX LABEL — no live courier booking."}</div>
  </div>
</body></html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));
}
