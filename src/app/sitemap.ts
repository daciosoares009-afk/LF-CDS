import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/server/catalog";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const { products, configured } = await getCatalog();
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/catalogo`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/feedbacks`, changeFrequency: "monthly", priority: 0.5 },
    ...(configured
      ? products.map((p) => ({
          url: `${base}/produtos/${p.slug}`,
          lastModified: p.updated_at || undefined,
          changeFrequency: "weekly" as const,
          priority: 0.8,
        }))
      : []),
  ];
}
