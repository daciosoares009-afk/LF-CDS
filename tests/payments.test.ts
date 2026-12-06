import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { validSignature, paymentState, checkoutUrl } from "../src/lib/payments";
import { orderEmail } from "../src/lib/email";
import { categories, legacyProducts } from "../src/lib/catalog";
import { siteUrl } from "../src/lib/server/env";
import { vi } from "vitest";
it("permite teste de produção em loopback, mas exige HTTPS para domínio remoto", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://127.0.0.1:3000");
  expect(siteUrl()).toBe("http://127.0.0.1:3000");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://lf.example");
  expect(() => siteUrl()).toThrow();
  vi.unstubAllEnvs();
});
describe("assinaturas e estados financeiros", () => {
  const now = 1796330000000,
    ts = String(now),
    secret = "test-secret",
    requestId = "request-1",
    dataId = "1234";
  const signature = `ts=${ts},v1=${createHmac("sha256", secret).update(`id:${dataId};request-id:${requestId};ts:${ts};`).digest("hex")}`;
  it("aceita HMAC válido e rejeita alteração de ID, assinatura e replay antigo", () => {
    expect(validSignature({ signature, requestId, dataId, secret, now })).toBe(
      true,
    );
    expect(
      validSignature({ signature, requestId, dataId: "999", secret, now }),
    ).toBe(false);
    expect(
      validSignature({
        signature: "ts=1,v1=invalid",
        requestId,
        dataId,
        secret,
        now,
      }),
    ).toBe(false);
    expect(
      validSignature({
        signature,
        requestId,
        dataId,
        secret,
        now: now + 301000,
      }),
    ).toBe(false);
  });
  it("aceita timestamp em segundos e normaliza ID alfanumérico", () => {
    const ts = String(now / 1000);
    const sig = `ts=${ts},v1=${createHmac("sha256", secret).update(`id:abc;request-id:${requestId};ts:${ts};`).digest("hex")}`;
    expect(
      validSignature({ signature: sig, requestId, dataId: "ABC", secret, now }),
    ).toBe(true);
  });
  it("diferencia aprovação, pendência, recusa e reembolso parcial", () => {
    expect(paymentState("approved")).toBe("approved");
    expect(paymentState("in_process")).toBe("pending");
    expect(paymentState("rejected")).toBe("rejected");
    expect(paymentState("approved", 1)).toBe("refunded");
    expect(() => paymentState("inventado")).toThrow();
  });
  it("bloqueia checkout fora do domínio do gateway ou ambiente escolhido", () => {
    expect(
      checkoutUrl("https://sandbox.mercadopago.com.br/checkout/v1/a", "test"),
    ).toContain("sandbox");
    expect(() => checkoutUrl("https://evil.test", "test")).toThrow();
    expect(() =>
      checkoutUrl("https://www.mercadopago.com.br.evil.test", "production"),
    ).toThrow();
    expect(() =>
      checkoutUrl("http://www.mercadopago.com.br", "production"),
    ).toThrow();
  });
});
it("escapa conteúdo dinâmico dos e-mails e usa conta em vez de link público de arquivo", () => {
  const email = orderEmail({
    name: "<script>alert(1)</script>",
    orderId: "id",
    product: "<img src=x>",
    totalCents: 2499,
    status: "approved",
    site: "https://lf.example",
  });
  expect(email.html).not.toContain("<script>");
  expect(email.html).toContain("&lt;img");
  expect(email.html).toContain("https://lf.example/conta");
  expect(email.html).toContain("https://lf.example/social/whatsapp.png");
  expect(email.text).toContain("24,99");
});
it("preserva 25 categorias únicas e os preços históricos sem habilitar venda", () => {
  expect(categories).toHaveLength(25);
  expect(new Set(categories.map((c) => c.id)).size).toBe(25);
  expect(legacyProducts.map((p) => p.price_cents)).toEqual([6999, 2499, 2999]);
  expect(
    legacyProducts.every((p) => !p.available && p.status === "draft"),
  ).toBe(true);
});
