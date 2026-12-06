import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { beforeAll, afterAll, it, expect } from "vitest";
let db: PGlite;
const alice = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  bob = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  admin = "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  product = "22222222-2222-4222-8222-222222222222";
let orderId: string, versionId: string;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;grant usage on schema auth,public to anon,authenticated;grant execute on function auth.uid(),auth.jwt() to anon,authenticated;`,
  );
  for (const file of readdirSync("supabase/migrations").sort()) {
    await db.exec(
      readFileSync(`supabase/migrations/${file}`, "utf8").replace(
        "create extension if not exists pgcrypto;",
        "-- gen_random_uuid is built in to PostgreSQL",
      ),
    );
  }
  await db.exec(readFileSync("supabase/seed.sql", "utf8"));
  await db.query("insert into auth.users(id) values($1),($2),($3)", [
    alice,
    bob,
    admin,
  ]);
  await db.query("update public.profiles set role='admin' where id=$1", [
    admin,
  ]);
  await db.query(
    "update public.products set rights_confirmed=true,status='published',available=true where id=$1",
    [product],
  );
  const rep = await db.query<{ id: string }>(
    "insert into public.repertoires(product_id,name) values($1,'Digital') returning id",
    [product],
  );
  const version = await db.query<{ id: string }>(
    "insert into public.repertoire_versions(repertoire_id,version,object_key,bytes,sha256,status) values($1,'v1','private/file.zip',100,$2,'published') returning id",
    [rep.rows[0].id, "a".repeat(64)],
  );
  versionId = version.rows[0].id;
});
afterAll(async () => {
  await db?.close();
});
it("carrinho rejeita IDs repetidos e não permite produto físico no checkout digital", async () => {
  await expect(
    db.query("select public.create_cart_order($1,$2,$3::uuid[],$4)", [
      alice,
      "alice@example.test",
      [product, product],
      crypto.randomUUID(),
    ]),
  ).rejects.toThrow("duplicate_product");
  await expect(
    db.query("select public.create_cart_order($1,$2,$3::uuid[],$4)", [
      alice,
      "alice@example.test",
      ["11111111-1111-4111-8111-111111111111"],
      crypto.randomUUID(),
    ]),
  ).rejects.toThrow("product_unavailable");
});
it("metadados públicos não expõem chaves de objeto ou versões em rascunho", async () => {
  await db.exec("set role anon");
  try {
    const result = await db.query<Record<string, unknown>>(
      "select * from public.catalog_versions()",
    );
    expect(result.rows).toHaveLength(1);
    expect(Object.keys(result.rows[0]).sort()).toEqual([
      "product_id",
      "updated_at",
      "version",
    ]);
    await expect(
      db.query("select object_key from public.repertoire_versions"),
    ).rejects.toThrow();
  } finally {
    await db.exec("reset role");
  }
});
it("calcula preço no banco e reaproveita pedido pela chave, sem duplicar itens", async () => {
  const params = [
    alice,
    "alice@example.test",
    product,
    "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  ];
  const first = await db.query<{ id: string }>(
    "select public.create_order($1,$2,$3,$4) as id",
    params,
  );
  orderId = first.rows[0].id;
  const second = await db.query<{ id: string }>(
    "select public.create_order($1,$2,$3,$4) as id",
    params,
  );
  expect(second.rows[0].id).toBe(orderId);
  const result = await db.query<{ total_cents: number }>(
    "select total_cents from public.orders where id=$1",
    [orderId],
  );
  expect(result.rows[0].total_cents).toBe(2499);
  const count = await db.query<{ n: number }>(
    "select count(*)::int as n from public.order_items where order_id=$1",
    [orderId],
  );
  expect(count.rows[0].n).toBe(1);
});
it("não libera pendência, recusa valor adulterado, aprova uma única vez e revoga no estorno", async () => {
  async function apply(
    status: string,
    amount: number,
    key: string,
    date: string,
  ) {
    return db.query(
      "select public.apply_payment($1,$2,$3,$4,$5,$6) as changed",
      [orderId, "pay-1", status, amount, date, key],
    );
  }
  await apply("pending", 2499, "event-pending", "2026-12-03T10:00:00Z");
  expect(
    (await db.query("select * from public.entitlements")).rows,
  ).toHaveLength(0);
  await expect(
    apply("approved", 1, "event-bad", "2026-12-03T10:01:00Z"),
  ).rejects.toThrow("payment_mismatch");
  await apply("approved", 2499, "event-approved", "2026-12-03T10:02:00Z");
  await apply("approved", 2499, "event-approved", "2026-12-03T10:02:00Z");
  const ent = await db.query<{ id: string }>(
    "select id from public.entitlements",
  );
  expect(ent.rows).toHaveLength(1);
  expect(
    (
      await db.query("select * from public.authorize_download($1,$2)", [
        bob,
        ent.rows[0].id,
      ])
    ).rows,
  ).toHaveLength(0);
  expect(
    (
      await db.query("select * from public.authorize_download($1,$2)", [
        alice,
        ent.rows[0].id,
      ])
    ).rows,
  ).toHaveLength(1);
  await apply("refunded", 2499, "event-refund", "2026-12-03T10:03:00Z");
  expect(
    (
      await db.query("select * from public.authorize_download($1,$2)", [
        alice,
        ent.rows[0].id,
      ])
    ).rows,
  ).toHaveLength(0);
  await apply("approved", 2499, "stale-approval", "2026-12-03T10:02:00Z");
  const state = await db.query<{ status: string }>(
    "select status from public.orders where id=$1",
    [orderId],
  );
  expect(state.rows[0].status).toBe("refunded");
});
it("RLS impede leitura de pedidos alheios e escalada de papel", async () => {
  await db.exec(`set role authenticated;set request.jwt.claim.sub='${bob}';`);
  try {
    expect((await db.query("select * from public.orders")).rows).toHaveLength(
      0,
    );
    await expect(
      db.query("update public.profiles set role='admin' where id=$1", [bob]),
    ).rejects.toThrow();
    await expect(
      db.query("select public.create_order($1,$2,$3,$4)", [
        bob,
        "bob@example.test",
        product,
        crypto.randomUUID(),
      ]),
    ).rejects.toThrow();
  } finally {
    await db.exec("reset role");
  }
});
it("admin exige AAL2 e escreve alterações com auditoria na mesma transação", async () => {
  await db.exec(
    `set role authenticated;set request.jwt.claim.sub='${admin}';set request.jwt.claims='{"aal":"aal1"}';`,
  );
  try {
    await expect(
      db.query("select * from public.admin_metrics()"),
    ).rejects.toThrow("forbidden");
    await db.exec(`set request.jwt.claims='{"aal":"aal2"}';`);
    expect(
      (await db.query("select * from public.admin_metrics()")).rows,
    ).toHaveLength(1);
    const data = {
      slug: "teste-controlado",
      name: "Teste de controle",
      description: "Teste",
      type: "digital",
      price_cents: 1234,
      promotional_price_cents: null,
      capacity_gb: null,
      compatibility: "Verificar",
      available: false,
      status: "draft",
      rights_confirmed: false,
      images: [],
    };
    await db.query("select public.save_product($1)", [JSON.stringify(data)]);
    expect(
      (
        await db.query(
          "select * from public.audit_logs where action='product.save'",
        )
      ).rows,
    ).toHaveLength(1);
  } finally {
    await db.exec("reset role");
  }
});
it("limita abuso e recupera fila de e-mail com tentativas controladas", async () => {
  expect(
    (
      await db.query<{ allowed: boolean }>(
        "select public.consume_rate_limit('test',1,60) as allowed",
      )
    ).rows[0].allowed,
  ).toBe(true);
  expect(
    (
      await db.query<{ allowed: boolean }>(
        "select public.consume_rate_limit('test',1,60) as allowed",
      )
    ).rows[0].allowed,
  ).toBe(false);
  const first = await db.query("select * from public.claim_emails()");
  expect(first.rows.length).toBeGreaterThan(0);
  expect(
    (await db.query("select * from public.claim_emails()")).rows,
  ).toHaveLength(0);
});
it("acesso expirado não emite link e download registra autorização", async () => {
  await db.query(
    "update public.entitlements set revoked_at=null,expires_at=now()-interval '1 minute' where user_id=$1",
    [alice],
  );
  await db.query("update public.orders set status='approved' where id=$1", [
    orderId,
  ]);
  const ent = await db.query<{ id: string }>(
    "select id from public.entitlements where user_id=$1",
    [alice],
  );
  expect(
    (
      await db.query("select * from public.authorize_download($1,$2)", [
        alice,
        ent.rows[0].id,
      ])
    ).rows,
  ).toHaveLength(0);
  expect((await db.query("select * from public.downloads")).rows).toHaveLength(
    1,
  );
  expect(versionId).toBeTruthy();
});
it("carrinho cria um pedido com vários itens, preços oficiais e entitlement por versão", async () => {
  const second = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
  await db.query(
    "insert into public.products(id,slug,name,description,type,price_cents,rights_confirmed,status,available) values($1,'segundo-produto-de-teste','Produto de teste SQL','Fixture isolada','digital',3000,true,'published',true)",
    [second],
  );
  const rep = await db.query<{ id: string }>(
    "insert into public.repertoires(product_id,name) values($1,'Fixture SQL') returning id",
    [second],
  );
  await db.query(
    "insert into public.repertoire_versions(repertoire_id,version,object_key,bytes,sha256,status) values($1,'teste','test-only/second.zip',200,$2,'published')",
    [rep.rows[0].id, "b".repeat(64)],
  );
  const key = crypto.randomUUID();
  const result = await db.query<{ id: string }>(
    "select public.create_cart_order($1,$2,$3::uuid[],$4) as id",
    [bob, "bob@example.test", [product, second], key],
  );
  const id = result.rows[0].id;
  const repeated = await db.query<{ id: string }>(
    "select public.create_cart_order($1,$2,$3::uuid[],$4) as id",
    [bob, "bob@example.test", [second, product], key],
  );
  expect(repeated.rows[0].id).toBe(id);
  expect(
    (
      await db.query<{ total_cents: number }>(
        "select total_cents from public.orders where id=$1",
        [id],
      )
    ).rows[0].total_cents,
  ).toBe(5499);
  await expect(
    db.query("select public.create_cart_order($1,$2,$3::uuid[],$4)", [
      bob,
      "bob@example.test",
      [product],
      key,
    ]),
  ).rejects.toThrow("idempotency_conflict");
  await db.query(
    "select public.apply_payment($1,'cart-payment','approved',5499,'2026-12-03T15:00:00Z','cart-approved')",
    [id],
  );
  expect(
    (
      await db.query(
        "select e.id from public.entitlements e join public.order_items i on i.id=e.order_item_id where i.order_id=$1",
        [id],
      )
    ).rows,
  ).toHaveLength(2);
});
