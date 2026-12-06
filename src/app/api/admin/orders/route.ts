import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, adminDb, HttpError } from "@/lib/server/db";
import { sameOrigin, limited, body, failure } from "@/lib/server/http";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const { db, user } = await requireAdmin();
    await limited(`admin-orders:${user.id}`, 20);
    const p = z
      .discriminatedUnion("action", [
        z.object({
          action: z.literal("shipment"),
          orderId: z.uuid(),
          carrier: z.string().max(100),
          tracking: z.string().max(100),
          status: z.enum(["preparing", "shipped", "delivered", "returned"]),
        }),
        z.object({
          action: z.literal("resend"),
          orderId: z.uuid(),
          reason: z.string().trim().min(10).max(500),
        }),
      ])
      .parse(await body(req));
    if (p.action === "shipment") {
      const { error } = await db.rpc("update_shipment", {
        p_order_id: p.orderId,
        p_carrier: p.carrier,
        p_tracking: p.tracking,
        p_status: p.status,
      });
      if (error) throw error;
    } else {
      const service = adminDb();
      const { data: o } = await service
        .from("orders")
        .select("email,status")
        .eq("id", p.orderId)
        .single();
      if (!o) throw new HttpError(404, "Pedido não encontrado.");
      const { error } = await service.from("email_logs").insert({
        order_id: p.orderId,
        kind: o.status,
        recipient: o.email,
        dedupe_key: `resend:${p.orderId}:${crypto.randomUUID()}`,
      });
      if (error) throw error;
      await service.from("audit_logs").insert({
        actor_id: user.id,
        action: "email.resend",
        entity_id: p.orderId,
        details: { reason: p.reason },
      });
    }
    return NextResponse.json({ message: "Solicitação registrada." });
  } catch (e) {
    return failure(e);
  }
}
