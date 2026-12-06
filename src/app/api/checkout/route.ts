import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, HttpError, requireUser } from "@/lib/server/db";
import { sameOrigin, limited, body, failure } from "@/lib/server/http";
import { required, siteUrl } from "@/lib/server/env";
import { checkoutUrl } from "@/lib/payments";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    if (process.env.PAYMENTS_ENABLED !== "true")
      throw new HttpError(
        503,
        "As vendas online ainda não estão habilitadas. Consulte o atendimento.",
      );
    const { user } = await requireUser();
    await limited(`checkout:${user.id}`, 5, 60);
    const selection = z
      .union([
        z.object({ productId: z.uuid() }).strict(),
        z
          .object({
            productIds: z
              .array(z.uuid())
              .min(1)
              .max(20)
              .refine((ids) => new Set(ids).size === ids.length),
          })
          .strict(),
      ])
      .parse(await body(req));
    const key = z.uuid().parse(req.headers.get("idempotency-key"));
    const db = adminDb();
    const { data: orderId, error } =
      "productId" in selection
        ? await db.rpc("create_order", {
            p_user_id: user.id,
            p_email: user.email,
            p_product_id: selection.productId,
            p_key: key,
          })
        : await db.rpc("create_cart_order", {
            p_user_id: user.id,
            p_email: user.email,
            p_product_ids: selection.productIds,
            p_key: key,
          });
    if (error)
      throw new HttpError(
        409,
        "Produto indisponível ou solicitação incompatível.",
      );
    const { data: order, error: readError } = await db
      .from("orders")
      .select(
        "id,total_cents,checkout_url,status,created_at,order_items(product_id,name,unit_price_cents)",
      )
      .eq("id", orderId)
      .single();
    if (readError || !order) throw readError;
    if (
      order.status !== "pending" ||
      Date.now() - new Date(order.created_at).getTime() > 86400000
    )
      throw new HttpError(409, "Este pedido não pode mais abrir um checkout.");
    const mode = process.env.PAYMENT_MODE || "test";
    if (order.checkout_url)
      return NextResponse.json({ url: checkoutUrl(order.checkout_url, mode) });
    const origin = siteUrl();
    const accessToken = required("MERCADO_PAGO_ACCESS_TOKEN");
    const { data: claim, error: claimError } = await db
      .from("orders")
      .update({ checkout_started_at: new Date().toISOString() })
      .eq("id", orderId)
      .is("checkout_started_at", null)
      .select("id")
      .maybeSingle();
    if (claimError) throw claimError;
    if (!claim)
      throw new HttpError(
        409,
        "Este checkout já está em processamento. Consulte seus pedidos ou o atendimento antes de repetir a compra.",
      );
    const response = await fetch(
      "https://api.mercadopago.com/checkout/preferences",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          "X-Idempotency-Key": orderId,
        },
        body: JSON.stringify({
          external_reference: orderId,
          items: order.order_items.map((item) => ({
            id: item.product_id,
            title: item.name,
            quantity: 1,
            currency_id: "BRL",
            unit_price: item.unit_price_cents / 100,
          })),
          payer: { email: user.email },
          notification_url: `${origin}/api/webhooks/mercadopago`,
          back_urls: {
            success: `${origin}/conta?retorno=pagamento`,
            pending: `${origin}/conta?retorno=pendente`,
            failure: `${origin}/conta?retorno=falha`,
          },
          expires: true,
          expiration_date_to: new Date(
            new Date(order.created_at).getTime() + 86400000,
          ).toISOString(),
        }),
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok)
      throw new HttpError(
        502,
        "O provedor não conseguiu abrir o checkout. Tente novamente mais tarde.",
      );
    const result = await response.json();
    const url = checkoutUrl(
      mode === "production" ? result.init_point : result.sandbox_init_point,
      mode,
    );
    const { error: saveError } = await db
      .from("orders")
      .update({ checkout_url: url, provider_preference_id: String(result.id) })
      .eq("id", orderId)
      .is("checkout_url", null);
    if (saveError) throw saveError;
    return NextResponse.json(
      { url },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return failure(e);
  }
}
