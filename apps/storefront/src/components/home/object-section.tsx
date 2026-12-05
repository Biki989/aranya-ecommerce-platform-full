"use client";

import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const Product3D = dynamic(() => import("@/components/product/product-3d"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-forest-deep">
      <div className="h-10 w-10 animate-spin rounded-full border border-lime/30 border-t-lime" />
    </div>
  ),
});

export function ObjectSection() {
  return (
    <section className="bg-forest py-16 text-white md:py-24" aria-labelledby="object-heading">
      <div className="container-x grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="relative h-[380px] overflow-hidden rounded-xl bg-forest-deep lg:col-span-6 lg:h-[560px]">
          <Product3D type="jar" />
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-lime">The object</p>
          <h2 id="object-heading" className="display-lg mt-4 text-[clamp(34px,4.4vw,54px)] text-lime">
            A jar you can turn.
          </h2>
          <p className="mt-6 max-w-md text-[14px] leading-[1.8] text-white/65">
            Heavy glass, a black lid and honey that catches the light. The object is part of the ritual —
            we keep the label minimal so the harvest speaks first. Turn it, and the honey moves.
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 border-t border-white/15">
            {[
              ["Harvest", "Spring 2026"],
              ["Net weight", "500 g"],
              ["Material", "Amber glass"],
              ["Batch", "Coded by hand"],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3 border-b border-white/12 py-3">
                <dt className="text-[10px] uppercase tracking-[0.16em] text-white/40">{k}</dt>
                <dd className="text-[12.5px] text-white/80">{v}</dd>
              </div>
            ))}
          </dl>

          <Link href="/product/wild-forest-honey" className="btn btn-light mt-8">
            Shop Wild Forest Honey <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
