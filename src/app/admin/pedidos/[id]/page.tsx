import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { authConfigured } from "@/lib/server/env";
import { requireAdmin } from "@/lib/server/db";
import { money } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Detalhes do pedido",
  robots: { index: false, follow: false },
};
export default async function AdminOrder({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!authConfigured()) redirect("/entrar");
  const auth = await requireAdmin().catch(() => null);
  if (!auth) redirect("/conta");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { db } = auth;
  const [{ data: order, error }, payments, events, emails, audit, shipments] =
    await Promise.all([
      db
        .from("orders")
        .select(
          "id,email,status,total_cents,created_at,order_items(name,unit_price_cents,version_id)",
        )
        .eq("id", id)
        .single(),
      db
        .from("payments")
        .select("provider_payment_id,status,amount_cents,provider_updated_at")
        .eq("order_id", id)
        .order("provider_updated_at", { ascending: false }),
      db
        .from("payment_events")
        .select("event_key,status,created_at")
        .eq("order_id", id)
        .order("created_at", { ascending: false })
        .limit(100),
      db
        .from("email_logs")
        .select("kind,status,attempts,created_at")
        .eq("order_id", id)
        .order("created_at", { ascending: false })
        .limit(100),
      db
        .from("audit_logs")
        .select("action,actor_id,created_at")
        .eq("entity_id", id)
        .order("created_at", { ascending: false })
        .limit(100),
      db
        .from("shipments")
        .select("carrier,tracking_code,status,updated_at")
        .eq("order_id", id),
    ]);
  if (error || !order) notFound();
  return (
    <main id="conteudo" className="shell section">
      <Link href="/admin" className="text-link">
        Voltar ao painel
      </Link>
      <div className="account-section">
        <p className="eyebrow">Pedido {order.id}</p>
        <h1 style={{ fontSize: "2.6rem" }}>Histórico do pedido</h1>
        <p>
          {order.email} · {order.status} · {money(order.total_cents)}
        </p>
        {order.order_items.map((i) => (
          <article key={i.name} className="metric">
            <h3>{i.name}</h3>
            <p>
              {money(i.unit_price_cents)} · Versão vinculada:{" "}
              {i.version_id || "Produto físico"}
            </p>
          </article>
        ))}
      </div>
      <section className="account-section">
        <h2>Transações do provedor</h2>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Pagamento</th>
                <th>Estado</th>
                <th>Valor</th>
                <th>Atualizado</th>
              </tr>
            </thead>
            <tbody>
              {payments.data?.map((p) => (
                <tr key={p.provider_payment_id}>
                  <td>{p.provider_payment_id}</td>
                  <td>{p.status}</td>
                  <td>{money(p.amount_cents)}</td>
                  <td>
                    {new Date(p.provider_updated_at).toLocaleString("pt-BR", {
                      timeZone: "America/Fortaleza",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!payments.data?.length && <p>Nenhum pagamento registrado.</p>}
      </section>
      <section className="account-section">
        <h2>Eventos financeiros</h2>
        {events.data?.map((e) => (
          <p key={e.event_key}>
            {e.status} ·{" "}
            {new Date(e.created_at).toLocaleString("pt-BR", {
              timeZone: "America/Fortaleza",
            })}
          </p>
        ))}
      </section>
      <section className="account-section">
        <h2>E-mails</h2>
        {emails.data?.map((e, i) => (
          <p key={i}>
            {e.kind} · {e.status} · {e.attempts} tentativa(s)
          </p>
        ))}
      </section>
      <section className="account-section">
        <h2>Entrega física</h2>
        {shipments.data?.length ? (
          shipments.data.map((s) => (
            <p key={s.tracking_code}>
              {s.carrier} · {s.tracking_code} · {s.status}
            </p>
          ))
        ) : (
          <p>Sem envio físico registrado.</p>
        )}
      </section>
      <section className="account-section">
        <h2>Auditoria</h2>
        {audit.data?.map((a, i) => (
          <p key={i}>
            {a.action} · {a.actor_id || "Sistema"} ·{" "}
            {new Date(a.created_at).toLocaleString("pt-BR", {
              timeZone: "America/Fortaleza",
            })}
          </p>
        ))}
      </section>
      {[payments, events, emails, audit, shipments].some(
        (result) => result.error,
      ) && (
        <p role="alert" className="notice">
          Uma ou mais consultas falharam. Atualize a página antes de tomar
          decisões sobre o pedido.
        </p>
      )}
    </main>
  );
}
