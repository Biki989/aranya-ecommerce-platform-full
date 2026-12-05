"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Trash2 } from "lucide-react";
import { formatINR } from "@/lib/money";
import { useStore } from "@/components/store/store-context";

type Line = {
  lineId: string;
  slug: string;
  name: string;
  image: string;
  variantTitle: string;
  unitPrice: number;
  qty: number;
  maxQty: number;
  total: number;
};

type Cart = {
  lines: Line[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  count: number;
  coupon: { code: string } | null;
  freeShippingAt: number;
};

export function CartView() {
  const { refresh, toast } = useStore();
  const [cart, setCart] = useState<Cart | null>(null);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/cart", { cache: "no-store" });
    if (res.ok) setCart((await res.json()) as Cart);
  }

  useEffect(() => {
    void load();
  }, []);

  async function mutate(body: Record<string, unknown>, success?: string) {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as { ok: boolean; error?: string } & Partial<Cart>;
    if (data.ok) {
      setCart(data as Cart);
      await refresh();
      if (success) toast(success);
    } else {
      toast(data.error ?? "Something went wrong.");
    }
  }

  if (!cart) {
    return <div className="h-96 animate-pulse bg-ink/5" />;
  }

  if (cart.lines.length === 0) {
    return (
      <div className="flex flex-col items-center py-24 text-center">
        <p className="font-display text-[38px] italic">Your bag is empty.</p>
        <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-ink/55">
          Explore the collection — raw honey, small-batch soap and cold-pressed oils.
        </p>
        <Link href="/shop" className="btn btn-primary mt-8">
          Shop all products <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  const net = cart.subtotal - cart.discount;
  const progress = Math.min(100, Math.round((net / cart.freeShippingAt) * 100));

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="border border-ink/12 bg-cream px-4 py-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink/60">
            {net >= cart.freeShippingAt
              ? "Complimentary shipping applied"
              : `Add ${formatINR(cart.freeShippingAt - net)} more for complimentary shipping`}
          </p>
          <div className="mt-2 h-[2px] w-full bg-ink/10">
            <div className="h-full bg-honey transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <table className="mt-6 w-full">
          <thead>
            <tr className="border-b border-ink/15 text-left font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">
              <th className="py-3 font-normal">Product</th>
              <th className="py-3 font-normal">Price</th>
              <th className="py-3 font-normal">Quantity</th>
              <th className="py-3 text-right font-normal">Total</th>
            </tr>
          </thead>
          <tbody>
            {cart.lines.map((l) => (
              <tr key={l.lineId} className="border-b border-ink/10">
                <td className="py-4">
                  <div className="flex gap-4">
                    <Link href={`/product/${l.slug}`} className="img-zoom h-24 w-20 shrink-0 overflow-hidden bg-bone">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.image} alt={l.name} className="h-full w-full object-cover" />
                    </Link>
                    <div>
                      <Link href={`/product/${l.slug}`} className="font-display text-[19px] leading-tight hover:underline">
                        {l.name}
                      </Link>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40">{l.variantTitle}</p>
                      <button
                        onClick={() => void mutate({ action: "remove", lineId: l.lineId }, "Removed from bag")}
                        className="mt-3 flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40 transition-colors hover:text-ink"
                      >
                        <Trash2 size={10} /> Remove
                      </button>
                    </div>
                  </div>
                </td>
                <td className="py-4 align-top text-[12px] tnum">{formatINR(l.unitPrice)}</td>
                <td className="py-4 align-top">
                  <div className="flex items-center border border-ink/20">
                    <button
                      className="flex h-8 w-8 items-center justify-center disabled:opacity-30"
                      disabled={l.qty <= 1}
                      onClick={() => void mutate({ action: "qty", lineId: l.lineId, qty: l.qty - 1 })}
                      aria-label={`Decrease quantity of ${l.name}`}
                    >
                      −
                    </button>
                    <span className="w-7 text-center font-mono text-[11px] tnum">{l.qty}</span>
                    <button
                      className="flex h-8 w-8 items-center justify-center disabled:opacity-30"
                      disabled={l.qty >= l.maxQty}
                      onClick={() => void mutate({ action: "qty", lineId: l.lineId, qty: l.qty + 1 })}
                      aria-label={`Increase quantity of ${l.name}`}
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="py-4 text-right align-top text-[13px] font-semibold tnum">{formatINR(l.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex flex-wrap items-start gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Coupon code"
            className="field h-11 w-48 text-[12px]"
            aria-label="Coupon code"
          />
          <button
            onClick={async () => {
              const res = await fetch("/api/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "coupon", code }),
              });
              const data = (await res.json()) as { ok: boolean; error?: string } & Partial<Cart>;
              if (data.ok) {
                setCart(data as Cart);
                setMessage("Code applied.");
                setCode("");
              } else setMessage(data.error ?? "Invalid code.");
            }}
            className="btn btn-outline btn-sm h-11"
          >
            Apply
          </button>
          {cart.coupon ? (
            <button
              onClick={async () => {
                await mutate({ action: "remove-coupon" });
                setMessage(null);
              }}
              className="h-11 font-mono text-[9px] uppercase tracking-[0.12em] text-cobalt underline underline-offset-4"
            >
              Remove {cart.coupon.code}
            </button>
          ) : null}
        </div>
        {message ? <p className="mt-2 font-mono text-[10px] text-ink/60">{message}</p> : null}
      </div>

      <aside className="lg:col-span-4">
        <div className="border border-ink/12 bg-cream p-6 lg:sticky lg:top-[120px]">
          <p className="eyebrow text-ink/50">Summary</p>
          <div className="mt-5 space-y-2.5 font-mono text-[10px] uppercase tracking-[0.1em]">
            <div className="flex justify-between text-ink/60">
              <span>Subtotal</span>
              <span className="tnum">{formatINR(cart.subtotal)}</span>
            </div>
            {cart.discount > 0 ? (
              <div className="flex justify-between text-honey-deep">
                <span>Coupon</span>
                <span className="tnum">−{formatINR(cart.discount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-ink/60">
              <span>Shipping</span>
              <span className="tnum">{cart.shipping === 0 ? "Complimentary" : formatINR(cart.shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-ink/12 pt-3 text-[14px] text-ink">
              <span>Total</span>
              <span className="tnum font-semibold">{formatINR(cart.total)}</span>
            </div>
          </div>
          <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/35">Inclusive of GST</p>
          <Link href="/checkout" className="btn btn-primary btn-full mt-5">
            Continue to checkout <ArrowRight size={14} />
          </Link>
          <Link href="/shop" className="mt-3 block text-center font-mono text-[9px] uppercase tracking-[0.14em] text-ink/50 underline underline-offset-4">
            Continue shopping
          </Link>
          <div className="mt-5 space-y-1.5 border-t border-ink/10 pt-4 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/35">
            <p>— Secure checkout · UPI, cards, net banking</p>
            <p>— Cash on delivery where serviceable</p>
            <p>— GST invoice on every order</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
