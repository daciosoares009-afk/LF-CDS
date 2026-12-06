import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, HttpError, requireUser } from "@/lib/server/db";
import { sameOrigin, limited, failure, body } from "@/lib/server/http";
import { signedDownload } from "@/lib/server/storage";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const { user } = await requireUser();
    await limited(`download:${user.id}`, 10, 60);
    const { entitlementId } = z
      .object({ entitlementId: z.uuid() })
      .strict()
      .parse(await body(req));
    const { data, error } = await adminDb().rpc("authorize_download", {
      p_user_id: user.id,
      p_entitlement_id: entitlementId,
    });
    if (error) throw error;
    if (!data?.[0]?.object_key)
      throw new HttpError(403, "Repertório não autorizado ou acesso expirado.");
    const url = await signedDownload(data[0].object_key);
    return NextResponse.json(
      { url, expiresIn: 120 },
      {
        headers: {
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer",
        },
      },
    );
  } catch (e) {
    return failure(e);
  }
}
