"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product, Category } from "@/lib/catalog";
import { cn } from "@/lib/utils";

type VariantRow = {
  id?: string;
  title: string;
  sku: string;
  priceRupees: number;
  stock: number;
  weight: number;
};

export function ProductEditor({
  product,
  categories,
}: {
  product: Product | null;
  categories: Category[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: product?.name ?? "",
    subtitle: product?.subtitle ?? "",
    description: product?.description ?? "",
    categoryId: product?.categoryId ?? categories[0]?.id ?? "",
    priceRupees: product ? product.price / 100 : 0,
    compareAtRupees: product?.compareAt ? product.compareAt / 100 : "",
    taxRateBp: product?.taxRateBp ?? 1800,
    hsn: product?.hsn ?? "",
    status: product?.status ?? "draft",
    featured: product?.featured ?? false,
    bestseller: product?.bestseller ?? false,
    isNew: product?.isNew ?? false,
    origin: product?.origin ?? "",
    shelfLife: product?.shelfLife ?? "",
    usage: product?.usage ?? "",
    images: product?.images.join("\n") ?? "",
    ingredients: product?.ingredients.join("\n") ?? "",
    badges: product?.badges.join("\n") ?? "",
  });
  const [variants, setVariants] = useState<VariantRow[]>(
    product?.variants.map((v) => ({
      id: v.id,
      title: v.title,
      sku: v.sku,
      priceRupees: v.price / 100,
      stock: v.stock,
      weight: v.weight,
    })) ?? [{ title: "Standard", sku: "", priceRupees: 0, stock: 0, weight: 0 }]
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function set(key: keyof typeof form, value: string | number | boolean) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save(status: "published" | "draft") {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: product?.id,
          ...form,
          status,
          compareAtRupees: form.compareAtRupees === "" ? null : Number(form.compareAtRupees),
          variants: variants.map((v) => ({ ...v, priceRupees: Number(v.priceRupees), stock: Number(v.stock), weight: Number(v.weight) })),
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; id?: string };
      if (!data.ok) {
        setMessage(data.error ?? "Could not save.");
        return;
      }
      setMessage("Saved.");
      router.refresh();
      if (!product && data.id) router.push(`/admin/products/${data.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-3">
        <section className="space-y-4 border border-ink/12 bg-white p-5 xl:col-span-2">
          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Details</p>
          <label className="block">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Name</span>
            <input className="field bg-white" value={form.name} onChange={(e) => set("name", e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Subtitle</span>
            <input className="field bg-white" value={form.subtitle} onChange={(e) => set("subtitle", e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Description</span>
            <textarea className="field bg-white" rows={7} value={form.description} onChange={(e) => set("description", e.target.value)} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Category</span>
              <select className="field bg-white" value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Status</span>
              <select className="field bg-white" value={form.status} onChange={(e) => set("status", e.target.value)}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Price (₹)</span>
              <input className="field bg-white" type="number" step="0.01" min="0" value={form.priceRupees} onChange={(e) => set("priceRupees", Number(e.target.value))} />
            </label>
            <label className="block">
              <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Compare-at (₹, optional)</span>
              <input className="field bg-white" type="number" step="0.01" min="0" value={form.compareAtRupees} onChange={(e) => set("compareAtRupees", e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">GST rate (basis points, 1800 = 18%)</span>
              <input className="field bg-white" type="number" value={form.taxRateBp} onChange={(e) => set("taxRateBp", Number(e.target.value))} />
            </label>
            <label className="block">
              <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">HSN code</span>
              <input className="field bg-white" value={form.hsn} onChange={(e) => set("hsn", e.target.value)} />
            </label>
          </div>
          <div className="flex flex-wrap gap-5">
            {(["featured", "bestseller", "isNew"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2 text-[11px]">
                <input type="checkbox" checked={form[k]} onChange={(e) => set(k, e.target.checked)} className="h-4 w-4 accent-[#17191F]" />
                {k === "isNew" ? "New arrival" : k}
              </label>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block"><span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Origin</span><input className="field bg-white" value={form.origin} onChange={(e) => set("origin", e.target.value)} /></label>
            <label className="block"><span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Shelf life</span><input className="field bg-white" value={form.shelfLife} onChange={(e) => set("shelfLife", e.target.value)} /></label>
          </div>
          <label className="block"><span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Usage</span><textarea className="field bg-white" rows={3} value={form.usage} onChange={(e) => set("usage", e.target.value)} /></label>
        </section>

        <aside className="space-y-5">
          <section className="border border-ink/12 bg-white p-5">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Media &amp; content</p>
            <label className="mt-3 block"><span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Image paths (one per line)</span><textarea className="field bg-white" rows={4} value={form.images} onChange={(e) => set("images", e.target.value)} /></label>
            <label className="mt-3 block"><span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Ingredients (one per line)</span><textarea className="field bg-white" rows={4} value={form.ingredients} onChange={(e) => set("ingredients", e.target.value)} /></label>
            <label className="mt-3 block"><span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">Badges (one per line)</span><textarea className="field bg-white" rows={2} value={form.badges} onChange={(e) => set("badges", e.target.value)} /></label>
          </section>

          <section className="border border-ink/12 bg-white p-5">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Variants</p>
            <div className="mt-3 space-y-3">
              {variants.map((v, i) => (
                <div key={v.id ?? `new-${i}`} className="space-y-2 border border-ink/12 p-3">
                  <input className="field h-9 bg-white text-[11px]" placeholder="Title (e.g. 500 g)" value={v.title} onChange={(e) => setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                  <input className="field h-9 bg-white text-[11px]" placeholder="SKU" value={v.sku} onChange={(e) => setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, sku: e.target.value } : x)))} />
                  <div className="grid grid-cols-3 gap-2">
                    <input className="field h-9 bg-white text-[11px]" type="number" placeholder="Price ₹" value={v.priceRupees} onChange={(e) => setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, priceRupees: Number(e.target.value) } : x)))} />
                    <input className="field h-9 bg-white text-[11px]" type="number" placeholder="Stock" value={v.stock} onChange={(e) => setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, stock: Number(e.target.value) } : x)))} />
                    <input className="field h-9 bg-white text-[11px]" type="number" placeholder="Weight g" value={v.weight} onChange={(e) => setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, weight: Number(e.target.value) } : x)))} />
                  </div>
                  {variants.length > 1 ? (
                    <button
                      onClick={() => setVariants((vs) => vs.filter((_, j) => j !== i))}
                      className="font-mono text-[8px] uppercase tracking-[0.1em] text-red-700 underline underline-offset-2"
                    >
                      Remove variant
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
            <button
              onClick={() => setVariants((vs) => [...vs, { title: "", sku: "", priceRupees: form.priceRupees, stock: 0, weight: 0 }])}
              className="mt-3 font-mono text-[8px] uppercase tracking-[0.12em] text-cobalt underline underline-offset-2"
            >
              Add variant
            </button>
          </section>
        </aside>
      </div>

      {message ? (
        <p className={cn("border px-3 py-2 text-[11px]", message === "Saved." ? "border-honey/40 bg-honey/10 text-ink" : "border-red-200 bg-red-50 text-red-700")}>
          {message}
        </p>
      ) : null}

      <div className="flex gap-2">
        <button onClick={() => void save("published")} disabled={busy} className="btn btn-primary btn-sm">Save &amp; publish</button>
        <button onClick={() => void save("draft")} disabled={busy} className="btn btn-outline btn-sm">Save draft</button>
        <button type="button" onClick={() => router.back()} className="btn btn-outline btn-sm">Cancel</button>
      </div>
    </div>
  );
}
