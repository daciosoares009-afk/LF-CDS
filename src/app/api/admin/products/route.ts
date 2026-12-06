import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/server/db";
import { sameOrigin, limited, body, failure } from "@/lib/server/http";
const schema = z
  .object({
    id: z.uuid().optional(),
    slug: z
      .string()
      .regex(/^[a-z0-9-]+$/)
      .max(150),
    name: z.string().trim().min(1).max(150),
    description: z.string().max(5000),
    type: z.enum(["physical", "digital", "update", "combo"]),
    price_cents: z.number().int().positive().max(10000000),
    promotional_price_cents: z.number().int().positive().nullable(),
    capacity_gb: z.number().int().positive().nullable(),
    compatibility: z.string().max(1000),
    available: z.boolean(),
    status: z.enum(["draft", "published", "archived"]),
    rights_confirmed: z.boolean(),
    images: z
      .array(
        z.string().regex(/^\/products\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i),
      )
      .max(5),
    categories: z
      .array(z.string().regex(/^[a-z0-9-]+$/))
      .max(25)
      .default([]),
  })
  .strict()
  .refine(
    (p) =>
      !p.promotional_price_cents || p.promotional_price_cents < p.price_cents,
  )
  .refine((p) => p.status !== "published" || p.rights_confirmed);
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const { db, user } = await requireAdmin();
    await limited(`admin-products:${user.id}`, 30);
    const data = schema.parse(await body(req));
    const { data: id, error } = await db.rpc("save_product", { p_data: data });
    if (error) throw error;
    return NextResponse.json({
      id,
      message: "Produto salvo com registro de auditoria.",
    });
  } catch (e) {
    return failure(e);
  }
}
