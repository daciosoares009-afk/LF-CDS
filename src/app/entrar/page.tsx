import { LoginForm } from "@/components/login";
import Link from "next/link";
import Image from "next/image";
import { authConfigured } from "@/lib/server/env";
import { whatsapp } from "@/lib/catalog";
import { WhatsAppLogo } from "@/components/whatsapp-logo";
export const metadata = {
  title: "Entrar",
  robots: { index: false, follow: false },
};
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;
  return (
    <main id="conteudo" className="shell section login-page">
      <aside className="login-brand">
        <Image
          src="/logo-lf.jpeg"
          alt="LF CDs — Potência & Qualidade"
          width={170}
          height={170}
        />
        <p className="eyebrow">SUA CONTA LF CDs</p>
        <h2>
          SEU SOM.
          <br />
          SEUS PEDIDOS.
          <br />
          SEU REPERTÓRIO.
        </h2>
        <p>
          Acompanhe suas compras e acesse os repertórios adquiridos em um só
          lugar.
        </p>
        <Link className="text-link" href="/catalogo">
          Conheça a loja
        </Link>
      </aside>
      <div className="form-panel">
        <p className="eyebrow">Área do cliente</p>
        <h1>
          Seu repertório
          <br />
          começa por aqui.
        </h1>
        <p>
          Entre ou crie sua conta com um link seguro enviado ao seu e-mail. Use
          o mesmo endereço das suas compras.
        </p>
        {erro && (
          <p className="notice" role="alert">
            Este link expirou ou não pôde ser validado. Solicite um novo acesso.
          </p>
        )}
        {authConfigured() ? (
          <LoginForm />
        ) : (
          <div className="notice">
            A área do cliente está em configuração.{" "}
            <a
              className="text-link"
              href={whatsapp("Olá! Quero recuperar meu repertório adquirido.")}
            >
              <WhatsAppLogo size={18} /> Solicitar atendimento
            </a>
          </div>
        )}
        <p className="muted" style={{ marginTop: 25, fontSize: ".8rem" }}>
          O link também permite recuperar o acesso à sua conta, sem senha.
          Consulte a{" "}
          <Link className="text-link" href="/informacoes/privacidade">
            política de privacidade
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
