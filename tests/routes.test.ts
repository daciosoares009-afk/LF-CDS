import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { createHmac } from "node:crypto";
const mock = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@/lib/server/db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/lib/server/db")>();
  return { ...actual, adminDb: () => mock };
});
import { POST as webhook } from "../src/app/api/webhooks/mercadopago/route";
import { GET as worker } from "../src/app/api/cron/emails/route";
import { body } from "../src/lib/server/http";
it("limita leitura de payload sem depender de Content-Length", async () => {
  await expect(
    body(
      new Request("https://lf.example/api", {
        method: "POST",
        body: JSON.stringify({ data: "x".repeat(17000) }),
      }),
    ),
  ).rejects.toMatchObject({ status: 413 });
});
it("trata JSON inválido sem retornar detalhes internos", async () => {
  await expect(
    body(
      new Request("https://lf.example/api", {
        method: "POST",
        body: "invalid",
      }),
    ),
  ).rejects.toMatchObject({ status: 400 });
});
const secret = "secret-for-tests";
beforeEach(() => {
  vi.stubEnv("MERCADO_PAGO_WEBHOOK_SECRET", secret);
  vi.stubEnv("MERCADO_PAGO_ACCESS_TOKEN", "test-token");
  vi.stubEnv("MERCADO_PAGO_COLLECTOR_ID", "77");
  vi.stubEnv("PAYMENT_MODE", "test");
  vi.stubEnv("CRON_SECRET", "cron-secret");
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("EMAIL_FROM", "test@example.test");
  mock.rpc.mockReset();
  mock.from.mockReset();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
function notification(invalid = false) {
  const ts = String(Date.now());
  const v = createHmac("sha256", secret)
    .update(`id:123;request-id:r1;ts:${ts};`)
    .digest("hex");
  return new Request(
    "https://lf.example/api/webhooks/mercadopago?data.id=123",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-request-id": "r1",
        "x-signature": `ts=${ts},v1=${invalid ? "0".repeat(64) : v}`,
      },
      body: JSON.stringify({ type: "payment", data: { id: "123" } }),
    },
  );
}
const payment = {
  id: 123,
  external_reference: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  transaction_amount: 24.99,
  transaction_amount_refunded: 0,
  currency_id: "BRL",
  collector_id: 77,
  live_mode: false,
  status: "approved",
  date_last_updated: "2026-12-03T12:00:00Z",
};
it("webhook inválido é negado antes de chamar o provedor ou banco", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  const response = await webhook(notification(true));
  expect(response.status).toBe(401);
  expect(fetch).not.toHaveBeenCalled();
  expect(mock.rpc).not.toHaveBeenCalled();
});
it("webhook consulta pagamento canônico e envia preço em centavos à transação", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(payment)));
  mock.rpc.mockResolvedValue({ data: true, error: null });
  expect((await webhook(notification())).status).toBe(200);
  expect(mock.rpc).toHaveBeenCalledWith(
    "apply_payment",
    expect.objectContaining({
      p_payment_id: "123",
      p_amount_cents: 2499,
      p_status: "approved",
    }),
  );
});
it.each([{ collector_id: 78 }, { currency_id: "USD" }, { live_mode: true }])(
  "webhook recusa recebedor, moeda ou ambiente incompatível %j",
  async (override) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ ...payment, ...override })),
    );
    expect((await webhook(notification())).status).toBe(400);
    expect(mock.rpc).not.toHaveBeenCalled();
  },
);
it("falha de e-mail mantém job em fila de retry em vez de registrar entrega", async () => {
  mock.rpc.mockResolvedValue({
    data: [
      {
        id: "job-1",
        order_id: "order-1",
        recipient: "buyer@example.test",
        kind: "approved",
        attempts: 1,
      },
    ],
    error: null,
  });
  const patches: unknown[] = [];
  mock.from.mockImplementation((table: string) => {
    if (table === "orders")
      return {
        select: () => ({
          eq: () => ({
            single: async () => ({
              data: {
                id: "order-1",
                user_id: "user-1",
                total_cents: 2499,
                status: "approved",
                order_items: [{ name: "Digital" }],
              },
              error: null,
            }),
          }),
        }),
      };
    if (table === "profiles")
      return {
        select: () => ({
          eq: () => ({ single: async () => ({ data: { name: "Cliente" } }) }),
        }),
      };
    return {
      update: (patch: unknown) => {
        patches.push(patch);
        return { eq: () => ({ eq: async () => ({ error: null }) }) };
      },
    };
  });
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response("unavailable", { status: 503 })),
  );
  const result = await worker(
    new Request("https://lf.example/api/cron/emails", {
      headers: { Authorization: "Bearer cron-secret" },
    }),
  );
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual({ sent: 0, failed: 1 });
  expect(patches).toContainEqual(
    expect.objectContaining({ status: "failed", locked_at: null }),
  );
  expect(patches).not.toContainEqual(
    expect.objectContaining({ status: "sent" }),
  );
});
it("worker de e-mail exige segredo antes de consultar a fila", async () => {
  expect(
    (await worker(new Request("https://lf.example/api/cron/emails"))).status,
  ).toBe(401);
  expect(mock.rpc).not.toHaveBeenCalled();
});
