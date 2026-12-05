import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow text-honey-deep">404 — Not found</p>
      <h1 className="display-xl mt-5 max-w-3xl text-[clamp(48px,9vw,110px)]">
        This page has <span className="italic text-cobalt">wandered off.</span>
      </h1>
      <p className="mt-6 max-w-md text-[14px] leading-relaxed text-ink/55">
        The address may have changed, or the page may never have existed. The collection is still where you left it.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-primary">
          Shop the collection <ArrowRight size={14} />
        </Link>
        <Link href="/" className="btn btn-outline">
          Back home
        </Link>
      </div>
    </section>
  );
}
