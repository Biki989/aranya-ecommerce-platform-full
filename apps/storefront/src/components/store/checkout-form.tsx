"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Lock, ShieldCheck, Truck } from "lucide-react";
import { formatINR } from "@/lib/money";
import { INDIAN_STATES } from "@/lib/india";
import { cn } from "@/lib/utils";

type Line = {
  lineId: string;
  slug: string;
  name: string;
  image: string;
  variantTitle: string;
  unitPrice: number;
  qty: number;
  total: number;
};

type Cart = {
  lines: Line[];
  subtotal: number;
  discount: number;
  total: number;
  count: number;
  coupon: { code: string } | null;
  freeShippingAt: number;
  shippingStandard: number;
  shippingExpress: number;
  codFee: number;
};

type FormState = {
  email: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  saveAddress: boolean;
  notes: string;
};

export function CheckoutForm({
  initialEmail,
  razorpayConfigured,
}: {
  initialEmail?: string;
  razorpayConfigured: boolean;
}) {
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [method, setMethod] = useState<"standard" | "express">("standard");
  const [isCod, setIsCod] = useState(false);
  const [form, setForm] = useState<FormState>({
    email: initialEmail ?? "",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
    saveAddress: true,
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serviceability, setServiceability] = useState<{ serviceable: boolean; codAvailable: boolean; estimatedDays?: string } | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [pending, setPending] = useState<{ orderId: string; number: string; total: number } | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as Cart;
        setCart(data);
        if (data.lines.length === 0) router.replace("/cart");
      }
    })();
  }, [router]);

  const net = cart ? cart.subtotal - cart.discount : 0;
  const shipping = !cart || net === 0 ? 0 : net >= cart.freeShippingAt ? 0 : method === "express" ? cart.shippingExpress : cart.shippingStandard;
  const codFee = isCod ? cart?.codFee ?? 0 : 0;
  const total = net + shipping + codFee;

  function set(key: keyof FormState, value: string | boolean) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  async function checkPin(pincode: string) {
    if (!/^[1-9][0-9]{5}$/.test(pincode)) return;
    setCheckingPin(true);
    try {
      const res = await fetch(`/api/shipping/serviceability?pincode=${pincode}`);
      if (res.ok) {
        const data = (await res.json()) as typeof serviceability & { ok: boolean };
        setServiceability(data);
        if (!data.codAvailable) setIsCod(false);
      }
    } finally {
      setCheckingPin(false);
    }
  }

  async function placeOrder() {
    setBusy(true);
    setGlobalError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          shippingMethod: method,
          isCod,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        fields?: Record<string, string>;
        orderId?: string;
        number?: string;
        total?: number;
        token?: string;
        razorpay?: { orderId: string; keyId: string; amount: number };
        devPayment?: boolean;
      };
      if (!data.ok) {
        setErrors(data.fields ?? {});
        setGlobalError(data.error ?? "We could not place the order.");
        return;
      }
      if (data.devPayment && data.orderId && data.number) {
        setPending({ orderId: data.orderId, number: data.number, total: data.total ?? 0 });
        return;
      }
      if (data.razorpay) {
        await openRazorpay(data.razorpay, data.token ?? "", data.number ?? "");
        return;
      }
      router.push(`/order/${data.number}?k=${data.token ?? ""}`);
    } catch {
      setGlobalError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function openRazorpay(
    config: { orderId: string; keyId: string; amount: number },
    token: string,
    number: string
  ) {
    setPaying(true);
    try {
      await loadRazorpayScript();
      const rzp = new (window as unknown as { Razorpay: new (o: unknown) => { open: () => void } }).Razorpay({
        key: config.keyId,
        amount: config.amount,
        currency: "INR",
        name: "Aranya",
        description: `Order ${number}`,
        order_id: config.orderId,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verify = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const data = (await verify.json()) as { ok: boolean; token?: string; number?: string; error?: string };
          if (data.ok) router.push(`/order/${data.number ?? number}?k=${data.token ?? token}`);
          else {
            setPaying(false);
            setGlobalError(data.error ?? "Payment could not be verified.");
          }
        },
        prefill: { name: form.fullName, email: form.email, contact: form.phone },
        theme: { color: "#17191F" },
        modal: {
          ondismiss: () => {
            setPaying(false);
            setGlobalError("Payment was not completed. Your order is reserved — you can try again.");
          },
        },
      });
      rzp.open();
    } catch {
      setPaying(false);
      setGlobalError("The payment window could not open. Please try again.");
    }
  }

  async function simulatePayment(outcome: "success" | "failure") {
    if (!pending) return;
    setBusy(true);
    try {
      const res = await fetch("/api/payments/dev", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: pending.orderId, outcome }),
      });
      const data = (await res.json()) as { ok: boolean; number?: string; token?: string; failed?: boolean; error?: string };
      if (data.ok && data.failed) {
        setGlobalError("Payment cancelled in the simulator. The order was released.");
        setPending(null);
        return;
      }
      if (data.ok) router.push(`/order/${data.number}?k=${data.token ?? ""}`);
      else setGlobalError(data.error ?? "Simulation failed.");
    } finally {
      setBusy(false);
    }
  }

  if (!cart) {
    return (
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 animate-pulse bg-ink/5" />
          ))}
        </div>
        <div className="h-96 animate-pulse bg-ink/5 lg:col-span-5" />
      </div>
    );
  }

  if (pending) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <p className="eyebrow text-honey-deep">Development payment simulator</p>
        <h1 className="display-lg mt-4 text-[clamp(32px,4.6vw,52px)]">Complete your payment.</h1>
        <p className="mt-4 text-[13px] leading-relaxed text-ink/55">
          Razorpay keys are not configured in this environment, so this is a labelled simulator.
          No real money moves and no card data is collected. Order{" "}
          <span className="font-mono">{pending.number}</span> is reserved for 30 minutes.
        </p>
        <div className="mt-8 border border-honey/50 bg-honey/10 p-6 text-left">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
            <span className="text-ink/55">Amount</span>
            <span className="tnum">{formatINR(pending.total)}</span>
          </div>
          <div className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
            <span className="text-ink/55">Mode</span>
            <span>Development simulator</span>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-2">
          <button onClick={() => void simulatePayment("success")} disabled={busy} className="btn btn-primary btn-full">
            <Check size={15} /> Simulate successful payment
          </button>
          <button onClick={() => void simulatePayment("failure")} disabled={busy} className="btn btn-outline btn-full">
            Simulate failure
          </button>
          <button onClick={() => setPending(null)} className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45 underline underline-offset-4">
            Back to checkout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void placeOrder();
          }}
        >
          <section className="border-t border-ink/15 pt-6">
            <h2 className="flex items-baseline gap-3 font-display text-[26px]">
              <span className="font-mono text-[9px] tracking-[0.16em] text-honey-deep">01</span> Contact
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Email" error={errors.email}>
                <input className="field" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
              </Field>
              <Field label="Phone" error={errors.phone}>
                <input className="field" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="10-digit mobile" />
              </Field>
            </div>
          </section>

          <section className="mt-8 border-t border-ink/15 pt-6">
            <h2 className="flex items-baseline gap-3 font-display text-[26px]">
              <span className="font-mono text-[9px] tracking-[0.16em] text-honey-deep">02</span> Shipping address
            </h2>
            <div className="mt-4 grid gap-4">
              <Field label="Full name" error={errors.fullName}>
                <input className="field" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} autoComplete="name" />
              </Field>
              <Field label="Address line 1" error={errors.line1}>
                <input className="field" value={form.line1} onChange={(e) => set("line1", e.target.value)} autoComplete="address-line1" placeholder="House number, street" />
              </Field>
              <Field label="Address line 2 (optional)">
                <input className="field" value={form.line2} onChange={(e) => set("line2", e.target.value)} autoComplete="address-line2" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr_1fr]">
                <Field label="City" error={errors.city}>
                  <input className="field" value={form.city} onChange={(e) => set("city", e.target.value)} autoComplete="address-level2" />
                </Field>
                <Field label="State" error={errors.state}>
                  <select className="field" value={form.state} onChange={(e) => set("state", e.target.value)}>
                    <option value="">Select</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </Field>
                <Field label="PIN code" error={errors.pincode}>
                  <input
                    className="field"
                    inputMode="numeric"
                    value={form.pincode}
                    onChange={(e) => set("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                    onBlur={(e) => void checkPin(e.target.value)}
                    autoComplete="postal-code"
                  />
                </Field>
              </div>
              {checkingPin ? (
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40">Checking serviceability…</p>
              ) : serviceability ? (
                <p className={cn("font-mono text-[9px] uppercase tracking-[0.12em]", serviceability.serviceable ? "text-ink/55" : "text-red-700")}>
                  {serviceability.serviceable
                    ? `Serviceable · ${serviceability.estimatedDays ?? "2–5 working days"} · ${serviceability.codAvailable ? "COD available" : "Prepaid only"}`
                    : "This PIN code is not serviceable in the demo dataset."}
                </p>
              ) : null}
            </div>
            <label className="mt-4 flex items-center gap-2 text-[12px] text-ink/60">
              <input type="checkbox" checked={form.saveAddress} onChange={(e) => set("saveAddress", e.target.checked)} className="h-4 w-4 accent-[#17191F]" />
              Save this address to my account
            </label>
          </section>

          <section className="mt-8 border-t border-ink/15 pt-6">
            <h2 className="flex items-baseline gap-3 font-display text-[26px]">
              <span className="font-mono text-[9px] tracking-[0.16em] text-honey-deep">03</span> Delivery
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { id: "standard" as const, label: "Standard", eta: "2–4 working days", price: cart.shippingStandard },
                { id: "express" as const, label: "Express", eta: "1–2 working days", price: cart.shippingExpress },
              ].map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setMethod(opt.id)}
                  aria-pressed={method === opt.id}
                  className={cn(
                    "flex items-start justify-between border p-4 text-left transition-colors",
                    method === opt.id ? "border-ink bg-cream" : "border-ink/15 hover:border-ink/40"
                  )}
                >
                  <span>
                    <span className="block font-display text-[19px]">{opt.label}</span>
                    <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.1em] text-ink/45">{opt.eta}</span>
                  </span>
                  <span className="tnum text-[12px]">
                    {net >= cart.freeShippingAt ? "Free" : formatINR(opt.price)}
                  </span>
                </button>
              ))}
            </div>
            <Field label="Order notes (optional)" className="mt-4">
              <textarea className="field" rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Delivery instructions, gift note" />
            </Field>
          </section>

          <section className="mt-8 border-t border-ink/15 pt-6">
            <h2 className="flex items-baseline gap-3 font-display text-[26px]">
              <span className="font-mono text-[9px] tracking-[0.16em] text-honey-deep">04</span> Payment
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setIsCod(false)}
                aria-pressed={!isCod}
                className={cn(
                  "flex items-start gap-3 border p-4 text-left transition-colors",
                  !isCod ? "border-ink bg-cream" : "border-ink/15 hover:border-ink/40"
                )}
              >
                <Lock size={16} className="mt-0.5 shrink-0" />
                <span>
                  <span className="block font-display text-[19px]">Pay online</span>
                  <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.1em] text-ink/45">
                    {razorpayConfigured ? "Razorpay · UPI, cards, net banking" : "Development simulator"}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsCod(true)}
                disabled={!serviceability?.codAvailable}
                aria-pressed={isCod}
                className={cn(
                  "flex items-start gap-3 border p-4 text-left transition-colors disabled:opacity-35",
                  isCod ? "border-ink bg-cream" : "border-ink/15 hover:border-ink/40"
                )}
              >
                <Truck size={16} className="mt-0.5 shrink-0" />
                <span>
                  <span className="block font-display text-[19px]">Cash on delivery</span>
                  <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.1em] text-ink/45">
                    +{formatINR(cart.codFee)} handling · {serviceability?.codAvailable ? "available" : "not serviceable"}
                  </span>
                </span>
              </button>
            </div>
            <p className="mt-3 flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/40">
              <ShieldCheck size={12} /> Payments are verified server-side. Card data never touches our servers.
            </p>
          </section>

          {globalError ? (
            <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-[12px] text-red-700">
              {globalError}
            </p>
          ) : null}

          <button type="submit" disabled={busy || paying || cart.lines.length === 0} className="btn btn-primary btn-full mt-8">
            {busy || paying ? "Processing…" : isCod ? `Place COD order · ${formatINR(total)}` : `Pay ${formatINR(total)}`}
            <ArrowRight size={14} />
          </button>
          <p className="mt-3 text-center font-mono text-[8px] uppercase tracking-[0.14em] text-ink/35">
            By placing this order you agree to our terms and returns policy.
          </p>
        </form>
      </div>

      <aside className="lg:col-span-5">
        <div className="lg:sticky lg:top-[120px] border border-ink/12 bg-cream p-5">
          <p className="eyebrow text-ink/50">Order summary</p>
          <ul className="mt-4 divide-y divide-ink/10">
            {cart.lines.map((l) => (
              <li key={l.lineId} className="flex gap-3 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.image} alt={l.name} className="h-16 w-14 object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[16px] leading-tight">{l.name}</p>
                  <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/40">{l.variantTitle} · ×{l.qty}</p>
                </div>
                <span className="tnum text-[12px]">{formatINR(l.total)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-2 border-t border-ink/10 pt-3 font-mono text-[10px] uppercase tracking-[0.1em]">
            <Row label="Subtotal" value={formatINR(cart.subtotal)} />
            {cart.discount > 0 ? <Row label="Coupon" value={`−${formatINR(cart.discount)}`} tone="honey" /> : null}
            <Row label="Shipping" value={shipping === 0 ? "Complimentary" : formatINR(shipping)} />
            {codFee > 0 ? <Row label="COD handling" value={formatINR(codFee)} /> : null}
            <div className="flex justify-between border-t border-ink/10 pt-2 text-[13px] text-ink">
              <span>Total</span>
              <span className="tnum font-semibold">{formatINR(total)}</span>
            </div>
          </div>
          <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/35">Inclusive of GST · Invoice emailed after payment</p>
          <Link href="/cart" className="mt-4 block text-center font-mono text-[9px] uppercase tracking-[0.14em] text-ink/50 underline underline-offset-4">
            Edit bag
          </Link>
        </div>
      </aside>
    </div>
  );
}

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-[11px] text-red-700">{error}</span> : null}
    </label>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "honey" }) {
  return (
    <div className={cn("flex justify-between", tone === "honey" ? "text-honey-deep" : "text-ink/60")}>
      <span>{label}</span>
      <span className="tnum">{value}</span>
    </div>
  );
}

function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Razorpay script failed to load"));
    document.head.appendChild(script);
  });
}
