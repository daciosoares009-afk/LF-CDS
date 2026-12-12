import Link from "next/link";
import { redirect } from "next/navigation";
import { authConfigured } from "@/lib/server/env";
import { currentUser } from "@/lib/server/db";
import { money, whatsapp } from "@/lib/catalog";
import { WhatsAppLogo } from "@/components/whatsapp-logo";
import { DownloadButton } from "@/components/download";
import { ProfileForm } from "@/components/profile";
import { MfaForm } from "@/components/mfa";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Minha conta",
  robots: { index: false, follow: false },
};
const states: Record<string, string> = {
  pending: "Pendente",
  approved: "Pagamento aprovado",
  rejected: "Pagamento recusado",
  cancelled: "Cancelado",
  refunded: "Estornado",
  charged_back: "Contestação",
};
export default async function Account() {
  if (!authConfigured()) redirect("/entrar");
  const { db, user } = await currentUser();
  if (!user?.email_confirmed_at) redirect("/entrar");
  const [
    { data: profile },
    { data: orders, error: ordersError },
    { data: access, error: accessError },
  ] = await Promise.all([
    db.from("profiles").select("name,role").eq("id", user.id).single(),
    db
      .from("orders")
      .select("id,total_cents,status,created_at,order_items(name)")
      .order("created_at", { ascending: false })
      .limit(100),
    db
      .from("entitlements")
      .select("id,revoked_at,expires_at,order_items(name)")
      .is("revoked_at", null),
  ]);
  return (
    <main id="conteudo" className="shell section">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">Área do cliente</p>
          <h1>Seu repertório, com você.</h1>
          <p>{user.email}</p>
        </div>
        <form action="/api/logout" method="post">
          <button className="button secondary">Sair da conta</button>
        </form>
      </div>
      <section className="account-section">
        <h2>Repertórios adquiridos</h2>
        {accessError ? (
          <p role="alert" className="notice">
            Não foi possível consultar os acessos. Tente novamente.
          </p>
        ) : !access?.length ? (
          <div className="empty">
            <p>Nenhum repertório disponível nesta conta.</p>
            <Link className="button secondary" href="/#loja">
              Conhecer a loja
            </Link>
          </div>
        ) : (
          <div className="products-grid">
            {access.map((a) => (
              <article className="metric" key={a.id}>
                <h3>
                  {(a.order_items as unknown as { name: string })?.name ||
                    "Repertório LF CDs"}
                </h3>
                <p>
                  {a.expires_at
                    ? `Acesso até ${new Date(a.expires_at).toLocaleDateString("pt-BR", { timeZone: "America/Fortaleza" })}`
                    : "Acesso à versão adquirida"}
                </p>
                <DownloadButton id={a.id} />
              </article>
            ))}
          </div>
        )}
      </section>
      <section className="account-section">
        <h2>Histórico de compras</h2>
        {ordersError ? (
          <p className="notice" role="alert">
            Não foi possível consultar seus pedidos.
          </p>
        ) : !orders?.length ? (
          <p>Nenhum pedido registrado com este e-mail.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Produto</th>
                  <th>Valor</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      {o.id.slice(0, 8)}
                      <small className="muted">
                        {" "}
                        ·{" "}
                        {new Date(o.created_at).toLocaleDateString("pt-BR", {
                          timeZone: "America/Fortaleza",
                        })}
                      </small>
                    </td>
                    <td>{o.order_items.map((i) => i.name).join(", ")}</td>
                    <td>{money(o.total_cents)}</td>
                    <td>{states[o.status] || o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted">
          Compras feitas fora desta plataforma precisam ser verificadas pelo
          atendimento.{" "}
          <a
            className="text-link"
            href={whatsapp(
              "Olá! Quero recuperar uma compra anterior. Tenho o comprovante.",
            )}
          >
            <WhatsAppLogo size={18} /> Solicitar recuperação
          </a>
          .
        </p>
      </section>
      <section className="account-section">
        <h2>Compartilhe sua experiência</h2>
        <p>
          Seu feedback ajuda a LF CDs a melhorar o atendimento e os repertórios.
        </p>
        <Link className="button secondary" href="/feedbacks">
          Enviar feedback
        </Link>
      </section>
      <section className="account-section">
        <h2>Meu perfil</h2>
        <ProfileForm name={profile?.name || ""} />
      </section>
      {profile?.role === "admin" && (
        <section className="account-section">
          <h2>Administração</h2>
          <Link className="button secondary" href="/admin">
            Abrir painel
          </Link>
          <MfaForm />
        </section>
      )}
    </main>
  );
}
