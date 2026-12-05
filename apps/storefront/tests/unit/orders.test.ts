import { beforeAll, describe, expect, it } from "vitest";
import { getDb, one, all } from "@/lib/db";
import { addToCart, createCart, getCart } from "@/lib/cart";
import { createOrderFromCart, confirmOrder, cancelOrder, nextOrderNumber } from "@/lib/orders";

let cartId: string;
let variantId: string;
let productId: string;

beforeAll(() => {
  const db = getDb();
  productId = "prd_test_stock";
  variantId = "var_test_stock";
  db.prepare(
    `INSERT INTO products (id, slug, name, subtitle, description, category_id, brand, price_cents, compare_at_cents,
      tax_rate_bp, hsn_code, images, ingredients, badges, rating, review_count, status, featured, bestseller, is_new,
      origin, shelf_life, usage, created_at)
     VALUES (?, 'test-stock-product', 'Test Stock Product', '', '', 'cat_honey', 'Aranya', 10000, NULL,
      1800, '', '[]', '[]', '[]', 0, 0, 'published', 0, 0, 0, '', '', '', ?)`
  ).run(productId, new Date().toISOString());
  db.prepare(
    `INSERT INTO product_variants (id, product_id, title, sku, option_name, option_value, price_cents, stock, weight_g, position)
     VALUES (?, ?, '1 unit', 'TEST-STOCK-1', 'Size', '1 unit', 10000, 2, 100, 0)`
  ).run(variantId, productId);
  cartId = createCart(null);
});

describe("inventory and order lifecycle", () => {
  it("prevents adding more than available stock", () => {
    expect(addToCart(cartId, variantId, 1).ok).toBe(true);
    expect(addToCart(cartId, variantId, 1).ok).toBe(true);
    const third = addToCart(cartId, variantId, 1);
    expect(third.ok).toBe(false);
    if (!third.ok) expect(third.error).toMatch(/Only 2 left|sold out/i);
    expect(getCart(cartId)?.lines[0].qty).toBe(2);
  });

  it("reserves stock on order creation and releases on cancellation", () => {
    const result = createOrderFromCart({
      cartId,
      customerId: null,
      email: "test@example.com",
      shippingAddress: {
        name: "Test Buyer",
        phone: "9876543210",
        line1: "1 Test Street",
        city: "Pune",
        state: "Maharashtra",
        stateCode: "MH",
        pincode: "411038",
      },
      shippingMethod: "standard",
      isCod: false,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const reserved = one<{ reserved: number; stock: number }>(
      "SELECT reserved, stock FROM product_variants WHERE id = ?",
      variantId
    );
    expect(reserved?.reserved).toBe(2);
    expect(reserved?.stock).toBe(2);

    const cancel = cancelOrder(result.orderId, "Test cancellation", "test");
    expect(cancel.ok).toBe(true);
    const released = one<{ reserved: number; stock: number }>(
      "SELECT reserved, stock FROM product_variants WHERE id = ?",
      variantId
    );
    expect(released?.reserved).toBe(0);
    expect(released?.stock).toBe(2);
  });

  it("confirms payment idempotently and decrements stock exactly once", () => {
    const cart2 = createCart(null);
    expect(addToCart(cart2, variantId, 2).ok).toBe(true);
    const created = createOrderFromCart({
      cartId: cart2,
      customerId: null,
      email: "test2@example.com",
      shippingAddress: {
        name: "Test Buyer",
        phone: "9876543210",
        line1: "1 Test Street",
        city: "Pune",
        state: "Maharashtra",
        stateCode: "MH",
        pincode: "411038",
      },
      shippingMethod: "standard",
      isCod: false,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const first = confirmOrder(created.orderId, { providerPaymentId: "pay_test_1" });
    const second = confirmOrder(created.orderId, { providerPaymentId: "pay_test_1" });
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (second.ok) expect(second.already).toBe(true);

    const variant = one<{ reserved: number; stock: number }>(
      "SELECT reserved, stock FROM product_variants WHERE id = ?",
      variantId
    );
    expect(variant?.stock).toBe(0);
    expect(variant?.reserved).toBe(0);

    const ledger = all<{ delta: number; reason: string }>(
      "SELECT delta, reason FROM inventory_ledger WHERE variant_id = ? ORDER BY id",
      variantId
    );
    expect(ledger.filter((l) => l.reason === "sale")).toHaveLength(1);
  });

  it("generates unique sequential order numbers", () => {
    const a = nextOrderNumber();
    const b = nextOrderNumber();
    expect(a).not.toBe(b);
    expect(b > a).toBe(true);
  });
});
