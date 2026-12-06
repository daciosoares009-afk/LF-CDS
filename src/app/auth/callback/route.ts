import { NextResponse } from "next/server";
import { sessionDb } from "@/lib/server/db";
import { siteUrl } from "@/lib/server/env";
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code");
  if (code) {
    const db = await sessionDb();
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${siteUrl()}/conta`);
  }
  return NextResponse.redirect(`${siteUrl()}/entrar?erro=link`);
}
