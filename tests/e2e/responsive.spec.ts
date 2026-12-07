import { test, expect } from "@playwright/test";

test("páginas principais não criam rolagem horizontal em telas variadas", async ({ page }) => {
  for (const path of [
    "/",
    "/catalogo",
    "/carrinho",
    "/checkout",
    "/produtos/atualizacao-por-link",
    "/entrar",
  ]) {
    await page.goto(path);
    await expect(page.locator("main[aria-busy='true']")).toHaveCount(0);
    await expect(page.locator("main#conteudo").first()).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, `${path} excedeu a largura em ${dimensions.viewport}px`).toBeLessThanOrEqual(dimensions.viewport);
  }
});

test("menu e sugestões da busca cabem no viewport móvel", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith("mobile"));
  await page.goto("/");
  await page.locator("#store-search").focus();
  await expect(page.getByRole("heading", { name: "Explore por categoria" })).toBeVisible();
  let dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  await page.locator("#store-search").fill("Pendrive 16GB");
  await expect(page.getByRole("option", { name: /Pendrive 16GB/ })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/produtos\/pendrive-16gb/);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Abrir menu" }).click();
  await expect(page.getByRole("navigation", { name: "Principal" })).toBeVisible();
  dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});
