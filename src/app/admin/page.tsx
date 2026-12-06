import { redirect } from "next/navigation";
import Link from "next/link";
import { authConfigured } from "@/lib/server/env";
import { requireAdmin } from "@/lib/server/db";
import { money } from "@/lib/catalog";
import { AdminProducts } from "@/components/admin-products";
import { AdminOrderActions } from "@/components/admin-orders";
import { AdminUpload } from "@/components/admin-upload";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Administração",
  robots: { index: false, follow: false },
};
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ busca?: string }>;
}) {
  if (!authConfigured()) redirect("/entrar");
  const auth = await requireAdmin().catch(() => null);
  if (!auth)
    return (
      <main id="conteudo" className="shell section">
        <h1>Acesso administrativo protegido</h1>
        <p className="notice">
          Entre com uma conta administradora e verifique o segundo fator na área
          do cliente.
        </p>
        <a href="/conta" className="button">
          Ir à minha conta
        </a>
      </main>
    );
  const { db } = auth;
  const { busca } = await searchParams;
  const search = (busca || "").trim().slice(0, 100);
  const [metrics, products, orders, downloads, versions] = await Promise.all([
    db.rpc("admin_metrics"),
    db
      .from("products")
      .select("*,product_categories(category_id)")
      .order("created_at"),
    search
      ? db
          .from("orders")
          .select("id,email,total_cents,status,created_at")
          .ilike("email", `%${search.replace(/[%_\\]/g, "")}%`)
          .order("created_at", { ascending: false })
          .limit(100)
      : db
          .from("orders")
          .select("id,email,total_cents,status,created_at")
          .order("created_at", { ascending: false })
          .limit(100),
    db
      .from("downloads")
      .select("id,user_id,entitlement_id,created_at")
      .order("created_at", { ascending: false })
      .limit(30),
    db
      .from("repertoire_versions")
      .select("id,version,status,bytes,sha256")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);
  const m = metrics.data?.[0];
  return (
    <main id="conteudo" className="shell section">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">LF CDs</p>
          <h1>Administração</h1>
        </div>
        <a href="/conta" className="button secondary">
          Minha conta
        </a>
      </div>
      {metrics.error ? (
        <p role="alert" className="notice">
          Não foi possível carregar as métricas.
        </p>
      ) : (
        <div className="dashboard-grid">
          {[
            ["Vendas aprovadas", m?.approved],
            ["Receita aprovada", money(Number(m?.revenue_cents || 0))],
            ["Pedidos pendentes", m?.pending],
            ["Produtos comercializados", m?.units],
            ["Clientes cadastrados", m?.customers],
            ["Downloads autorizados", m?.downloads],
          ].map(([label, value]) => (
            <div key={label} className="metric">
              <p>{label}</p>
              <strong>{value ?? 0}</strong>
            </div>
          ))}
        </div>
      )}
      <section className="account-section">
        <h2>Produtos</h2>
        {products.error ? (
          <p role="alert">Falha ao consultar produtos.</p>
        ) : (
          <AdminProducts products={products.data || []} />
        )}
      </section>
      <section className="account-section">
        <h2>Pedidos e pagamentos</h2>
        <form className="search" method="get">
          <label className="sr-only" htmlFor="order-search">
            Pesquisar pelo e-mail do cliente
          </label>
          <input
            id="order-search"
            type="search"
            name="busca"
            defaultValue={search}
            placeholder="Buscar pelo e-mail do cliente"
          />
          <button className="button secondary">Buscar</button>
        </form>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Valor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.data?.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link className="text-link" href={`/admin/pedidos/${o.id}`}>
                      {o.id}
                    </Link>
                  </td>
                  <td>{o.email}</td>
                  <td>{money(o.total_cents)}</td>
                  <td>{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {orders.error && <p role="alert">Falha ao consultar pedidos.</p>}
        <p>
          Exibindo até 100 pedidos. O status financeiro só muda pela conciliação
          do provedor.
        </p>
        <AdminOrderActions />
      </section>
      <section className="account-section">
        <h2>Versões de repertórios</h2>
        <AdminUpload products={products.data || []} />
        <p>
          Uploads são autorizados em /api/admin/uploads e ficam em quarentena.
          Consulte docs/STORAGE.md para verificação e publicação segura.
        </p>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Versão</th>
                <th>Estado</th>
                <th>Tamanho</th>
              </tr>
            </thead>
            <tbody>
              {versions.data?.map((v) => (
                <tr key={v.id}>
                  <td>{v.version}</td>
                  <td>{v.status}</td>
                  <td>{v.bytes} bytes</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="account-section">
        <h2>Últimas autorizações de download</h2>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Acesso</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {downloads.data?.map((d) => (
                <tr key={d.id}>
                  <td>{d.user_id}</td>
                  <td>{d.entitlement_id}</td>
                  <td>
                    {new Date(d.created_at).toLocaleString("pt-BR", {
                      timeZone: "America/Fortaleza",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
