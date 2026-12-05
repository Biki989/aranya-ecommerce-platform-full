import { NextResponse } from "next/server";
import { getCartId, ensureCartId, getCurrentCustomer } from "@/lib/auth-server";
import { getCart, addToCart, setLineQuantity, removeLine, applyCoupon, removeCoupon } from "@/lib/cart";
import { getSetting } from "@/lib/content";
import { assertSameOrigin, rateLimit, clientIp } from "@/lib/security";
import { getProductBySlug } from "@/lib/catalog";

export const dynamic = "force-dynamic";

function serialize(cart: ReturnType<typeof getCart>) {
  if (!cart) {
    return {
      lines: [],
      subtotal: 0,
      discount: 0,
      shipping: 0,
      total: 0,
      count: 0,
      coupon: null,
      freeShippingAt: Number(getSetting("free_shipping_threshold_cents", "99900")),
      shippingStandard: Number(getSetting("shipping_standard_cents", "4900")),
      shippingExpress: Number(getSetting("shipping_express_cents", "14900")),
      codFee: Number(getSetting("cod_fee_cents", "4900")),
    };
  }
  return {
    lines: cart.lines.map((l) => ({
      lineId: l.lineId,
      variantId: l.variantId,
      slug: l.slug,
      name: l.name,
      image: l.image,
      variantTitle: l.variantTitle,
      unitPrice: l.unitPrice,
      qty: l.qty,
      maxQty: l.maxQty,
      total: l.total,
    })),
    subtotal: cart.subtotal,
    discount: cart.discount,
    shipping: cart.shipping,
    total: cart.total,
    count: cart.count,
    coupon: cart.coupon,
    freeShippingAt: Number(getSetting("free_shipping_threshold_cents", "99900")),
    shippingStandard: Number(getSetting("shipping_standard_cents", "4900")),
    shippingExpress: Number(getSetting("shipping_express_cents", "14900")),
    codFee: Number(getSetting("cod_fee_cents", "4900")),
  };
}

export async function GET() {
  const cartId = await getCartId();
  if (!cartId) return NextResponse.json(serialize(null));
  return NextResponse.json(serialize(getCart(cartId)));
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`cart:${clientIp(request.headers)}`, 120, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many requests. Please slow down." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const customer = await getCurrentCustomer();
  const cartId = await ensureCartId(customer?.id ?? null);
  const action = String(body.action ?? "");
  let result;

  if (action === "add" && typeof body.variantId === "string") {
    result = addToCart(cartId, body.variantId, Number(body.qty ?? 1));
  } else if (action === "add-by-slug" && typeof body.slug === "string") {
    const product = getProductBySlug(body.slug);
    const variant = product?.variants.find((v) => v.available > 0) ?? product?.variants[0];
    if (!variant) {
      return NextResponse.json({ ok: false, error: "This product is not available." }, { status: 400 });
    }
    result = addToCart(cartId, variant.id, 1);
  } else if (action === "qty" && typeof body.lineId === "string") {
    result = setLineQuantity(cartId, body.lineId, Number(body.qty ?? 1));
  } else if (action === "remove" && typeof body.lineId === "string") {
    result = removeLine(cartId, body.lineId);
  } else if (action === "coupon" && typeof body.code === "string") {
    result = applyCoupon(cartId, body.code);
  } else if (action === "remove-coupon") {
    result = removeCoupon(cartId);
  } else {
    return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
  }

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  }
  return NextResponse.json({
    ok: true,
    message: "message" in result ? result.message : undefined,
    ...serialize(result.cart),
  });
}
