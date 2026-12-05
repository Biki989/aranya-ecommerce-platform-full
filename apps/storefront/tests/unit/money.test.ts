import { describe, expect, it } from "vitest";
import { splitTaxInclusive, allocateProportionally, splitGst, formatINR } from "@/lib/money";
import { priceCart } from "@/lib/pricing";
import { getSettings } from "@/lib/content";

describe("money arithmetic", () => {
  it("splits tax-inclusive amounts without floats", () => {
    expect(splitTaxInclusive(11800, 1800)).toEqual({ taxable: 10000, tax: 1800 });
    expect(splitTaxInclusive(54900, 500)).toEqual({ taxable: 52286, tax: 2614 });
    expect(splitTaxInclusive(1000, 0)).toEqual({ taxable: 1000, tax: 0 });
  });

  it("allocates discounts proportionally and exactly", () => {
    const amounts = [33333, 33333, 33334];
    const allocation = allocateProportionally(amounts, 10000);
    expect(allocation.reduce((a, b) => a + b, 0)).toBe(10000);
    allocation.forEach((value, i) => expect(value).toBeLessThanOrEqual(amounts[i]));
  });

  it("splits GST by place of supply", () => {
    expect(splitGst(1800, "Karnataka", "Maharashtra")).toEqual({ cgst: 0, sgst: 0, igst: 1800 });
    expect(splitGst(1800, "Maharashtra", "Maharashtra")).toEqual({ cgst: 900, sgst: 900, igst: 0 });
    expect(splitGst(1801, "Maharashtra", "Maharashtra")).toEqual({ cgst: 900, sgst: 901, igst: 0 });
  });

  it("formats INR without floating point drift", () => {
    expect(formatINR(54900)).toBe("₹549");
    expect(formatINR(199900)).toContain("1,999");
    expect(formatINR(2614, { decimals: true })).toContain("26.14");
  });
});

describe("cart pricing", () => {
  it("prices lines, coupon, shipping and tax together", () => {
    const cart = priceCart({
      lines: [
        {
          lineId: "l1",
          variantId: "v1",
          productId: "p1",
          slug: "a",
          name: "A",
          image: "/x",
          variantTitle: "1",
          sku: "A",
          unitPrice: 54900,
          qty: 2,
          maxQty: 5,
          taxRateBp: 500,
        },
      ],
      couponCode: null,
    });
    expect(cart.subtotal).toBe(109800);
    expect(cart.discount).toBe(0);
    expect(cart.shipping).toBe(0); // above the free-shipping threshold
    expect(cart.total).toBe(109800);
    expect(cart.lines[0].tax).toBe(splitTaxInclusive(109800, 500).tax);
  });

  it("applies a percentage coupon and free shipping correctly", () => {
    const cart = priceCart({
      lines: [
        {
          lineId: "l1",
          variantId: "v1",
          productId: "p1",
          slug: "a",
          name: "A",
          image: "/x",
          variantTitle: "1",
          sku: "A",
          unitPrice: 50000,
          qty: 1,
          maxQty: 5,
          taxRateBp: 1800,
        },
      ],
      couponCode: "WELCOME10",
    });
    expect(cart.discount).toBe(5000);
    expect(cart.coupon?.code).toBe("WELCOME10");
    expect(cart.shipping).toBe(Number(getSettings().shipping_standard_cents));
    expect(cart.total).toBe(50000 - 5000 + cart.shipping);
    expect(cart.lines[0].total).toBe(45000);
    expect(cart.lines[0].discount).toBe(5000);
  });
});
