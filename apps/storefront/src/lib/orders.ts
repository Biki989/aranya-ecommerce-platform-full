import { createHmac } from "node:crypto";
import { getDb, one, all, transaction, nowIso } from "./db";
import { getSettings } from "./content";
import { getCart, clearCart } from "./cart";
import { priceCart } from "./pricing";
import { splitGst, splitTaxInclusive } from "./money";
import { newId } from "./auth";
import { releaseStaleReservations } from "./jobs";

export type OrderAddress = {
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  stateCode?: string;
  pincode: string;
};

export type OrderItemRow = {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string;
  title: string;
  variant_title: string;
  sku: string;
  hsn_code: string;
  tax_rate_bp: number;
  quantity: number;
  unit_price_cents: number;
  discount_cents: number;
  tax_cents: number;
  total_cents: number;
};

export type OrderRow = {
  id: string;
  number: string;
  customer_id: string | null;
  email: string;
  status: string;
  payment_status: string;
  fulfillment_status: string;
  payment_method: string;
  currency: string;
  subtotal_cents: number;
  discount_cents: number;
  shipping_cents: number;
  tax_cents: number;
  total_cents: number;
  coupon_code: string | null;
  shipping_method: string;
  shipping_address: string;
  billing_address: string;
  place_of_supply: string;
  notes: string;
  placed_at: string;
  confirmed_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  cart_id: string | null;
};

export type Order = Omit<OrderRow, "shipping_address" | "billing_address"> & {
  shippingAddress: OrderAddress;
  billingAddress: OrderAddress;
  items: OrderItemRow[];
};

export function nextOrderNumber(): string {
  const db = getDb();
  const year = new Date().getFullYear();
  const key = `order_sequence_${year}`;
  db.prepare(
    `INSERT INTO settings (key, value) VALUES (?, '1')
     ON CONFLICT(key) DO UPDATE SET value = CAST(CAST(value AS INTEGER) + 1 AS TEXT)`
  ).run(key);
  const row = one<{ value: string }>("SELECT value FROM settings WHERE key = ?", key);
  return `ARY-${year}-${String(Number(row?.value ?? 1)).padStart(6, "0")}`;
}

export type CreateOrderInput = {
  cartId: string;
  customerId: string | null;
  email: string;
  shippingAddress: OrderAddress;
  billingAddress?: OrderAddress;
  shippingMethod: "standard" | "express";
  isCod: boolean;
  notes?: string;
};

export type CreateOrderResult =
  | { ok: true; orderId: string; number: string; total: number }
  | { ok: false; error: string };

export function createOrderFromCart(input: CreateOrderInput): CreateOrderResult {
  try {
    // Release reservations from abandoned checkouts before reserving again.
    releaseStaleReservations(30);
    return transaction(() => {
      const cart = getCart(input.cartId);
      if (!cart || cart.lines.length === 0) {
        return { ok: false, error: "Your cart is empty." } as const;
      }
      const priced = priceCart({
        lines: cart.lines,
        couponCode: cart.coupon?.code ?? null,
        shippingMethod: input.shippingMethod,
        isCod: input.isCod,
      });
      if (priced.total <= 0) return { ok: false, error: "Order total is invalid." } as const;

      // Reserve stock atomically. Any short fall aborts the whole order.
      for (const line of priced.lines) {
        const res = getDb()
          .prepare(
            `UPDATE product_variants SET reserved = reserved + ?
             WHERE id = ? AND stock - reserved >= ?`
          )
          .run(line.qty, line.variantId, line.qty);
        if (res.changes !== 1) {
          return { ok: false, error: `Only ${line.maxQty} of ${line.name} (${line.variantTitle}) are available.` } as const;
        }
      }

      const number = nextOrderNumber();
      const orderId = newId("ord");
      const now = nowIso();
      const address = input.shippingAddress;
      const billing = input.billingAddress ?? input.shippingAddress;

      if (priced.coupon) {
        getDb()
          .prepare("UPDATE coupons SET used_count = used_count + 1 WHERE code = ?")
          .run(priced.coupon.code);
      }

      const status = input.isCod ? "confirmed" : "payment_pending";
      const paymentStatus = input.isCod ? "cod_pending" : "pending";
      const fulfillmentStatus = input.isCod ? "processing" : "unfulfilled";

      getDb()
        .prepare(
          `INSERT INTO orders (id, number, customer_id, email, status, payment_status, fulfillment_status,
            payment_method, currency, subtotal_cents, discount_cents, shipping_cents, tax_cents, total_cents,
            coupon_code, shipping_method, shipping_address, billing_address, place_of_supply, notes,
            placed_at, confirmed_at, cart_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'INR', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          orderId,
          number,
          input.customerId,
          input.email.toLowerCase(),
          status,
          paymentStatus,
          fulfillmentStatus,
          input.isCod ? "cod" : "razorpay",
          priced.subtotal,
          priced.discount,
          priced.shipping,
          priced.tax,
          priced.total,
          priced.coupon?.code ?? null,
          input.shippingMethod,
          JSON.stringify(address),
          JSON.stringify(billing),
          address.state,
          input.notes ?? "",
          now,
          input.isCod ? now : null,
          input.cartId
        );

      const insertItem = getDb().prepare(
        `INSERT INTO order_items (id, order_id, product_id, variant_id, title, variant_title, sku, hsn_code,
          tax_rate_bp, quantity, unit_price_cents, discount_cents, tax_cents, total_cents)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const line of priced.lines) {
        const variant = one<{ product_id: string }>("SELECT product_id FROM product_variants WHERE id = ?", line.variantId);
        const product = variant
          ? one<{ hsn_code: string }>("SELECT hsn_code FROM products WHERE id = ?", variant.product_id)
          : null;
        insertItem.run(
          newId("oi"),
          orderId,
          line.productId,
          line.variantId,
          line.name,
          line.variantTitle,
          line.sku,
          product?.hsn_code ?? "",
          line.taxRateBp,
          line.qty,
          line.unitPrice,
          line.discount,
          line.tax,
          line.total
        );
      }

      getDb()
        .prepare(
          `INSERT INTO payments (id, order_id, provider, method, amount_cents, status, signature_verified, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`
        )
        .run(
          newId("pay"),
          orderId,
          input.isCod ? "cod" : "razorpay",
          input.isCod ? "cod" : "razorpay",
          priced.total,
          input.isCod ? "cod_pending" : "created",
          now,
          now
        );

      return { ok: true, orderId, number, total: priced.total } as const;
    });
  } catch (e) {
    console.error("order creation failed", e);
    return { ok: false, error: "We could not place the order. Please try again." };
  }
}

