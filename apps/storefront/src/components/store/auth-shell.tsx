import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100vh-101px)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/lifestyle-stone.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-12 text-porcelain">
          <Link href="/" className="font-display text-[30px] tracking-[0.04em]">ARANYA</Link>
          <div>
            <p className="eyebrow text-honey/80">The art of nature</p>
            <p className="mt-4 max-w-sm font-display text-[38px] leading-[1.1]">
              Small-batch honey, soap and oils, kept honest.
            </p>
            <p className="mt-4 max-w-sm font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-porcelain/45">
              GST invoices · Shipping across India · 7-day returns
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-16 md:px-12">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/45 hover:text-ink">
            <ArrowLeft size={12} /> Back to the shop
          </Link>
          <p className="eyebrow text-ink/45">Account</p>
          <h1 className="display-lg mt-2 text-[clamp(34px,4vw,52px)]">{title}</h1>
          <p className="mt-2 text-[13px] text-ink/55">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
