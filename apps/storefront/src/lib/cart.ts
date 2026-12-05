import { getDb, one, transaction } from "./db";
import { priceCart, resolveCoupon, type CartPrice } from "./pricing";
import { newId } from "./auth";

export const MAX_LINE_QTY = 10;

export function createCart(customerId: string | null = null): string {
  const id = newId("cart");
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO carts (id, customer_id, email, status, created_at, updated_at) VALUES (?, ?, '', 'active', ?, ?)`
    )
    .run(id, customerId, now, now);
  return id;
}

export function getCart(cartId: string): CartPrice | null {
  const cart = one<{ id: string; coupon_code: string | null; status: string }>(
    "SELECT id, coupon_code, status FROM carts WHERE id = ?",
    cartId
  );
  if (!cart || cart.status !== "active") return null;

  const rows = getDb()
    .prepare(
      `SELECT ci.id AS line_id, ci.quantity, v.id AS variant_id, v.title AS variant_title, v.sku,
              v.stock, v.reserved, v.price_cents, v.weight_g,
              p.id AS product_id, p.slug, p.name, p.images, p.tax_rate_bp, p.status
       FROM cart_items ci
       JOIN product_variants v ON v.id = ci.variant_id
       JOIN products p ON p.id = v.product_id
       WHERE ci.cart_id = ?
       ORDER BY ci.created_at`
    )
    .all(cartId) as Array<{
    line_id: string;
    quantity: number;
    variant_id: string;
    variant_title: string;
    sku: string;
    stock: number;
    reserved: number;
    price_cents: number;
    weight_g: number;
    product_id: string;
    slug: string;
    name: string;
    images: string;
    tax_rate_bp: number;
    status: string;
  }>;

  const lines = rows.map((r) => {
    const images = JSON.parse(r.images) as string[];
    return {
      lineId: r.line_id,
      variantId: r.variant_id,
      productId: r.product_id,
      slug: r.slug,
      name: r.name,
      image: images[0] ?? "/images/placeholder.svg",
      variantTitle: r.variant_title,
      sku: r.sku,
      unitPrice: r.price_cents,
      qty: r.quantity,
      maxQty: Math.min(MAX_LINE_QTY, Math.max(0, r.stock - r.reserved) + r.quantity),
      taxRateBp: r.tax_rate_bp,
      status: r.status,
    };
  });

  return priceCart({ lines, couponCode: cart.coupon_code });
}

export type CartMutationResult =
  | { ok: true; cart: CartPrice; message?: string }
  | { ok: false; error: string };

export function addToCart(
  cartId: string,
  variantId: string,
  qty = 1
): CartMutationResult {
  const quantity = Math.max(1, Math.min(MAX_LINE_QTY, Math.floor(qty)));
  try {
    return transaction(() => {
      const variant = one<{
        id: string;
        stock: number;
        reserved: number;
        price_cents: number;
        product_id: string;
      }>("SELECT id, stock, reserved, price_cents, product_id FROM product_variants WHERE id = ?", variantId);
      if (!variant) return { ok: false, error: "This product option does not exist." } as const;
      const product = one<{ status: string }>("SELECT status FROM products WHERE id = ?", variant.product_id);
      if (!product || product.status !== "published") {
        return { ok: false, error: "This product is not available." } as const;
      }
      const existing = one<{ id: string; quantity: number }>(
        "SELECT id, quantity FROM cart_items WHERE cart_id = ? AND variant_id = ?",
        cartId,
        variantId
      );
      const newQty = (existing?.quantity ?? 0) + quantity;
      const available = variant.stock - variant.reserved;
      if (newQty > available) {
        return {
          ok: false,
          error: available > 0 ? `Only ${available} left in stock.` : "This option is sold out.",
        } as const;
      }
      if (newQty > MAX_LINE_QTY) {
        return { ok: false, error: `You can add up to ${MAX_LINE_QTY} of this item.` } as const;
      }
      const now = new Date().toISOString();
      if (existing) {
        getDb().prepare("UPDATE cart_items SET quantity = ? WHERE id = ?").run(newQty, existing.id);
      } else {
        getDb()
          .prepare(
            `INSERT INTO cart_items (id, cart_id, variant_id, quantity, price_cents, created_at) VALUES (?, ?, ?, ?, ?, ?)`
          )
          .run(newId("ci"), cartId, variantId, newQty, variant.price_cents, now);
      }
      getDb().prepare("UPDATE carts SET updated_at = ? WHERE id = ?").run(now, cartId);
      return { ok: true, cart: getCart(cartId)! } as const;
    });
  } catch {
    return { ok: false, error: "We could not add that item. Please try again." };
  }
}

export function setLineQuantity(cartId: string, lineId: string, qty: number): CartMutationResult {
  try {
    return transaction(() => {
      const line = one<{ id: string; variant_id: string; quantity: number }>(
        "SELECT id, variant_id, quantity FROM cart_items WHERE id = ? AND cart_id = ?",
        lineId,
        cartId
      );
      if (!line) return { ok: false, error: "Item not found." } as const;
      const quantity = Math.max(1, Math.min(MAX_LINE_QTY, Math.floor(qty)));
      const variant = one<{ stock: number; reserved: number }>(
        "SELECT stock, reserved FROM product_variants WHERE id = ?",
        line.variant_id
      );
      if (!variant) return { ok: false, error: "Item not found." } as const;
      if (quantity > variant.stock - variant.reserved) {
        return { ok: false, error: `Only ${Math.max(0, variant.stock - variant.reserved)} left in stock.` } as const;
      }
      getDb().prepare("UPDATE cart_items SET quantity = ? WHERE id = ?").run(quantity, lineId);
      return { ok: true, cart: getCart(cartId)! } as const;
    });
  } catch {
    return { ok: false, error: "We could not update that item." };
  }
}

export function removeLine(cartId: string, lineId: string): CartMutationResult {
  getDb().prepare("DELETE FROM cart_items WHERE id = ? AND cart_id = ?").run(lineId, cartId);
  return { ok: true, cart: getCart(cartId)! };
}

export function applyCoupon(cartId: string, code: string): CartMutationResult {
  const cart = getCart(cartId);
  if (!cart) return { ok: false, error: "Cart not found." };
  const trimmed = code.trim().toUpperCase();
  if (!trimmed) return { ok: false, error: "Enter a code." };
  const coupon = resolveCoupon(trimmed, cart.subtotal);
  if (!coupon) {
    return {
      ok: false,
      error: "This code is not valid for the current cart, or has expired.",
    };
  }
  getDb().prepare("UPDATE carts SET coupon_code = ?, updated_at = ? WHERE id = ?").run(trimmed, new Date().toISOString(), cartId);
  return { ok: true, cart: getCart(cartId)!, message: "Code applied." };
}

export function removeCoupon(cartId: string): CartMutationResult {
  getDb().prepare("UPDATE carts SET coupon_code = NULL, updated_at = ? WHERE id = ?").run(new Date().toISOString(), cartId);
  return { ok: true, cart: getCart(cartId)! };
}

export function clearCart(cartId: string) {
  getDb().prepare("DELETE FROM cart_items WHERE cart_id = ?").run(cartId);
  getDb().prepare("UPDATE carts SET coupon_code = NULL, status = 'converted', updated_at = ? WHERE id = ?").run(new Date().toISOString(), cartId);
}
