import { NextResponse } from "next/server";
import { sessionDb } from "@/lib/server/db";
import { siteUrl } from "@/lib/server/env";
import { sameOrigin, failure } from "@/lib/server/http";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    await (await sessionDb()).auth.signOut();
    return NextResponse.redirect(`${siteUrl()}/`, 303);
  } catch (e) {
    return failure(e);
  }
}
