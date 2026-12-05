import type { Metadata } from "next";
import { ContactForm } from "@/components/store/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about an order, an ingredient or a wholesale enquiry — write to us.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-x pb-20 pt-10 md:pb-28">
      <header className="border-b border-ink/15 pb-6">
        <p className="eyebrow text-ink/45">Support</p>
        <h1 className="display-xl mt-2 text-[clamp(40px,6vw,80px)]">
          Write to <span className="italic text-cobalt">us.</span>
        </h1>
        <p className="mt-4 max-w-lg text-[13px] leading-relaxed text-ink/55">
          Order help, ingredient questions, wholesale or press. A person reads every message — we reply within
          one working day, Monday to Saturday.
        </p>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
        <aside className="space-y-6 lg:col-span-4 lg:col-start-9">
          <div className="border border-ink/12 bg-cream p-5">
            <p className="eyebrow text-ink/45">Email</p>
            <p className="mt-2 font-display text-[22px]">care@aranya.in</p>
            <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/40">Replies within one working day</p>
          </div>
          <div className="border border-ink/12 p-5">
            <p className="eyebrow text-ink/45">Studio</p>
            <p className="mt-2 text-[12px] leading-relaxed text-ink/65">
              Aranya Botanicals<br />
              14, Estate Road, Kothrud<br />
              Pune, Maharashtra 411038
            </p>
            <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/40">Visits by appointment</p>
          </div>
          <div className="border border-ink/12 p-5">
            <p className="eyebrow text-ink/45">Hours</p>
            <p className="mt-2 text-[12px] leading-relaxed text-ink/65">Monday – Saturday<br />10:00 – 18:00 IST</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
