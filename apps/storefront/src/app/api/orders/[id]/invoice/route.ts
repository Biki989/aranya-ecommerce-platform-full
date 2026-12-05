import { NextResponse } from "next/server";
import { getOrder, buildInvoice, verifyOrderToken } from "@/lib/orders";
import { getCurrentCustomer } from "@/lib/auth-server";
import { buildInvoicePdf } from "@/lib/pdf";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) return new Response("Order not found", { status: 404 });

  const customer = await getCurrentCustomer();
  const url = new URL(request.url);
  const token = url.searchParams.get("k");
  const authorized = (customer && order.customer_id === customer.id) || verifyOrderToken(order.id, token);
  if (!authorized) return new Response("Not authorized", { status: 403 });

  const invoice = buildInvoice(order.id);
  if (!invoice) return new Response("Invoice not available", { status: 404 });

  const pdf = await buildInvoicePdf(invoice);
  return new NextResponse(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Aranya-invoice-${order.number}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
