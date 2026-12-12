import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import { FeedbackForm } from "./feedback-form";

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
        <h1>Conte como foi sua experiência</h1>
        <p>
          Sua opinião ajuda a LF CDs a melhorar o atendimento e os repertórios.
          Preencha o formulário e revise a mensagem antes de enviar pelo WhatsApp.
        </p>
      </div>

      <section className="feedback-panel" aria-labelledby="feedback-title">
        <div className="feedback-panel-heading">
          <MessageSquareText
            className="feedback-empty-icon"
            size={30}
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div>
            <h2 id="feedback-title">Seu feedback</h2>
            <p>Os campos com * são obrigatórios.</p>
          </div>
        </div>
        <FeedbackForm />
      </section>

      <p className="muted feedback-account-link">
        Quer consultar seus pedidos e repertórios?{" "}
        <Link href="/conta">Acesse sua conta</Link>.
      </p>
    </main>
  );
}
