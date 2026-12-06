import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { sessionDb } from "@/lib/server/db";
import { authConfigured, siteUrl } from "@/lib/server/env";
import { sameOrigin, limited, body, failure } from "@/lib/server/http";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    if (!authConfigured())
      return NextResponse.json(
        {
          error:
            "A área do cliente ainda está em configuração. Fale com a LF CDs.",
        },
        { status: 503 },
      );
    const { email } = z
      .object({ email: z.email().max(254) })
      .strict()
      .parse(await body(req));
    const normalized = email.trim().toLowerCase();
    await limited(
      `auth:${createHash("sha256").update(normalized).digest("hex")}`,
      3,
      900,
    );
    const ip = req.headers.get("x-vercel-forwarded-for") || "local";
    await limited(
      `auth-ip:${createHash("sha256").update(ip).digest("hex")}`,
      15,
      900,
    );
    const db = await sessionDb();
    await db.auth.signInWithOtp({
      email: normalized,
      options: {
        emailRedirectTo: `${siteUrl()}/auth/callback`,
        shouldCreateUser: true,
      },
    });
    return NextResponse.json({
      message:
        "Se o envio estiver disponível, você receberá um link seguro. Confira também o spam.",
    });
  } catch (e) {
    return failure(e);
  }
}
