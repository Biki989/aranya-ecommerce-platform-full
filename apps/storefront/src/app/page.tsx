import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { Bestsellers } from "@/components/home/bestsellers";
import { CategoryGrid } from "@/components/home/category-grid";
import { Featured } from "@/components/home/featured";
import { Story } from "@/components/home/story";
import { Marquee } from "@/components/home/marquee";
import { Bundle } from "@/components/home/bundle";
import { IngredientsExplorer } from "@/components/home/ingredients-explorer";
import { ObjectSection } from "@/components/home/object-section";
import { Reviews } from "@/components/home/reviews";
import { FaqSection } from "@/components/home/faq";
import { getContent, type IngredientsContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Aranya — The Art of Nature",
  description:
    "Single-origin raw honey, cold-pressed oils and small-batch handmade soap. Shop the collection with GST invoices, shipping across India and cash on delivery.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const ingredients = getContent<IngredientsContent>("ingredients");

  return (
    <>
      <Hero />
      <Bestsellers />
      <CategoryGrid />
      <Featured />
      <Story />
      <Marquee />
      <Bundle />
      {ingredients ? <IngredientsExplorer data={ingredients} /> : null}
      <ObjectSection />
      <Reviews />
      <FaqSection />
    </>
  );
}
