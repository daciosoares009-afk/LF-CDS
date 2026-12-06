import { createHmac, timingSafeEqual } from "node:crypto";
export type PaymentState =
  | "approved"
  | "pending"
  | "rejected"
  | "cancelled"
  | "refunded"
  | "charged_back";
export function paymentState(status: string, refunded = 0): PaymentState {
  if (refunded > 0) return "refunded"; // conservatively revoke for partial refunds; review by finance
  if (
    ["approved", "rejected", "cancelled", "refunded", "charged_back"].includes(
      status,
    )
  )
    return status as PaymentState;
  if (["pending", "in_process", "authorized", "in_mediation"].includes(status))
    return "pending";
  throw new Error("Unsupported payment status");
}
export function validSignature({
  signature,
  requestId,
  dataId,
  secret,
  now = Date.now(),
}: {
  signature: string;
  requestId: string;
  dataId: string;
  secret: string;
  now?: number;
}) {
  const parts = Object.fromEntries(
    signature.split(",").map((v) => v.trim().split("=")),
  );
  if (
    !parts.ts ||
    !/^\d+$/.test(parts.ts) ||
    !parts.v1 ||
    !/^[a-f0-9]{64}$/i.test(parts.v1) ||
    !requestId ||
    !dataId
  )
    return false;
  const timestamp = Number(parts.ts);
  const ms = timestamp < 1e12 ? timestamp * 1000 : timestamp;
  if (!Number.isSafeInteger(timestamp) || Math.abs(now - ms) > 300000)
    return false;
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${parts.ts};`;
  const expected = createHmac("sha256", secret).update(manifest).digest();
  return timingSafeEqual(expected, Buffer.from(parts.v1, "hex"));
}
export function checkoutUrl(value: string, mode: string) {
  const url = new URL(value);
  const expected =
    mode === "production"
      ? "www.mercadopago.com.br"
      : "sandbox.mercadopago.com.br";
  if (url.protocol !== "https:" || url.hostname !== expected)
    throw new Error("Invalid checkout host");
  return url.href;
}
