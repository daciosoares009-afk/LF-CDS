export default function Loading() {
  return (
    <main id="conteudo" className="shell section route-loading" aria-busy="true">
      <span className="loading-mark" aria-hidden="true" />
      <p role="status">Carregando LF CDs…</p>
    </main>
  );
}
