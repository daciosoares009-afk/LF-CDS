import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { adminDb, HttpError } from "@/lib/server/db";
import { required, siteUrl } from "@/lib/server/env";
import { failure } from "@/lib/server/http";
import { orderEmail } from "@/lib/email";
export const maxDuration = 300;
export async function GET(req: Request) {
  try {
    const expected = Buffer.from(`Bearer ${required("CRON_SECRET")}`);
    const actual = Buffer.from(req.headers.get("authorization") || "");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected))
      throw new HttpError(401, "Não autorizado.");
    required("RESEND_API_KEY");
    required("EMAIL_FROM");
    const db = adminDb();
    const { data: jobs, error } = await db.rpc("claim_emails");
    if (error) throw error;
    let sent = 0,
      failed = 0;
    for (const job of jobs || []) {
      try {
        const { data: o, error: readError } = await db
          .from("orders")
          .select("id,user_id,total_cents,status,order_items(name)")
          .eq("id", job.order_id)
          .single();
        if (readError || !o) throw new Error("order_missing");
        if (
          [
            "approved",
            "pending",
            "rejected",
            "cancelled",
            "refunded",
            "charged_back",
          ].includes(job.kind) &&
          job.kind !== o.status
        ) {
          const { error: skipError } = await db
            .from("email_logs")
            .update({
              status: "superseded",
              provider_id: "superseded",
              locked_at: null,
            })
            .eq("id", job.id)
            .eq("attempts", job.attempts);
          if (skipError) throw skipError;
          continue;
        }
        const { data: profile } = await db
          .from("profiles")
          .select("name")
          .eq("id", o.user_id)
          .single();
        const template = orderEmail({
          name: profile?.name || "",
          orderId: o.id,
          product: o.order_items.map((i) => i.name).join(", "),
          totalCents: o.total_cents,
          status: job.kind,
          site: siteUrl(),
        });
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${required("RESEND_API_KEY")}`,
            "Content-Type": "application/json",
            "Idempotency-Key": job.id,
          },
          body: JSON.stringify({
            from: required("EMAIL_FROM"),
            to: [job.recipient],
            ...template,
          }),
          signal: AbortSignal.timeout(12000),
        });
        if (!response.ok) throw new Error("email_provider_failed");
        const result = await response.json();
        const { error: saveError } = await db
          .from("email_logs")
          .update({ status: "sent", provider_id: result.id, locked_at: null })
          .eq("id", job.id)
          .eq("attempts", job.attempts);
        if (saveError) throw saveError;
        sent++;
      } catch {
        failed++;
        await db
          .from("email_logs")
          .update({
            status: "failed",
            locked_at: null,
            next_attempt_at: new Date(
              Date.now() + Math.min(3600, 60 * 2 ** job.attempts) * 1000,
            ).toISOString(),
          })
          .eq("id", job.id)
          .eq("attempts", job.attempts);
      }
    }
    return NextResponse.json(
      { sent, failed },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return failure(e);
  }
}
