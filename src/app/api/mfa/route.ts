import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, HttpError } from "@/lib/server/db";
import { sameOrigin, limited, body, failure } from "@/lib/server/http";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const { db, user } = await requireUser();
    await limited(`mfa:${user.id}`, 8, 300);
    const payload = z
      .discriminatedUnion("action", [
        z.object({ action: z.literal("enroll") }),
        z.object({
          action: z.literal("verify"),
          factorId: z.uuid(),
          code: z.string().regex(/^\d{6}$/),
        }),
      ])
      .parse(await body(req));
    if (payload.action === "enroll") {
      const { data: factors, error: listError } =
        await db.auth.mfa.listFactors();
      if (listError) throw listError;
      const verified = factors.totp.find((f) => f.status === "verified");
      if (verified) return NextResponse.json({ factorId: verified.id });
      for (const factor of factors.all.filter(
        (f) => f.factor_type === "totp" && f.status === "unverified",
      )) {
        await db.auth.mfa.unenroll({ factorId: factor.id });
      }
      const { data, error } = await db.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "LF CDs",
      });
      if (error) throw error;
      return NextResponse.json(
        { factorId: data.id, qr: data.totp.qr_code },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    const { error } = await db.auth.mfa.challengeAndVerify({
      factorId: payload.factorId,
      code: payload.code,
    });
    if (error) throw new HttpError(400, "Código inválido ou expirado.");
    return NextResponse.json({ message: "Segundo fator verificado." });
  } catch (e) {
    return failure(e);
  }
}