export function getOrder(orderId: string): Order | null {
  const row = one<OrderRow>("SELECT * FROM orders WHERE id = ?", orderId);
  if (!row) return null;
  return mapOrder(row);
}

export function getOrderByNumber(number: string): Order | null {
  const row = one<OrderRow>("SELECT * FROM orders WHERE number = ?", number);
  if (!row) return null;
  return mapOrder(row);
}

function mapOrder(row: OrderRow): Order {
  const items = all<OrderItemRow>("SELECT * FROM order_items WHERE order_id = ? ORDER BY rowid", row.id);
  return {
    ...row,
    shippingAddress: JSON.parse(row.shipping_address),
    billingAddress: JSON.parse(row.billing_address || row.shipping_address),
    items,
  };
}

export function getCustomerOrders(customerId: string): Order[] {
  return all<OrderRow>(
    "SELECT * FROM orders WHERE customer_id = ? ORDER BY placed_at DESC",
    customerId
  ).map(mapOrder);
}

export function getAllOrders(limit = 200, offset = 0): Order[] {
  return all<OrderRow>(
    "SELECT * FROM orders ORDER BY placed_at DESC LIMIT ? OFFSET ?",
    limit,
    offset
  ).map(mapOrder);
}

export function countOrders(): number {
  return (one<{ n: number }>("SELECT COUNT(*) AS n FROM orders")?.n ?? 0);
}

/**
 * Idempotent confirmation. Called after a verified payment, or immediately for
 * COD. Safe to call again with the same order.
 */
export function confirmOrder(
  orderId: string,
  opts: { providerPaymentId?: string; providerOrderId?: string; method?: string } = {}
): { ok: true; already: boolean } | { ok: false; error: string } {
  return transaction(() => {
    const order = one<OrderRow>("SELECT * FROM orders WHERE id = ?", orderId);
    if (!order) return { ok: false, error: "Order not found." } as const;
    if (["confirmed", "processing", "shipped", "delivered"].includes(order.status)) {
      return { ok: true, already: true } as const;
    }
    if (order.status === "cancelled") {
      return { ok: false, error: "This order was cancelled." } as const;
    }

    const items = all<OrderItemRow>("SELECT * FROM order_items WHERE order_id = ?", orderId);
    for (const item of items) {
      const res = getDb()
        .prepare(
          `UPDATE product_variants SET stock = stock - ?, reserved = reserved - ?
           WHERE id = ? AND reserved >= ?`
        )
        .run(item.quantity, item.quantity, item.variant_id, item.quantity);
      if (res.changes !== 1) {
        return { ok: false, error: "Inventory reservation was lost. Please contact support." } as const;
      }
      getDb()
        .prepare(
          `INSERT INTO inventory_ledger (variant_id, delta, reason, reference, created_at) VALUES (?, ?, 'sale', ?, ?)`
        )
        .run(item.variant_id, -item.quantity, order.number, nowIso());
    }

    const now = nowIso();
    getDb()
      .prepare(
        `UPDATE orders SET status = 'confirmed', payment_status = 'paid', fulfillment_status = 'processing',
         confirmed_at = COALESCE(confirmed_at, ?) WHERE id = ?`
      )
      .run(now, orderId);

    if (opts.providerPaymentId || opts.providerOrderId) {
      getDb()
        .prepare(
          `UPDATE payments SET provider_payment_id = COALESCE(?, provider_payment_id),
             provider_order_id = COALESCE(?, provider_order_id), status = 'captured',
             signature_verified = 1, captured_at = ?, updated_at = ? WHERE order_id = ?`
        )
        .run(opts.providerPaymentId ?? null, opts.providerOrderId ?? null, now, now, orderId);
    }

    // Request a shipment record. The provider call happens asynchronously / on admin action.
    getDb()
      .prepare(
        `INSERT INTO shipments (id, order_id, provider, status, tracking_events, is_cod, created_at, updated_at)
         VALUES (?, ?, 'shiprocket', 'requested', '[]', ?, ?, ?)`
      )
      .run(newId("shp"), orderId, order.payment_method === "cod" ? 1 : 0, now, now);

    // The order now owns its lines; empty the shopping bag.
    if (order.cart_id) clearCart(order.cart_id);

    return { ok: true, already: false } as const;
  });
}

