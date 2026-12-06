import { whatsapp } from "@/lib/catalog";
import { WhatsAppLogo } from "./whatsapp-logo";
export function Faqs() {
  return (
    <section id="duvidas" className="section shell faq-section">
      <div>
        <p className="eyebrow">Conte com a LF CDs</p>
        <h2>
          DÚVIDAS ANTES
          <br />
          DE ESCOLHER?
        </h2>
        <p>
          Converse com a gente sobre repertórios, compatibilidade e entrega.
        </p>
        <a
          className="button secondary"
          href={whatsapp()}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppLogo size={18} /> Chamar no WhatsApp
        </a>
      </div>
      <div className="faq">
        {[
          [
            "Como recebo o repertório digital?",
            "Quando a venda online estiver habilitada, os arquivos autorizados serão liberados na sua conta após a confirmação do pagamento. Você também receberá as instruções por e-mail.",
          ],
          [
            "O pendrive funciona no meu aparelho?",
            "A compatibilidade depende do equipamento e dos formatos aceitos. Informe o modelo do seu som ao atendimento antes da compra.",
          ],
          [
            "Qual é o prazo de entrega?",
            "O prazo e o frete do pendrive físico precisam ser confirmados com a LF CDs conforme o destino e a disponibilidade.",
          ],
          [
            "Como recupero uma compra anterior?",
            "Acesse Minha conta com o mesmo e-mail verificado da compra. Para compras feitas fora desta plataforma, fale com o atendimento e apresente seu comprovante.",
          ],
          [
            "As atualizações estão incluídas?",
            "O acesso a novas versões depende das condições comerciais do produto adquirido. Consulte essas condições antes de comprar.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
