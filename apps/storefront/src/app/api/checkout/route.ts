import { NextResponse } from "next/server";
import { getCartId, getCurrentCustomer } from "@/lib/auth-server";
import { createOrderFromCart, orderAccessToken } from "@/lib/orders";
import { getCart } from "@/lib/cart";
import { assertSameOrigin, rateLimit, clientIp, isValidPincode, isValidPhone, sanitizeText } from "@/lib/security";
import { isRazorpayConfigured, createRazorpayOrder, razorpayKeyId } from "@/lib/payments/razorpay";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

const STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana",
  "Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu and Kashmir","Ladakh",
  "Puducherry","Chandigarh","Andaman and Nicobar Islands","Dadra and Nagar Haveli and Daman and Diu",
  "Lakshadweep",
];

const STATE_CODES: Record<string, string> = {
  "Andhra Pradesh": "AP", "Arunachal Pradesh": "AR", Assam: "AS", Bihar: "BR", Chhattisgarh: "CG",
  Goa: "GA", Gujarat: "GJ", Haryana: "HR", "Himachal Pradesh": "HP", Jharkhand: "JH", Karnataka: "KA",
  Kerala: "KL", "Madhya Pradesh": "MP", Maharashtra: "MH", Manipur: "MN", Meghalaya: "ML", Mizoram: "MZ",
  Nagaland: "NL", Odisha: "OD", Punjab: "PB", Rajasthan: "RJ", Sikkim: "SK", "Tamil Nadu": "TN",
  Telangana: "TG", Tripura: "TR", "Uttar Pradesh": "UP", Uttarakhand: "UK", "West Bengal": "WB",
  Delhi: "DL", "Jammu and Kashmir": "JK", Ladakh: "LA", Puducherry: "PY", Chandigarh: "CH",
};

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`checkout:${clientIp(request.headers)}`, 20, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Please wait a moment." }, { status: 429 });
  }

  const cartId = await getCartId();
  if (!cartId) return NextResponse.json({ ok: false, error: "Your cart is empty." }, { status: 400 });
  const cart = getCart(cartId);
  if (!cart || cart.lines.length === 0) {
    return NextResponse.json({ ok: false, error: "Your cart is empty." }, { status: 400 });
  }

  const body = (await request.json()) as {
    email?: string;
    fullName?: string;
    phone?: string;
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    saveAddress?: boolean;
    shippingMethod?: "standard" | "express";
    isCod?: boolean;
    notes?: string;
  };

  const errors: Record<string, string> = {};
  const email = (body.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Enter a valid email address.";
  if (!body.fullName || body.fullName.trim().length < 2) errors.fullName = "Enter the recipient's full name.";
  if (!isValidPhone(body.phone ?? "")) errors.phone = "Enter a valid 10-digit Indian mobile number.";
  if (!body.line1 || body.line1.trim().length < 5) errors.line1 = "Enter a street address.";
  if (!body.city || body.city.trim().length < 2) errors.city = "Enter a city.";
  if (!STATES.includes(body.state ?? "")) errors.state = "Select a state.";
  if (!isValidPincode(body.pincode ?? "")) errors.pincode = "Enter a valid 6-digit PIN code.";
  if (body.shippingMethod && !["standard", "express"].includes(body.shippingMethod)) {
    errors.shippingMethod = "Choose a delivery method.";
  }

  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, error: "Please correct the highlighted fields.", fields: errors }, { status: 422 });
  }

  const customer = await getCurrentCustomer();
  const shippingMethod = body.shippingMethod ?? "standard";
  const isCod = Boolean(body.isCod);

  const result = createOrderFromCart({
    cartId,
    customerId: customer?.id ?? null,
    email,
    shippingAddress: {
      name: sanitizeText(body.fullName ?? "", 120),
      phone: sanitizeText(body.phone ?? "", 20),
      line1: sanitizeText(body.line1 ?? "", 200),
      line2: sanitizeText(body.line2 ?? "", 200),
      city: sanitizeText(body.city ?? "", 80),
      state: sanitizeText(body.state ?? "", 60),
      stateCode: STATE_CODES[body.state ?? ""] ?? "",
      pincode: sanitizeText(body.pincode ?? "", 10),
    },
    shippingMethod,
    isCod,
    notes: sanitizeText(body.notes ?? "", 500),
  });

  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: 400 });

  if (customer && body.saveAddress) {
    getDb()
      .prepare(
        `INSERT INTO addresses (id, customer_id, label, full_name, phone, line1, line2, city, state, state_code, pincode, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
      )
      .run(
        `adr_${Date.now()}`,
        customer.id,
        "Home",
        body.fullName ?? "",
        body.phone ?? "",
        body.line1 ?? "",
        body.line2 ?? "",
        body.city ?? "",
        body.state ?? "",
        STATE_CODES[body.state ?? ""] ?? "",
        body.pincode ?? ""
      );
  }

  if (isCod) {
    return NextResponse.json({ ok: true, orderId: result.orderId, number: result.number, total: result.total, cod: true, token: orderAccessToken(result.orderId) });
  }

  if (isRazorpayConfigured()) {
    const rp = await createRazorpayOrder({
      amount: result.total,
      receipt: result.number,
      notes: { orderId: result.orderId },
    });
    if ("error" in rp) {
      return NextResponse.json({ ok: false, error: rp.error }, { status: 502 });
    }
    getDb()
      .prepare("UPDATE payments SET provider_order_id = ?, updated_at = ? WHERE order_id = ?")
      .run(rp.id, new Date().toISOString(), result.orderId);
    return NextResponse.json({
      ok: true,
      orderId: result.orderId,
      number: result.number,
      total: result.total,
      razorpay: { orderId: rp.id, keyId: razorpayKeyId(), amount: result.total },
      token: orderAccessToken(result.orderId),
    });
  }

  // Development-only payment simulator. Never reachable in production.
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEV_PAYMENTS !== "1") {
    return NextResponse.json(
      { ok: false, error: "Online payment is not configured on this environment." },
      { status: 503 }
    );
  }
  return NextResponse.json({
    ok: true,
    orderId: result.orderId,
    number: result.number,
    total: result.total,
    devPayment: true,
    token: orderAccessToken(result.orderId),
  });
}
