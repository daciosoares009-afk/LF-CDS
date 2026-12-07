import { test, expect } from "@playwright/test";
test("catálogo público pesquisa e limpa filtros sem inventar versões", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: "SEU REPERTÓRIO. NA POTÊNCIA CERTA.",
    }),
  ).toBeVisible();
  await expect(page.locator(".brand-intro")).toHaveCount(0, { timeout: 2500 });
  await expect(page.locator(".repertoire-card")).toHaveCount(25);
  await page.screenshot({
    path: `test-results/home-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page
    .getByRole("searchbox", { name: "Pesquisar repertório" })
    .fill("romanticas");
  await expect(page.locator(".repertoire-card")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Românticas do Baú" }),
  ).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Pesquisar repertório" })
    .fill("inexistente");
  await expect(
    page.getByRole("heading", { name: "Nenhum estilo encontrado" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  await expect(page.locator(".repertoire-card")).toHaveCount(25);
});
test("menu mobile, detalhes, FAQ e configuração explícita da conta", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  if (testInfo.project.name.startsWith("mobile")) {
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await expect(
      page.getByRole("navigation", { name: "Principal" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Todos os produtos" }).click();
    await expect(page).toHaveURL(/catalogo/);
  }
  await page.locator(".site-header .account-link").click();
  await expect(page).toHaveURL(/entrar/);
  await expect(
    page.getByText("A área do cliente está em configuração."),
  ).toBeVisible();
  await page.goto("/produtos/atualizacao-por-link");
  await expect(
    page.getByRole("button", { name: "Venda online indisponível" }),
  ).toBeDisabled();
  await page.goto("/");
  const question = page.getByText("Como recupero uma compra anterior?", {
    exact: true,
  });
  await question.click();
  await expect(
    page.getByText(
      "Acesse Minha conta com o mesmo e-mail verificado da compra.",
      { exact: false },
    ),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
test("checkout bloqueado sem credenciais e CSP presente", async ({
  request,
}) => {
  const page = await request.get("/");
  expect(page.headers()["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  const denied = await request.post("/api/checkout", {
    headers: { origin: "https://evil.test" },
    data: { productId: "22222222-2222-4222-8222-222222222222" },
  });
  expect(denied.status()).toBe(403);
  const unavailable = await request.post("/api/checkout", {
    headers: { origin: "http://localhost:3000" },
    data: { productId: "22222222-2222-4222-8222-222222222222" },
  });
  expect(unavailable.status()).toBe(503);
});
