import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, HttpError, requireAdmin } from "@/lib/server/db";
import { sameOrigin, limited, body, failure } from "@/lib/server/http";
import { signedUpload } from "@/lib/server/storage";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const { user } = await requireAdmin();
    await limited(`upload:${user.id}`, 5, 300);
    const p = z
      .object({
        productId: z.uuid(),
        version: z.string().regex(/^[a-zA-Z0-9._-]{1,60}$/),
        bytes: z
          .number()
          .int()
          .positive()
          .max(5 * 1024 ** 3),
        sha256: z.string().regex(/^[a-f0-9]{64}$/),
      })
      .strict()
      .parse(await body(req));
    const db = adminDb();
    const { data: product } = await db
      .from("products")
      .select("id")
      .eq("id", p.productId)
      .single();
    if (!product) throw new HttpError(404, "Produto não encontrado.");
    let { data: rep } = await db
      .from("repertoires")
      .select("id")
      .eq("product_id", p.productId)
      .limit(1)
      .maybeSingle();
    if (!rep) {
      const { data, error } = await db
        .from("repertoires")
        .insert({ product_id: p.productId, name: "Repertório do produto" })
        .select("id")
        .single();
      if (error) throw error;
      rep = data;
    }
    const key = `products/${p.productId}/${p.version}/${randomUUID()}.zip`;
    const { data: version, error } = await db
      .from("repertoire_versions")
      .insert({
        repertoire_id: rep!.id,
        version: p.version,
        object_key: key,
        bytes: p.bytes,
        sha256: p.sha256,
        status: "quarantine",
      })
      .select("id")
      .single();
    if (error)
      throw new HttpError(409, "Versão já existente ou dados inválidos.");
    const url = await signedUpload(key, p.sha256);
    const { error: auditError } = await db.from("audit_logs").insert({
      actor_id: user.id,
      action: "version.upload_requested",
      entity_id: version.id,
    });
    if (auditError) throw auditError;
    return NextResponse.json(
      {
        url,
        versionId: version.id,
        checksumBase64: Buffer.from(p.sha256, "hex").toString("base64"),
        message:
          "Upload autorizado por 5 minutos. A versão permanecerá em quarentena até verificação de integridade e varredura.",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return failure(e);
  }
}
