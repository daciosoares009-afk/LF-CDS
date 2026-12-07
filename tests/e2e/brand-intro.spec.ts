import { test, expect } from "@playwright/test";

test("apresenta a logo original uma vez por sessão e centraliza no viewport", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const intro = page.locator(".brand-intro");
  const logo = intro.locator("img");
  await expect(intro).toBeVisible();
  await expect(logo).toHaveAttribute("src", "/logo-lf.jpeg");
  await expect(logo).toHaveCSS("animation-name", "brand-intro-spin");
  const slogan = intro.locator(".brand-intro-slogan");
  await expect(slogan).toHaveCSS("animation-name", "brand-intro-slogan-in");
  const sequence = await page.evaluate(() => {
    const spin = getComputedStyle(document.querySelector(".brand-intro-logo")!);
    const sloganStyle = getComputedStyle(
      document.querySelector(".brand-intro-slogan")!,
    );
    const seconds = (value: string) => Number.parseFloat(value) || 0;
    return (
      seconds(sloganStyle.animationDelay) + 0.001 >=
      seconds(spin.animationDelay) + seconds(spin.animationDuration)
    );
  });
  expect(sequence).toBe(true);
  const centered = await logo.evaluate((image) => {
    const bounds = image.getBoundingClientRect();
    return Math.abs(bounds.left + bounds.width / 2 - window.innerWidth / 2) < 1;
  });
  expect(centered).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    await page.evaluate(() => window.innerWidth),
  );
  await expect(intro).toBeHidden({ timeout: 2500 });
  await expect
    .poll(() =>
      page.evaluate(() => sessionStorage.getItem("lf-cds:brand-intro:shown")),
    )
    .toBe("true");

  await page.goto("/catalogo");
  await page.goto("/");
  await expect(page.locator(".brand-intro")).toHaveCount(0);
});

test("reduz os movimentos quando o sistema pede movimento reduzido", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const intro = page.locator(".brand-intro");
  await expect(intro).toBeVisible();
  await expect(intro.locator("img")).toHaveCSS("animation-name", "none");
  await expect(intro).toBeHidden({ timeout: 1500 });
});
