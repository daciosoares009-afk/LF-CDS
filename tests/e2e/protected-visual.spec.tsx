import { test, expect } from "@playwright/test";
import { renderToStaticMarkup } from "react-dom/server";
import { AdminProducts } from "../../src/components/admin-products";
import { AdminOrderActions } from "../../src/components/admin-orders";
import { AdminUpload } from "../../src/components/admin-upload";
import { ProfileForm } from "../../src/components/profile";
import { DownloadButton } from "../../src/components/download";
import { legacyProducts } from "../../src/lib/catalog";
// Isolated visual fixtures; never exposed by an application route or authentication bypass.
test("componentes das áreas protegidas mantêm legibilidade e consistência visual", async ({
  page,
}) => {
  await page.goto("/");
  const styles = await page
    .locator('link[rel="stylesheet"]')
    .evaluateAll((nodes) =>
      nodes.map((node) => (node as HTMLLinkElement).href),
    );
  const content = renderToStaticMarkup(
    <main id="conteudo" className="shell section">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">Fixture isolada de validação visual</p>
          <h1>Componentes da área protegida</h1>
          <p>Sem sessão real, pedidos ou métricas de clientes.</p>
        </div>
      </div>
      <section className="account-section">
        <h2>Perfil do cliente</h2>
        <ProfileForm name="" />
      </section>
      <section className="account-section">
        <h2>Componente de download autorizado</h2>
        <div className="metric">
          <h3>Repertório adquirido — fixture visual</h3>
          <DownloadButton id="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" />
        </div>
      </section>
      <section className="account-section">
        <h2>Cadastro e edição administrativa</h2>
        <AdminProducts
          products={legacyProducts.map((p) => ({
            ...p,
            rights_confirmed: false,
          }))}
        />
      </section>
      <section className="account-section">
        <h2>Upload privado de repertórios</h2>
        <AdminUpload products={legacyProducts} />
      </section>
      <section className="account-section">
        <h2>Operações de pedido</h2>
        <AdminOrderActions />
      </section>
    </main>,
  );
  await page.setContent(
    `<!doctype html><html lang="pt-BR"><head><meta name="viewport" content="width=device-width,initial-scale=1">${styles.map((href) => `<link rel="stylesheet" href="${href}">`).join("")}</head><body>${content}</body></html>`,
  );
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(
    page.getByRole("textbox", { name: "Nome", exact: true }),
  ).toHaveCount(2);
  await page.screenshot({
    path: `test-results/visual/${test.info().project.name}/componentes-protegidos-fixture.png`,
    fullPage: true,
  });
});
