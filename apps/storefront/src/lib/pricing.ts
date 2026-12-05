import { allocateProportionally, splitTaxInclusive } from "./money";
import { getSettings } from "./content";
import { one } from "./db";

export type CouponState = {
  code: string;
  kind: "percentage" | "fixed";
  value: number;
  maxDiscount: number | null;
};

export type PricedLine = {
  lineId: string;
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  variantTitle: string;
  sku: string;
  unitPrice: number;
  qty: number;
  maxQty: number;
  taxRateBp: number;
  discount: number;
  tax: number;
  total: number;
};

export type CartPrice = {
  lines: PricedLine[];
  subtotal: number;
  discount: number;
  coupon: CouponState | null;
  shipping: number;
  shippingMethod: "standard" | "express";
  codFee: number;
  tax: number;
  total: number;
  count: number;
  shippingTax: number;
};

export function resolveCoupon(code: string | null, subtotal: number): CouponState | null {
  if (!code) return null;
  const row = one<{
    code: string;
    kind: "percentage" | "fixed";
    value: number;
    min_subtotal_cents: number;
    max_discount_cents: number | null;
    usage_limit: number | null;
    used_count: number;
    starts_at: string | null;
    ends_at: string | null;
    active: number;
  }>("SELECT * FROM coupons WHERE code = ?", code.toUpperCase());
  if (!row || !row.active) return null;
  const now = Date.now();
  if (row.starts_at && new Date(row.starts_at).getTime() > now) return null;
  if (row.ends_at && new Date(row.ends_at).getTime() < now) return null;
  if (row.usage_limit && row.used_count >= row.usage_limit) return null;
  if (subtotal < row.min_subtotal_cents) return null;
  return {
    code: row.code,
    kind: row.kind,
    value: row.value,
    maxDiscount: row.max_discount_cents,
  };
}

export function discountFor(coupon: CouponState | null, subtotal: number): number {
  if (!coupon) return 0;
  let amount =
    coupon.kind === "percentage"
      ? Math.round((subtotal * coupon.value) / 10000)
      : Math.min(coupon.value, subtotal);
  if (coupon.maxDiscount) amount = Math.min(amount, coupon.maxDiscount);
  return Math.max(0, Math.min(amount, subtotal));
}

export type PriceInput = {
  lines: {
    lineId: string;
    variantId: string;
    productId: string;
    slug: string;
    name: string;
    image: string;
    variantTitle: string;
    sku: string;
    unitPrice: number;
    qty: number;
    maxQty: number;
    taxRateBp: number;
  }[];
  couponCode?: string | null;
  shippingMethod?: "standard" | "express";
  isCod?: boolean;
};

export function priceCart(input: PriceInput): CartPrice {
  const settings = getSettings();
  const subtotal = input.lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const coupon = resolveCoupon(input.couponCode ?? null, subtotal);
  const discount = discountFor(coupon, subtotal);
  const grossAmounts = input.lines.map((l) => l.unitPrice * l.qty);
  const allocations = allocateProportionally(grossAmounts, discount);

  let tax = 0;
  const lines: PricedLine[] = input.lines.map((l, i) => {
    const gross = l.unitPrice * l.qty;
    const net = gross - allocations[i];
    const split = splitTaxInclusive(net, l.taxRateBp);
    tax += split.tax;
    return {
      ...l,
      discount: allocations[i],
      tax: split.tax,
      total: net,
    };
  });

  const netAfterDiscount = subtotal - discount;
  const shippingMethod = input.shippingMethod ?? "standard";
  let shipping = 0;
  if (netAfterDiscount > 0) {
    const freeAt = Number(settings.free_shipping_threshold_cents || 99900);
    if (netAfterDiscount >= freeAt) shipping = 0;
    else {
      shipping =
        shippingMethod === "express"
          ? Number(settings.shipping_express_cents || 14900)
          : Number(settings.shipping_standard_cents || 4900);
    }
  }
  const shippingTax = splitTaxInclusive(shipping, 1800).tax;
  tax += shippingTax;

  const codFee = input.isCod ? Number(settings.cod_fee_cents || 4900) : 0;
  const codTax = splitTaxInclusive(codFee, 1800).tax;
  tax += codTax;

  const total = netAfterDiscount + shipping + codFee;
  return {
    lines,
    subtotal,
    discount,
    coupon,
    shipping,
    shippingMethod,
    codFee,
    tax,
    total,
    count: lines.reduce((s, l) => s + l.qty, 0),
    shippingTax,
  };
}
