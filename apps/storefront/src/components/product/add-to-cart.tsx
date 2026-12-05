"use client";

import { ShoppingBag } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useStore } from "@/components/store/store-context";

export function AddToCartButton({
  variantId,
  label = "Add to bag",
  className,
  full,
}: {
  variantId: string;
  label?: string;
  className?: string;
  full?: boolean;
}) {
  const { refresh, toast, setCartOpen } = useStore();
  const [busy, setBusy] = useState(false);

  return (
    <button
      disabled={busy}
      onClick={async () => {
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
            toast("Added to your bag");
            setCartOpen(true);
          } else {
            toast(data.error ?? "Could not add this item.");
          }
        } finally {
          setBusy(false);
        }
      }}
      className={cn("btn btn-primary", full && "btn-full", className)}
    >
      <ShoppingBag size={14} /> {busy ? "Adding…" : label}
    </button>
  );
}
