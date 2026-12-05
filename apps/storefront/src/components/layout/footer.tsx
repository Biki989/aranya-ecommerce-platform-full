import Link from "next/link";
import { AtSign, Mail, Phone, MapPin } from "lucide-react";
import { getContent, type FooterContent } from "@/lib/content";
import NewsletterForm from "./newsletter-form";

export function Footer() {
  const footer = getContent<FooterContent>("footer") ?? {
    blurb: "",
    columns: [],
    legal: [],
    note: "",
  };

  return (
    <footer className="relative overflow-hidden bg-forest text-white">
      <div className="container-x pt-16 pb-8 md:pt-20">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1.2fr]">
          <div>
            <p className="font-display text-[34px] font-semibold leading-none">Aranya</p>
            <p className="mt-6 max-w-[320px] text-[13.5px] leading-relaxed text-white/60">{footer.blurb}</p>

            <div className="mt-8">
              <p className="text-[14px] font-semibold text-white/90">The slow letter</p>
              <p className="mt-2 max-w-[300px] text-[12.5px] leading-relaxed text-white/55">
                Harvest notes, small-batch releases and nothing else. About once a month.
              </p>
              <NewsletterForm />
            </div>
          </div>

          <div>
            <p className="font-display text-[19px] font-semibold text-white/90">Information</p>
            <ul className="mt-5 space-y-3">
              {footer.columns.flatMap((col) => col.links).slice(0, 6).map((l) => (
                <li key={`${l.label}-${l.href}`}>
                  <Link href={l.href} className="text-[13.5px] text-white/65 transition-colors hover:text-lime">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-display text-[19px] font-semibold text-white/90">Reach us</p>
            <ul className="mt-5 space-y-3.5 text-[13.5px] text-white/65">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-lime/80" />
                <span>Aranya Botanicals, Units 4–5, Green Park Colony, Indore 452001, MP</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="shrink-0 text-lime/80" />
                <a href="mailto:hello@aranya.in" className="transition-colors hover:text-lime">hello@aranya.in</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="shrink-0 text-lime/80" />
                <a href="tel:+919876543210" className="transition-colors hover:text-lime">+91 98765 43210</a>
              </li>
              <li className="flex items-center gap-2.5 pt-1">
                <AtSign size={15} className="shrink-0 text-lime/80" />
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="transition-colors hover:text-lime">
                  @aranya.natural
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/12 pt-6">
          {["UPI", "Visa", "Mastercard", "Net banking", "COD"].map((p) => (
            <span
              key={p}
              className="rounded-md border border-white/15 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-white/45"
            >
              {p}
            </span>
          ))}
          <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-white/30">
            GST invoices on every order
          </span>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {footer.legal.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="text-[11px] text-white/40 transition-colors hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </div>
          <p className="text-[11px] text-white/30">
            © {new Date().getFullYear()} Aranya Botanicals Pvt. Ltd.
          </p>
        </div>
        <p className="mt-4 max-w-3xl text-[10px] leading-relaxed text-white/25">{footer.note}</p>
      </div>
    </footer>
  );
}
