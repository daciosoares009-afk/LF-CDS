import { NextResponse } from "next/server";
import { z } from "zod";
import { required } from "@/lib/server/env";
import { adminDb, HttpError } from "@/lib/server/db";
import { body, failure } from "@/lib/server/http";
import { paymentState, validSignature } from "@/lib/payments";
export async function POST(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get("data.id") || "";
    if (
      !validSignature({
        signature: req.headers.get("x-signature") || "",
        requestId: req.headers.get("x-request-id") || "",
        dataId: id,
        secret: required("MERCADO_PAGO_WEBHOOK_SECRET"),
      })
    )
      throw new HttpError(401, "Notificação inválida.");
    const notification = z
      .object({
        type: z.string(),
        data: z.object({ id: z.union([z.string(), z.number()]) }),
      })
      .parse(await body(req));
    if (notification.type !== "payment")
      return NextResponse.json({ received: true });
    if (String(notification.data.id) !== id || !/^\d+$/.test(id))
      throw new HttpError(400, "Identificador inválido.");
    const response = await fetch(
      `https://api.mercadopago.com/v1/payments/${id}`,
      {
        headers: {
          Authorization: `Bearer ${required("MERCADO_PAGO_ACCESS_TOKEN")}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
      },
    );
    if (!response.ok)
      throw new HttpError(502, "Não foi possível consultar o pagamento.");
    const p = await response.json();
    const orderId = z.uuid().parse(p.external_reference);
    const live = process.env.PAYMENT_MODE === "production";
    const amount = Math.round(Number(p.transaction_amount) * 100);
    if (
      String(p.id) !== id ||
      p.currency_id !== "BRL" ||
      String(p.collector_id) !== required("MERCADO_PAGO_COLLECTOR_ID") ||
      p.live_mode !== live ||
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      Math.abs(Number(p.transaction_amount) * 100 - amount) > 0.001 ||
      !Number.isFinite(Date.parse(p.date_last_updated))
    )
      throw new HttpError(400, "Pagamento incompatível.");
    const status = paymentState(
      p.status,
      Number(p.transaction_amount_refunded || 0),
    );
    const { error } = await adminDb().rpc("apply_payment", {
      p_order_id: orderId,
      p_payment_id: id,
      p_status: status,
      p_amount_cents: amount,
      p_updated_at: p.date_last_updated,
      p_event_key: `${id}:${p.date_last_updated}:${status}`,
    });
    if (error) throw new HttpError(409, "Pagamento não conciliado.");
    return NextResponse.json({ received: true });
  } catch (e) {
    return failure(e);
  }
}
