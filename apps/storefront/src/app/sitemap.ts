import type { MetadataRoute } from "next";
import { getAllProducts, getCategories } from "@/lib/catalog";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.aranya.example";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    { path: "/", priority: 1, changeFrequency: "weekly" as const },
    { path: "/shop", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/ingredients", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/journal", priority: 0.5, changeFrequency: "weekly" as const },
    { path: "/reviews", priority: 0.5, changeFrequency: "weekly" as const },
    { path: "/faq", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.5, changeFrequency: "yearly" as const },
    { path: "/privacy-policy", priority: 0.2, changeFrequency: "yearly" as const },
    { path: "/terms", priority: 0.2, changeFrequency: "yearly" as const },
    { path: "/shipping-policy", priority: 0.2, changeFrequency: "yearly" as const },
    { path: "/returns-policy", priority: 0.2, changeFrequency: "yearly" as const },
    { path: "/cancellation-policy", priority: 0.2, changeFrequency: "yearly" as const },
  ];

  return [
    ...staticPages.map((p) => ({ url: `${BASE}${p.path}`, lastModified: new Date(), changeFrequency: p.changeFrequency, priority: p.priority })),
    ...getCategories().map((c) => ({ url: `${BASE}/category/${c.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...getAllProducts().map((p) => ({ url: `${BASE}/product/${p.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
