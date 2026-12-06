import "server-only";
import { createClient } from "@supabase/supabase-js";
import { authConfigured } from "./env";
import { legacyProducts, type Product } from "@/lib/catalog";
export async function getCatalog(): Promise<{
  products: Product[];
  configured: boolean;
}> {
  if (!authConfigured()) return { products: legacyProducts, configured: false };
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );
  const { data, error } = await db
    .from("products")
    .select(
      "id,slug,name,description,type,price_cents,promotional_price_cents,capacity_gb,compatibility,available,status,updated_at,images,product_categories(category_id)",
    )
    .eq("status", "published")
    .order("created_at");
  if (error) throw new Error("catalog_unavailable");
  const versions = await db.rpc("catalog_versions");
  if (versions.error) throw new Error("catalog_versions_unavailable");
  return {
    products: data.map((p) => {
      const version = (
        versions.data as {
          product_id: string;
          version: string;
          updated_at: string;
        }[]
      ).find((v) => v.product_id === p.id);
      return {
        ...p,
        version: version?.version || null,
        version_updated_at: version?.updated_at || null,
        category_ids: p.product_categories.map((c) => c.category_id),
      };
    }) as Product[],
    configured: true,
  };
}
