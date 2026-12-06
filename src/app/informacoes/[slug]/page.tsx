import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { whatsapp } from "@/lib/catalog";
import { WhatsAppLogo } from "@/components/whatsapp-logo";
const pages: Record<
  string,
  { title: string; sections: { heading: string; text: string }[] }
> = {
  termos: {
    title: "Termos de uso",
    sections: [
      {
        heading: "Catálogo e contratação",
        text: "A LF CDs, de Bertolínia–PI, apresenta pendrives e repertórios musicais. A disponibilidade, os valores, a modalidade de entrega e as condições de atualização devem constar na oferta confirmada antes da contratação.",
      },
      {
        heading: "Uso dos repertórios",
        text: "A distribuição e o uso de gravações dependem das autorizações dos titulares. A compra não transfere direitos autorais nem autoriza redistribuição. Não há áudios demonstrativos publicados sem autorização.",
      },
      {
        heading: "Identificação do fornecedor",
        text: "Razão social, CPF/CNPJ, endereço comercial completo e demais informações obrigatórias ainda precisam ser fornecidos pelo responsável antes da abertura das vendas online.",
      },
    ],
  },
  privacidade: {
    title: "Política de privacidade",
    sections: [
      {
        heading: "Dados tratados",
        text: "O sistema foi preparado para tratar nome, e-mail, identificação da conta, pedidos, pagamentos e registros de autorização de downloads. Dados de cartão são tratados no checkout do provedor de pagamento, sem armazenamento pela aplicação.",
      },
      {
        heading: "Finalidades e fornecedores",
        text: "Os dados são utilizados para acesso à conta, execução de pedidos, prevenção de fraude e atendimento. A arquitetura prevê Supabase, Mercado Pago, Cloudflare R2, Resend e Vercel. O responsável deve confirmar contratos, bases legais, transferências internacionais e fornecedores efetivamente usados antes da publicação.",
      },
      {
        heading: "Seus direitos",
        text: "Solicitações de acesso, correção, eliminação e informações sobre o tratamento podem ser encaminhadas ao atendimento. O responsável deverá informar o controlador, canal de privacidade, prazos de retenção e procedimento para cumprir as solicitações, observadas as obrigações legais de conservação.",
      },
    ],
  },
  trocas: {
    title: "Trocas e devoluções",
    sections: [
      {
        heading: "Solicitação de atendimento",
        text: "Para problemas com o produto, pedidos de cancelamento ou devolução, entre em contato com a LF CDs e informe a identificação da compra. Não envie dados de cartão pelo atendimento.",
      },
      {
        heading: "Condições a validar",
        text: "O procedimento, os prazos, o endereço de devolução e as condições aplicáveis a produtos físicos e digitais precisam ser aprovados pelo responsável, respeitando os direitos do consumidor e o direito de arrependimento aplicável. Esta minuta não restringe direitos legais.",
      },
    ],
  },
  entrega: {
    title: "Política de entrega",
    sections: [
      {
        heading: "Pendrives físicos",
        text: "Frete, transportadora, prazo de postagem e previsão de recebimento devem ser informados antes da confirmação da compra. Essas condições ainda não foram configuradas para venda online.",
      },
      {
        heading: "Repertórios digitais",
        text: "O acesso digital depende de confirmação do pagamento pelo provedor e da existência de arquivos autorizados e publicados. Os arquivos são acessados pela conta do comprador; arquivos grandes não são enviados como anexos de e-mail.",
      },
    ],
  },
  acesso: {
    title: "Acesso aos repertórios",
    sections: [
      {
        heading: "Conta e downloads",
        text: "Use o mesmo e-mail verificado da compra para acessar seu histórico e as versões adquiridas. Cada link de download tem validade curta. Se expirar, solicite outro pela área do cliente enquanto seu direito de acesso estiver ativo.",
      },
      {
        heading: "Versões e recuperação",
        text: "A aquisição dá acesso à versão vinculada ao pedido. Novas versões e duração do acesso dependem das condições comerciais aprovadas na oferta. Compras anteriores à plataforma precisam ser verificadas pelo atendimento com comprovante; não são vinculadas automaticamente.",
      },
      {
        heading: "Estornos e segurança",
        text: "Cancelamentos, estornos e contestações podem interromper o acesso, conforme o estado financeiro validado. Links assinados já emitidos podem funcionar até sua expiração. Não compartilhe sua conta ou seus links.",
      },
    ],
  },
  contato: {
    title: "Fale com a LF CDs",
    sections: [
      {
        heading: "Atendimento comercial",
        text: "WhatsApp: (89) 99400-7120. Localidade: Bertolínia, Piauí. Consulte produtos, disponibilidade, compatibilidade, entregas e recuperação de compras pelo atendimento.",
      },
    ],
  },
};
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: pages[slug]?.title || "Informações",
    robots: { index: false, follow: true },
  };
}
export default async function Info({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) notFound();
  return (
    <main id="conteudo" className="shell section legal">
      <p className="eyebrow">LF CDs · Informações</p>
      <h1>{page.title}</h1>
      {slug !== "contato" && (
        <p className="notice">
          Minuta em revisão. O responsável pela LF CDs deve validar e completar
          estas informações antes da abertura das vendas. Atualização:
          03/12/2026.
        </p>
      )}
      {page.sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          <p>{s.text}</p>
        </section>
      ))}
      <a
        className="button secondary"
        href={whatsapp()}
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsAppLogo size={18} /> Falar com o atendimento
      </a>
    </main>
  );
}
