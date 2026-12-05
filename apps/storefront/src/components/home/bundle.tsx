import Image from "next/image";
import Link from "next/link";
import { getProductBySlug } from "@/lib/catalog";
import { formatINR } from "@/lib/money";
import { AddToCartButton } from "@/components/product/add-to-cart";

export function Bundle() {
  const set = getProductBySlug("the-ritual-set");
  if (!set) return null;
  const variant = set.variants[0];

  return (
    <section className="bg-forest text-white" aria-labelledby="bundle-heading">
      <div className="grid items-stretch gap-0 lg:grid-cols-12">
        <div className="relative min-h-[320px] lg:col-span-6 lg:min-h-[560px]">
          <Image
            src={set.images[0]}
            alt="The Ritual Set — honey, soap and oil in a gift box"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center px-6 py-14 sm:px-10 lg:col-span-6 lg:px-16 lg:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-lime">The gift set</p>
          <h2 id="bundle-heading" className="display-lg mt-4 text-[clamp(34px,4.4vw,56px)] text-lime">
            The Ritual Set.
          </h2>
          <p className="mt-5 max-w-md text-[14px] leading-[1.8] text-white/65">
            Wild Forest Honey, Lavender &amp; Oatmeal soap and Sweet Almond Oil, boxed together.
            Assembled to order in a rigid keepsake box.
          </p>

          <ul className="mt-6 space-y-2 text-[13px] text-white/60">
            <li>— 250 g Wild Forest Honey</li>
            <li>— 100 g Lavender &amp; Oatmeal soap</li>
            <li>— 100 ml Sweet Almond Oil</li>
          </ul>

          <div className="mt-7 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-[38px] font-semibold leading-none">{formatINR(set.price)}</span>
            <span className="text-[13px] text-white/50 line-through">{formatINR(set.compareAt ?? 0)}</span>
            <span className="rounded-full bg-lime px-3 py-1 text-[11px] font-semibold text-forest">
              Save {Math.round((1 - set.price / (set.compareAt ?? set.price)) * 100)}%
            </span>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <AddToCartButton variantId={variant.id} label="Add the set" className="btn-light" />
            <Link href={`/product/${set.slug}`} className="btn btn-outline text-white/80 hover:text-white">
              View details
            </Link>
          </div>
          <p className="mt-4 text-[11px] text-white/40">
            Complimentary gift note at checkout
          </p>
        </div>
      </div>
    </section>
  );
}
