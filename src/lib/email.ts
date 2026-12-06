export const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const statuses: Record<string, string> = {
  created: "Pedido recebido",
  approved: "Pagamento confirmado e repertório liberado",
  pending: "Pagamento em análise",
  rejected: "Pagamento recusado",
  cancelled: "Pedido cancelado",
  refunded: "Estorno registrado",
  charged_back: "Contestação registrada",
  shipment: "Atualização da entrega",
  update: "Atualização de repertório disponível",
};
export function orderEmail({
  name,
  orderId,
  product,
  totalCents,
  status,
  site,
}: {
  name: string;
  orderId: string;
  product: string;
  totalCents: number;
  status: string;
  site: string;
}) {
  const subject = statuses[status] || "Atualização do seu pedido";
  const url = new URL("/conta", site).href;
  const whatsappLogo = new URL("/social/whatsapp.png", site).href;
  const value = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(totalCents / 100);
  const instructions =
    status === "approved"
      ? "Acesse sua conta com o e-mail desta compra para consultar os arquivos liberados."
      : status === "shipment"
        ? "Consulte seu pedido e fale com o atendimento para informações de rastreio."
        : "Consulte sua conta para acompanhar o pedido. O acesso depende da confirmação do pagamento.";
  const text = `LF CDs — Potência & Qualidade\nOlá, ${name || "cliente"}!\n${subject}\nPedido: ${orderId}\nProduto: ${product}\nValor: ${value}\nStatus: ${subject}\n${instructions}\nMinha conta: ${url}\nSuporte: (89) 99400-7120`;
  const html = `<!doctype html>
<html lang="pt-BR">
  <body style="margin:0;background:#0b0b0f;color:#fff;font-family:Arial,sans-serif">
    <div style="max-width:600px;margin:auto;padding:32px">
      <h1 style="border-bottom:3px solid #ff0000;padding-bottom:20px">LF CDs</h1>
      <p>Potência &amp; Qualidade</p>
      <p>Olá, ${escapeHtml(name || "cliente")}!</p>
      <h2>${escapeHtml(subject)}</h2>
      <p>Pedido: ${escapeHtml(orderId)}</p>
      <p>Produto: ${escapeHtml(product)}</p>
      <p>Valor: ${escapeHtml(value)}</p>
      <p>Status: ${escapeHtml(subject)}</p>
      <p>${escapeHtml(instructions)}</p>
      <p><a style="background:#ff0000;color:#fff;padding:14px 20px;display:inline-block" href="${escapeHtml(url)}">Acessar minha conta</a></p>
      <p>Suporte: <a style="color:#fff" href="https://wa.me/5589994007120"><img src="${escapeHtml(whatsappLogo)}" alt="" width="22" height="22" style="vertical-align:middle;margin-right:6px" />(89) 99400-7120</a></p>
    </div>
  </body>
</html>`;
  return { subject: `LF CDs — ${subject}`, html, text };
}