export function cancelOrder(
  orderId: string,
  reason: string,
  actor = "system"
): { ok: true } | { ok: false; error: string } {
  return transaction(() => {
    const order = one<OrderRow>("SELECT * FROM orders WHERE id = ?", orderId);
    if (!order) return { ok: false, error: "Order not found." } as const;
    if (["shipped", "delivered", "cancelled"].includes(order.status)) {
      return { ok: false, error: `Orders that are ${order.status} cannot be cancelled.` } as const;
    }
    const items = all<OrderItemRow>("SELECT * FROM order_items WHERE order_id = ?", orderId);
    const wasPaid = ["paid", "cod_pending"].includes(order.payment_status);
    for (const item of items) {
      if (wasPaid) {
        getDb()
          .prepare(
            `UPDATE product_variants SET stock = stock + ?, reserved = MAX(reserved - ?, 0) WHERE id = ?`
          )
          .run(item.quantity, item.quantity, item.variant_id);
        getDb()
          .prepare(
            `INSERT INTO inventory_ledger (variant_id, delta, reason, reference, created_at) VALUES (?, ?, 'cancellation', ?, ?)`
          )
          .run(item.variant_id, item.quantity, order.number, nowIso());
      } else {
        getDb()
          .prepare("UPDATE product_variants SET reserved = MAX(reserved - ?, 0) WHERE id = ?")
          .run(item.quantity, item.variant_id);
      }
    }
    getDb()
      .prepare(
        `UPDATE orders SET status = 'cancelled', payment_status = ?, fulfillment_status = 'cancelled',
         cancelled_at = ?, cancel_reason = ? WHERE id = ?`
      )
      .run(wasPaid ? "refunded" : "failed", nowIso(), reason, orderId);
    getDb()
      .prepare(
        `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at)
         VALUES (?, '', 'order.cancel', ?, ?, '', ?)`
      )
      .run(actor, orderId, JSON.stringify({ reason }), nowIso());
    return { ok: true } as const;
  });
}

export type Shipment = {
  id: string;
  order_id: string;
  provider: string;
  provider_shipment_id: string | null;
  awb_code: string | null;
  courier_name: string | null;
  status: string;
  tracking_events: string;
  label_url: string;
  is_cod: number;
  created_at: string;
  updated_at: string;
};

export function getShipments(orderId: string): Shipment[] {
  return all<Shipment>("SELECT * FROM shipments WHERE order_id = ? ORDER BY created_at", orderId);
}

export function getShipmentByAwb(awb: string): (Shipment & { order: Order }) | null {
  const s = one<Shipment>("SELECT * FROM shipments WHERE awb_code = ?", awb);
  if (!s) return null;
  const order = getOrder(s.order_id);
  return order ? { ...s, order } : null;
}

export type InvoiceLine = OrderItemRow & {
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
};

export type Invoice = {
  order: Order;
  items: InvoiceLine[];
  seller: {
    name: string;
    legalName: string;
    address: string;
    gstin: string;
    state: string;
  };
  subtotal: number;
  discount: number;
  shipping: number;
  codFee: number;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  tax: number;
  total: number;
  placeOfSupply: string;
};

