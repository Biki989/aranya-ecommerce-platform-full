import type { Metadata } from "next";
import { CartView } from "@/components/store/cart-view";

export const metadata: Metadata = {
  title: "Your bag",
  description: "Review your bag and proceed to checkout.",
  alternates: { canonical: "/cart" },
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <div className="container-x pb-20 pt-10 md:pb-28">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-6">
        <div>
          <p className="eyebrow text-ink/45">Your selection</p>
          <h1 className="display-xl mt-2 text-[clamp(40px,6vw,80px)]">
            The <span className="italic text-cobalt">bag.</span>
          </h1>
        </div>
        <p className="max-w-xs pb-1 font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-ink/40">
          Complimentary shipping over ₹999 · GST invoice included
        </p>
      </header>
      <div className="mt-8">
        <CartView />
      </div>
    </div>
  );
}
