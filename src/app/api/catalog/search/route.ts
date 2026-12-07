import { NextRequest, NextResponse } from "next/server";
import { slugify } from "@/lib/catalog";
import { getCatalog } from "@/lib/server/catalog";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim().slice(0, 100) || "";
  if (!query) return NextResponse.json([]);
  const { products } = await getCatalog();
  const term = slugify(query);
  const results = products
    .filter((product) => slugify(`${product.name} ${product.description}`).includes(term))
    .slice(0, 6)
    .map(({ id, slug, name, type }) => ({ id, slug, name, type }));
  return NextResponse.json(results, { headers: { "Cache-Control": "private, no-store" } });
}
