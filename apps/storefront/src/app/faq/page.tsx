import type { Metadata } from "next";
import Link from "next/link";
import { FaqSection } from "@/components/home/faq";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Shipping, COD, returns, GST invoices and product care — answered plainly.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      <section className="container-x pb-4 pt-10 md:pt-14">
        <p className="eyebrow text-ink/45">Help centre</p>
        <h1 className="display-xl mt-3 max-w-3xl text-[clamp(42px,7vw,92px)]">
          Asked &amp; <span className="italic text-cobalt">answered.</span>
        </h1>
        <p className="mt-5 max-w-xl text-[13px] leading-relaxed text-ink/55">
          The questions we hear most, answered without the runaround. Anything else, write to us.
        </p>
      </section>
      <FaqSection />
      <section className="container-x pb-20 md:pb-28">
        <div className="flex flex-col items-start justify-between gap-4 border-t border-ink/15 pt-6 sm:flex-row sm:items-center">
          <p className="font-display text-[24px]">Still need a hand?</p>
          <Link href="/contact" className="btn btn-primary btn-sm">Contact support</Link>
        </div>
      </section>
    </>
  );
}
