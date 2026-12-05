import type { Metadata } from "next";
import { getContent, getSetting } from "@/lib/content";
import { ContentEditor } from "@/components/admin/content-editor";

export const metadata: Metadata = { title: "Content", robots: { index: false, follow: false } };

export default function AdminContentPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Storefront</p>
        <h1 className="mt-1 font-display text-[32px]">Content</h1>
      </div>
      <ContentEditor
        initialHero={getContent("hero")}
        initialFaqs={getContent("faqs")}
        announcement={getSetting("announcement")}
      />
    </div>
  );
}
