"use client";

import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useStore } from "@/components/store/store-context";

type CartLine = {
  lineId: string;
  variantId: string;
  slug: string;
  name: string;
  image: string;
  variantTitle: string;
  unitPrice: number;
  qty: number;
  maxQty: number;
  total: number;
};

type CartData = {
  lines: CartLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  count: number;
  coupon: { code: string } | null;
  freeShippingAt: number;
};

export function CartDrawer() {
  const { cartOpen, setCartOpen, refresh, toast } = useStore();
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState("");
  const [codeMessage, setCodeMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!cartOpen) return;
    document.body.style.overflow = "hidden";
    void load();
    return () => {
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartOpen]);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) setCart((await res.json()) as CartData);
    } finally {
      setLoading(false);
    }
  }

  async function mutate(body: Record<string, unknown>, success?: string) {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as { ok: boolean; error?: string; message?: string } & Partial<CartData>;
    if (data.ok) {
      setCart(data as CartData);
      await refresh();
      if (success) toast(success);
    } else {
      toast(data.error ?? "Something went wrong.");
    }
  }

  const progress = cart ? Math.min(100, Math.round(((cart.subtotal - cart.discount) / cart.freeShippingAt) * 100)) : 0;
  const remaining = cart ? Math.max(0, cart.freeShippingAt - (cart.subtotal - cart.discount)) : 0;

  return (
    <>
      <div
        aria-hidden="true"
        onClick={() => setCartOpen(false)}
        className={cn(
          "fixed inset-0 z-[70] bg-ink/50 backdrop-blur-[2px] transition-opacity duration-500",
          cartOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      />
      <aside
        aria-label="Shopping bag"
        aria-hidden={!cartOpen}
        className={cn(
          "fixed right-0 top-0 z-[75] flex h-[100dvh] w-full max-w-[460px] flex-col bg-porcelain shadow-[-20px_0_60px_rgba(0,0,0,0.18)] transition-transform duration-500 [transition-timing-function:var(--ease-expo)]",
          cartOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <header className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          <div>
            <p className="eyebrow text-ink/55">Your bag</p>
            <p className="font-display text-[24px] leading-none mt-1">
              {cart?.count ?? 0} {cart?.count === 1 ? "item" : "items"}
            </p>
          </div>
          <button onClick={() => setCartOpen(false)} className="icon-btn" aria-label="Close bag">
            <X size={18} strokeWidth={1.5} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {!cart || loading ? (
            <div className="space-y-4" aria-label="Loading bag">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex gap-4 animate-pulse">
                  <div className="h-24 w-20 bg-ink/10" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-3 w-2/3 bg-ink/10" />
                    <div className="h-3 w-1/3 bg-ink/10" />
                    <div className="h-3 w-1/2 bg-ink/10" />
                  </div>
                </div>
              ))}
            </div>
          ) : cart.lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-[30px] italic">Nothing here yet.</p>
              <p className="mt-3 max-w-[260px] text-[13px] leading-relaxed text-ink/55">
                Your bag is empty. Start with our bestsellers or explore the full collection.
              </p>
              <Link href="/shop" onClick={() => setCartOpen(false)} className="btn btn-primary mt-8">
                Shop all products <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-5 border border-ink/12 bg-cream px-4 py-3">
                {remaining > 0 ? (
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink/70">
                    Add {formatINR(remaining)} for complimentary shipping
                  </p>
                ) : (
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink/70">
                    Complimentary shipping unlocked
                  </p>
                )}
                <div className="mt-2 h-[2px] w-full bg-ink/10">
                  <div className="h-full bg-honey transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <ul className="divide-y divide-ink/10">
                {cart.lines.map((line) => (
                  <li key={line.lineId} className="flex gap-4 py-4">
                    <Link href={`/product/${line.slug}`} onClick={() => setCartOpen(false)} className="img-zoom h-[104px] w-[86px] shrink-0 overflow-hidden bg-bone">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={line.image} alt={line.name} className="h-full w-full object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link href={`/product/${line.slug}`} onClick={() => setCartOpen(false)} className="font-display text-[18px] leading-tight">
                            {line.name}
                          </Link>
                          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/45">
                            {line.variantTitle}
                          </p>
                        </div>
                        <p className="tnum text-[13px] font-semibold whitespace-nowrap">{formatINR(line.total)}</p>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center border border-ink/20">
                          <button
                            className="flex h-8 w-8 items-center justify-center text-lg leading-none disabled:opacity-30"
                            disabled={line.qty <= 1}
                            onClick={() => void mutate({ action: "qty", lineId: line.lineId, qty: line.qty - 1 })}
                            aria-label={`Decrease quantity of ${line.name}`}
                          >
                            −
                          </button>
                          <span className="w-7 text-center font-mono text-[12px] tnum">{line.qty}</span>
                          <button
                            className="flex h-8 w-8 items-center justify-center text-lg leading-none disabled:opacity-30"
                            disabled={line.qty >= line.maxQty}
                            onClick={() => void mutate({ action: "qty", lineId: line.lineId, qty: line.qty + 1 })}
                            aria-label={`Increase quantity of ${line.name}`}
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => void mutate({ action: "remove", lineId: line.lineId }, "Removed from bag")}
                          className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/45 underline underline-offset-4 transition-colors hover:text-ink"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t border-ink/12 pt-5">
                <div className="flex gap-2">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Coupon code"
                    className="field h-11 flex-1 text-[12px]"
                    aria-label="Coupon code"
                  />
                  <button
                    onClick={async () => {
                      const res = await fetch("/api/cart", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "coupon", code }),
                      });
                      const data = (await res.json()) as { ok: boolean; error?: string } & Partial<CartData>;
                      if (data.ok) {
                        setCart(data as CartData);
                        setCode("");
                        setCodeMessage("Code applied.");
                      } else setCodeMessage(data.error ?? "Invalid code.");
                    }}
                    className="btn btn-outline btn-sm"
                  >
                    Apply
                  </button>
                </div>
                {codeMessage ? <p className="mt-2 font-mono text-[10px] text-ink/60">{codeMessage}</p> : null}
                {cart.coupon ? (
                  <button
                    onClick={async () => {
                      await mutate({ action: "remove-coupon" });
                      setCodeMessage(null);
                    }}
                    className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-cobalt underline underline-offset-4"
                  >
                    Remove {cart.coupon.code}
                  </button>
                ) : null}
              </div>
            </>
          )}
        </div>

        {cart && cart.lines.length > 0 ? (
          <footer className="border-t border-ink/12 bg-cream px-6 py-5">
            <div className="space-y-2 font-mono text-[11px] uppercase tracking-[0.1em]">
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
              <div className="flex justify-between border-t border-ink/10 pt-2 text-[13px] text-ink">
                <span>Total</span>
                <span className="tnum font-semibold">{formatINR(cart.total)}</span>
              </div>
            </div>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/40">Inclusive of GST · COD available</p>
            <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn btn-primary btn-full mt-4">
              Checkout <ArrowRight size={14} />
            </Link>
            <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-ink/35">
              Secure checkout · UPI, cards, net banking, COD
            </p>
          </footer>
        ) : null}
      </aside>
    </>
  );
}
