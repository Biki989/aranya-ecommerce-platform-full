"use client";

import { Heart, X, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useStore } from "@/components/store/store-context";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { refresh, toast } = useStore();
  const [quickOpen, setQuickOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const firstImage = product.images[0] ?? "/images/placeholder.svg";
  const lowest = Math.min(...product.variants.map((v) => v.price));
  const available = product.variants.some((v) => v.available > 0);
  const onSale = Boolean(product.compareAt && product.compareAt > product.price);
  const singleVariant = product.variants.length === 1;

  async function addToBag(variantId: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "add", variantId }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (data.ok) {
        await refresh();
        toast(`${product.name} added to bag`);
        setQuickOpen(false);
      } else {
        toast(data.error ?? "Could not add this item.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function toggleWishlist() {
    if (saved) {
      await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "remove", productId: product.id }),
      });
      setSaved(false);
      return;
    }
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add", productId: product.id }),
    });
    if (res.status === 401) {
      toast("Sign in to save items to your wishlist");
      return;
    }
    if (res.ok) {
      setSaved(true);
      toast("Saved to wishlist");
    }
  }

  async function onCardAction() {
    if (!available) return;
    if (singleVariant) {
      await addToBag(product.variants[0].id);
    } else {
      setQuickOpen(true);
    }
  }

  return (
    <>
      <article className="group relative">
        <div className="relative aspect-square overflow-hidden rounded-xl bg-tile">
          <Link href={`/product/${product.slug}`} aria-label={product.name} className="img-zoom block h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={firstImage}
              alt={product.name}
              className="h-full w-full object-cover"
              loading={priority ? "eager" : "lazy"}
            />
          </Link>

          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {product.badges.slice(0, 2).map((b) => (
              <span
                key={b}
                className="rounded-md bg-white/95 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink"
              >
                {b}
              </span>
            ))}
          </div>

          <button
            onClick={() => void toggleWishlist()}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink transition-colors hover:bg-lime"
            aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart size={15} className={cn(saved && "fill-forest text-forest")} strokeWidth={1.6} />
          </button>

          {!available ? (
            <span className="absolute left-1/2 top-1/2 flex h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-center text-[9px] font-semibold uppercase leading-[1.3] tracking-[0.14em] text-ink/70 shadow-sm">
              Sold
              <br />
              out
            </span>
          ) : null}
        </div>

        <div className="mt-4 text-center">
          <Link
            href={`/product/${product.slug}`}
            className="block font-display text-[17px] font-semibold leading-snug hover:underline underline-offset-4"
          >
            {product.name}
          </Link>
          <p className="mt-1.5 tnum text-[13px]">
            {onSale ? (
              <>
                <span className="font-semibold text-sale">{formatINR(lowest)}</span>
                <span className="ml-2 text-[12px] text-ink/40 line-through">{formatINR(product.compareAt!)}</span>
              </>
            ) : (
              <span className="text-ink/85">{formatINR(lowest)}</span>
            )}
          </p>
        </div>

        <button
          onClick={() => void onCardAction()}
          disabled={!available || busy}
          className={cn(
            "mt-3 flex h-[42px] w-full items-center justify-center gap-2 rounded-[10px] border text-[13.5px] font-medium transition-colors",
            available
              ? "border-ink/25 bg-white text-ink hover:border-forest hover:bg-forest hover:text-white"
              : "cursor-not-allowed border-ink/12 bg-tile text-ink/35"
          )}
        >
          {!available ? (
            "Sold out"
          ) : singleVariant ? (
            <>
              <ShoppingBag size={14} /> Quick add
            </>
          ) : (
            "Select options"
          )}
        </button>
      </article>

      {quickOpen ? (
        <div className="fixed inset-0 z-[78] flex items-end justify-center bg-ink/50 sm:items-center" role="dialog" aria-modal="true" aria-label={`Add ${product.name}`}>
          <button aria-label="Close" className="absolute inset-0" onClick={() => setQuickOpen(false)} />
          <div className="relative w-full max-w-md rounded-t-2xl bg-white p-6 fade-in sm:mb-0 sm:rounded-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/45">Quick add</p>
                <h3 className="mt-1 font-display text-[26px] font-semibold leading-tight">{product.name}</h3>
              </div>
              <button onClick={() => setQuickOpen(false)} className="icon-btn" aria-label="Close quick add">
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 space-y-2">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  disabled={v.available === 0 || busy}
                  onClick={() => void addToBag(v.id)}
                  className="flex w-full items-center justify-between rounded-[10px] border border-ink/15 px-4 py-3 text-left transition-colors hover:border-forest disabled:opacity-40"
                >
                  <span>
                    <span className="block text-[13.5px] font-medium">{v.title}</span>
                    <span className="mt-0.5 block text-[11px] text-ink/45">
                      {v.available === 0 ? "Sold out" : `${v.available} in stock`}
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="tnum text-[13.5px] font-semibold">{formatINR(v.price)}</span>
                    <ShoppingBag size={14} className="text-ink/50" />
                  </span>
                </button>
              ))}
            </div>
            <Link
              href={`/product/${product.slug}`}
              onClick={() => setQuickOpen(false)}
              className="mt-4 block text-center text-[12.5px] font-medium text-ink/55 underline underline-offset-4"
            >
              View full details
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}
