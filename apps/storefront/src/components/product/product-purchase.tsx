"use client";

import { useState } from "react";
import { Heart, ShoppingBag, Rotate3D } from "lucide-react";
import type { Product, Variant } from "@/lib/catalog";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useStore } from "@/components/store/store-context";
import { ProductGallery } from "./product-gallery";
import dynamic from "next/dynamic";

const Product3D = dynamic(() => import("./product-3d"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-ink-deep">
      <div className="h-10 w-10 animate-spin rounded-full border border-honey/30 border-t-honey" />
    </div>
  ),
});

export function ProductPurchase({ product }: { product: Product }) {
  const { refresh, toast, setCartOpen } = useStore();
  const [variant, setVariant] = useState<Variant>(product.variants[0]);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [show3d, setShow3d] = useState(false);

  const modelType = product.categoryId === "cat_honey" ? "jar" : product.categoryId === "cat_oils" ? "bottle" : "soap";

  async function addToBag() {
    setBusy(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "add", variantId: variant.id, qty }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (data.ok) {
        await refresh();
        toast(`${product.name} added to your bag`);
        setCartOpen(true);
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
      toast("Sign in to save this to your wishlist");
      return;
    }
    if (res.ok) {
      setSaved(true);
      toast("Saved to wishlist");
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-7">
        {show3d ? (
          <div className="relative aspect-[4/5] overflow-hidden bg-ink-deep lg:sticky lg:top-[130px]">
            <Product3D type={modelType} />
            <button
              onClick={() => setShow3d(false)}
              className="absolute left-4 top-4 border border-porcelain/25 px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-porcelain/70 backdrop-blur transition-colors hover:border-porcelain hover:text-porcelain"
            >
              Back to photography
            </button>
          </div>
        ) : (
          <div className="lg:sticky lg:top-[130px]">
            <ProductGallery images={product.images} name={product.name} />
            <button
              onClick={() => setShow3d(true)}
              className="mt-3 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/50 transition-colors hover:text-ink"
            >
              <Rotate3D size={13} /> View in 3D — turn the object
            </button>
          </div>
        )}
      </div>

      <div className="lg:col-span-5">
        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink/45">
          {product.categoryId.replace("cat_", "")} · {product.origin}
        </p>
        <h1 className="display-lg mt-3 text-[clamp(36px,4.6vw,56px)]">{product.name}</h1>
        <p className="mt-3 font-display text-[20px] italic text-ink/65">{product.subtitle}</p>

        <div className="mt-4 flex items-center gap-3">
          <span className="tnum text-[22px] font-semibold">{formatINR(variant.price)}</span>
          {product.compareAt && variant.price === product.price && product.compareAt > variant.price ? (
            <span className="tnum text-[13px] text-ink/40 line-through">{formatINR(product.compareAt)}</span>
          ) : null}
          {variant.available > 0 && variant.available < 15 ? (
            <span className="bg-honey/15 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-honey-deep">
              Only {variant.available} left
            </span>
          ) : null}
        </div>
        <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Inclusive of GST</p>

        <p className="mt-6 text-[13px] leading-[1.8] text-ink/65">{product.description.split("\n\n")[0]}</p>

        <div className="mt-7">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/50">
              {product.variants[0]?.title ? "Size" : "Option"}
            </p>
            <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink/40">
              {variant.available > 0 ? `${variant.available} available` : "Sold out"}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <button
                key={v.id}
                onClick={() => setVariant(v)}
                disabled={v.available === 0}
                aria-pressed={variant.id === v.id}
                className={cn(
                  "border px-4 py-2.5 text-left transition-colors disabled:opacity-35",
                  variant.id === v.id
                    ? "border-ink bg-ink text-porcelain"
                    : "border-ink/20 text-ink hover:border-ink"
                )}
              >
                <span className="block text-[12px]">{v.title}</span>
                <span className={cn("mt-0.5 block font-mono text-[9px]", variant.id === v.id ? "text-porcelain/60" : "text-ink/45")}>
                  {formatINR(v.price)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-7 flex gap-2">
          <div className="flex items-center border border-ink/25">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="flex h-[52px] w-11 items-center justify-center text-lg disabled:opacity-30"
              disabled={qty <= 1}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="w-8 text-center font-mono text-[12px] tnum">{qty}</span>
            <button
              onClick={() => setQty((q) => Math.min(variant.available, q + 1))}
              className="flex h-[52px] w-11 items-center justify-center text-lg disabled:opacity-30"
              disabled={qty >= variant.available || qty >= 10}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          <button
            onClick={() => void addToBag()}
            disabled={busy || variant.available === 0}
            className="btn btn-primary flex-1 disabled:opacity-40"
          >
            <ShoppingBag size={15} /> {busy ? "Adding…" : variant.available === 0 ? "Sold out" : "Add to bag"}
          </button>
          <button
            onClick={() => void toggleWishlist()}
            className="flex h-[52px] w-[52px] items-center justify-center border border-ink/20 transition-colors hover:border-ink"
            aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart size={17} className={cn(saved && "fill-honey text-honey")} strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border border-ink/12 bg-cream p-4">
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">SKU</p>
            <p className="mt-1 text-[11px] text-ink/70">{variant.sku}</p>
          </div>
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">HSN</p>
            <p className="mt-1 text-[11px] text-ink/70">{product.hsn || "—"}</p>
          </div>
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">Shelf life</p>
            <p className="mt-1 text-[11px] text-ink/70">{product.shelfLife}</p>
          </div>
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">GST</p>
            <p className="mt-1 text-[11px] text-ink/70">{product.taxRateBp / 100}% included</p>
          </div>
        </div>

        <div className="mt-5 space-y-2 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/40">
          <p>— Complimentary shipping over ₹999</p>
          <p>— Cash on delivery where serviceable</p>
          <p>— 7-day returns on unopened products</p>
        </div>
      </div>
    </div>
  );
}
