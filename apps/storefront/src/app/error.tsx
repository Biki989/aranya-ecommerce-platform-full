"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-x flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow text-honey-deep">Something went wrong</p>
      <h1 className="display-lg mt-5 max-w-2xl text-[clamp(40px,6vw,80px)]">
        The page could not be <span className="italic text-cobalt">completed.</span>
      </h1>
      <p className="mt-5 max-w-md text-[13px] leading-relaxed text-ink/55">
        Your cart and account are safe. Try again, or continue shopping from the collection.
      </p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="btn btn-primary">
          Try again
        </button>
        <Link href="/shop" className="btn btn-outline">
          Shop
        </Link>
      </div>
    </section>
  );
}
