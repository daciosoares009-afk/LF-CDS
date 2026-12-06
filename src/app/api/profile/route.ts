import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/server/db";
import { sameOrigin, limited, body, failure } from "@/lib/server/http";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const { db, user } = await requireUser();
    await limited(`profile:${user.id}`, 10);
    const { name } = z
      .object({ name: z.string().trim().max(120) })
      .strict()
      .parse(await body(req));
    const { error } = await db
      .from("profiles")
      .update({ name })
      .eq("id", user.id);
    if (error) throw error;
    return NextResponse.json({ message: "Perfil atualizado." });
  } catch (e) {
    return failure(e);
  }
}