export function buildInvoice(orderId: string): Invoice | null {
  const order = getOrder(orderId);
  if (!order) return null;
  const settings = getSettings();
  const sellerState = settings.seller_state || "Maharashtra";
  let taxable = 0;
  let cgst = 0;
  let sgst = 0;
  let igst = 0;
  const items = order.items.map((item) => {
    const taxableValue = item.total_cents - item.tax_cents;
    const split = splitGst(item.tax_cents, order.place_of_supply || sellerState, sellerState);
    taxable += taxableValue;
    cgst += split.cgst;
    sgst += split.sgst;
    igst += split.igst;
    return { ...item, taxable: taxableValue, ...split };
  });

  const shippingSplit = splitGst(
    splitTaxInclusive(order.shipping_cents, 1800).tax,
    order.place_of_supply || sellerState,
    sellerState
  );
  cgst += shippingSplit.cgst;
  sgst += shippingSplit.sgst;
  igst += shippingSplit.igst;
  taxable += splitTaxInclusive(order.shipping_cents, 1800).taxable;

  return {
    order,
    items,
    seller: {
      name: settings.seller_name || "Aranya Botanicals Pvt. Ltd.",
      legalName: settings.seller_legal_name || settings.seller_name || "",
      address: settings.seller_address || "",
      gstin: settings.seller_gstin || "",
      state: sellerState,
    },
    subtotal: order.subtotal_cents,
    discount: order.discount_cents,
    shipping: order.shipping_cents,
    codFee: order.payment_method === "cod" ? Number(settings.cod_fee_cents || 4900) : 0,
    taxable,
    cgst,
    sgst,
    igst,
    tax: cgst + sgst + igst,
    total: order.total_cents,
    placeOfSupply: order.place_of_supply || sellerState,
  };
}

export function createReturnRequest(
  orderId: string,
  reason: string,
  customerId: string | null
): { ok: true; id: string } | { ok: false; error: string } {
  const order = getOrder(orderId);
  if (!order) return { ok: false, error: "Order not found." };
  if (customerId && order.customer_id !== customerId) {
    return { ok: false, error: "You do not have access to this order." };
  }
  if (!["delivered", "shipped"].includes(order.status)) {
    return { ok: false, error: "Only delivered orders can be returned." };
  }
  const existing = one<{ id: string }>(
    "SELECT id FROM return_requests WHERE order_id = ? AND status IN ('requested','approved')",
    orderId
  );
  if (existing) return { ok: false, error: "A return is already open for this order." };
  const id = newId("ret");
  getDb()
    .prepare(
      `INSERT INTO return_requests (id, order_id, customer_id, reason, status, items, refund_cents, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'requested', ?, 0, ?, ?)`
    )
    .run(
      id,
      orderId,
      customerId,
      reason.slice(0, 1000),
      JSON.stringify(order.items.map((i) => ({ variantId: i.variant_id, qty: i.quantity }))),
      nowIso(),
      nowIso()
    );
  return { ok: true, id };
}

export function approveReturn(
  requestId: string,
  refundCents: number
): { ok: true } | { ok: false; error: string } {
  return transaction(() => {
    const ret = one<{
      id: string;
      order_id: string;
      status: string;
      items: string;
    }>("SELECT * FROM return_requests WHERE id = ?", requestId);
    if (!ret) return { ok: false, error: "Return request not found." } as const;
    if (ret.status === "refunded") return { ok: true } as const;
    const items = JSON.parse(ret.items) as { variantId: string; qty: number }[];
    for (const item of items) {
      getDb()
        .prepare("UPDATE product_variants SET stock = stock + ? WHERE id = ?")
        .run(item.qty, item.variantId);
      getDb()
        .prepare(
          `INSERT INTO inventory_ledger (variant_id, delta, reason, reference, created_at) VALUES (?, ?, 'return', ?, ?)`
        )
        .run(item.variantId, item.qty, ret.order_id, nowIso());
    }
    getDb()
      .prepare("UPDATE return_requests SET status = 'refunded', refund_cents = ?, updated_at = ? WHERE id = ?")
      .run(refundCents, nowIso(), requestId);
    getDb()
      .prepare(
        "UPDATE orders SET status = 'returned', payment_status = 'refunded', fulfillment_status = 'returned' WHERE id = ?"
      )
      .run(ret.order_id);
    return { ok: true } as const;
  });
}

export function getReturns() {
  return all<{
    id: string;
    order_id: string;
    reason: string;
    status: string;
    refund_cents: number;
    created_at: string;
  }>("SELECT * FROM return_requests ORDER BY created_at DESC");
}


/** Signed, non-guessable link token so guests can view their own order. */
export function orderAccessToken(orderId: string): string {
  const secret = process.env.ORDER_TOKEN_SECRET ?? "aranya-development-order-token";
  return createHmac("sha256", secret).update(orderId).digest("hex").slice(0, 24);
}

export function verifyOrderToken(orderId: string, token: string | null | undefined): boolean {
  if (!token) return false;
  const expected = orderAccessToken(orderId);
  return expected.length === token.length && expected === token;
}
