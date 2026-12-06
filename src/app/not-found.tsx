import Link from "next/link";
export default function NotFound() {
  return (
    <main id="conteudo" className="shell section">
      <h1>Página não encontrada</h1>
      <p>Esse endereço não está disponível.</p>
      <Link className="button" href="/">
        Voltar ao início
      </Link>
    </main>
  );
}
