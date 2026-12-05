import type { Metadata } from "next";
import { body, display, mono } from "@/lib/fonts";
import "./globals.css";
import { StoreProvider } from "@/components/store/store-context";
import { StoreChrome } from "@/components/layout/store-chrome";
import { Footer } from "@/components/layout/footer";
import { getAnnouncement } from "@/lib/content";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aranya — The Art of Nature",
    template: "%s — Aranya",
  },
  description:
    "Single-origin raw honey, cold-pressed oils and small-batch handmade soap. GST invoices, shipping across India, cash on delivery.",
  keywords: ["honey", "raw honey", "handmade soap", "cold pressed oil", "gift set", "Aranya"],
  openGraph: {
    type: "website",
    siteName: "Aranya",
    title: "Aranya — The Art of Nature",
    description: "Raw honey, cold-pressed oils and small-batch soap, made slowly.",
    images: [{ url: "/images/hero-honey.webp", width: 1600, height: 914 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aranya — The Art of Nature",
    description: "Raw honey, cold-pressed oils and small-batch soap, made slowly.",
    images: ["/images/hero-honey.webp"],
  },
  icons: { icon: "/favicon.svg" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} ${mono.variable}`}>
      <body className="grain">
        <StoreProvider>
          <StoreChrome announcement={getAnnouncement()} footer={<Footer />}>{children}</StoreChrome>
        </StoreProvider>
      </body>
    </html>
  );
}
