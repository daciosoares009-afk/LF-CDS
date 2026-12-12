import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import { WhatsAppLogo } from "@/components/whatsapp-logo";
import { whatsapp } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Feedbacks",
  description:
    "Envie sua opinião sobre o atendimento e os produtos da LF CDs.",
};

export default function Feedbacks() {
  return (
    <main id="conteudo" className="shell section">
      <nav className="breadcrumbs" aria-label="Localização">
        <Link href="/">Início</Link>
        <span>/</span>
        <span>Feedbacks</span>
      </nav>

      <div className="page-heading">
        <p className="eyebrow">A experiência de quem escolhe a LF CDs</p>
        <h1>Feedbacks</h1>
        <p>
          Sua opinião ajuda a LF CDs a melhorar o atendimento e os repertórios.
        </p>
      </div>

      <section
        className="empty feedback-empty"
        aria-labelledby="feedback-title"
      >
        <MessageSquareText
          className="feedback-empty-icon"
          size={42}
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h2 id="feedback-title">Ainda não há feedbacks publicados.</h2>
        <p>
          Se você já comprou ou conversou com a LF CDs, pode contar como foi sua
          experiência pelo WhatsApp. Nenhum comentário é publicado
          automaticamente.
        </p>
        <a
          className="button"
          href={whatsapp("Olá! Quero enviar um feedback para a LF CDs.")}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppLogo size={18} /> Enviar feedback
        </a>
      </section>

      <p className="muted feedback-account-link">
        Quer consultar seus pedidos e repertórios?{" "}
        <Link href="/conta">Acesse sua conta</Link>.
      </p>
    </main>
  );
}
