import { test, expect } from "@playwright/test";
test("busca central encontra produtos e navegação filtra a modalidade", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("searchbox", { name: "Buscar produtos", exact: true })
    .fill("Pendrive 16GB");
  await page
    .getByRole("button", { name: "Buscar produtos", exact: true })
    .click();
  await expect(page).toHaveURL(/catalogo\?q=/);
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(page.locator(".product-card h3")).toHaveText("Pendrive 16GB");
  await page.goto("/catalogo?tipo=digital");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(page.locator(".product-card h3")).toHaveText(
    "Atualização por link",
  );
});
test("carrinho persiste IDs, permite revisão e remoção sem simular pagamentos", async ({
  page,
}) => {
  await page.goto("/produtos/atualizacao-por-link");
  await page
    .getByRole("button", { name: "Adicionar ao carrinho", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: "Carrinho, 1 itens", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Ver no carrinho", exact: true })
    .click();
  await expect(page.locator(".cart-item")).toHaveCount(1);
  await expect(page.locator(".order-summary .total dd")).toHaveText("R$ 24,99");
  await page.reload();
  await expect(page.locator(".cart-item")).toHaveCount(1);
  await page.screenshot({
    path: `test-results/visual/${test.info().project.name}/carrinho-preenchido.png`,
    fullPage: true,
  });
  await page.getByRole("link", { name: "Revisar compra", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Venda online indisponível" }),
  ).toBeDisabled();
  await page.screenshot({
    path: `test-results/visual/${test.info().project.name}/checkout-revisao.png`,
    fullPage: true,
  });
  await page
    .getByRole("link", { name: "Voltar ao carrinho", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Remover Atualização por link", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Seu carrinho está vazio." }),
  ).toBeVisible();
});
test("páginas públicas compartilham identidade, fontes locais e layout sem overflow", async ({
  page,
}) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const paths = [
    "/",
    "/catalogo",
    "/produtos/pendrive-16gb",
    "/produtos/atualizacao-por-link",
    "/produtos/atualizacao-assistida",
    "/carrinho",
    "/checkout",
    "/entrar",
    "/informacoes/termos",
    "/informacoes/privacidade",
    "/informacoes/trocas",
    "/informacoes/entrega",
    "/informacoes/acesso",
    "/informacoes/contato",
    "/conta",
    "/admin",
    "/admin/pedidos/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "/pagina-inexistente",
  ];
  for (const path of paths) {
    await page.goto(path);
    if (path === "/conta" || path.startsWith("/admin"))
      await page.waitForURL(/\/entrar/, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("main h1")).toHaveCount(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      `Overflow em ${path}`,
    ).toBe(true);
    expect(
      await page
        .locator("body")
        .evaluate((el) => getComputedStyle(el).fontFamily),
    ).toContain("Inter");
    const filename =
      path === "/" ? "inicio" : path.slice(1).replaceAll("/", "-");
    await page.screenshot({
      path: `test-results/visual/${test.info().project.name}/${filename}.png`,
      fullPage: true,
    });
    if (path === "/")
      await page.screenshot({
        path: `test-results/visual/${test.info().project.name}/inicio-viewport.png`,
      });
  }
  expect(errors).toEqual([]);
});
