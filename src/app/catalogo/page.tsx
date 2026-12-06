import Link from "next/link";
import { Search } from "lucide-react";
import { getCatalog } from "@/lib/server/catalog";
import { slugify, whatsapp } from "@/lib/catalog";
import { WhatsAppLogo } from "@/components/whatsapp-logo";
import { ProductCard } from "@/components/product-card";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Catálogo de produtos",
  description:
    "Conheça pendrives automotivos, repertórios digitais e atualizações da LF CDs.",
};
export default async function Catalog({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tipo?: string }>;
}) {
  const params = await searchParams;
  const query =
    typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const type = typeof params.tipo === "string" ? params.tipo : "";
  const { products, configured } = await getCatalog();
  const filtered = products.filter(
    (p) =>
      (!["physical", "digital", "update", "combo"].includes(type) ||
        p.type === type) &&
      (!query ||
        slugify(`${p.name} ${p.description}`).includes(slugify(query))),
  );
  return (
    <main id="conteudo" className="shell section">
      <nav className="breadcrumbs" aria-label="Localização">
        <Link href="/">Início</Link>
        <span>/</span>
        <span>Catálogo</span>
      </nav>
      <div className="page-heading">
        <p className="eyebrow">Loja especializada LF CDs</p>
        <h1>Encontre seu próximo repertório.</h1>
        <p>
          Pendrive físico, seleção digital ou atualização: escolha como levar o
          seu som.
        </p>
      </div>
      <div className="catalog-layout">
        <aside className="catalog-sidebar">
          <h2>Comprar por formato</h2>
          {[
            ["", "Todos os produtos"],
            ["physical", "Pendrives automotivos"],
            ["digital", "Repertórios digitais"],
            ["update", "Atualizações"],
            ["combo", "Combos cadastrados"],
          ].map(([key, title]) => (
            <Link
              key={key}
              href={`/catalogo?tipo=${key}&q=${encodeURIComponent(query)}`}
              aria-current={type === key ? "page" : undefined}
            >
              {title}
            </Link>
          ))}
          <div className="sidebar-support">
            <h3>Precisa de ajuda?</h3>
            <p>Confirme a compatibilidade e a entrega com a LF CDs.</p>
            <a
              href={whatsapp()}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              <WhatsAppLogo size={18} /> Falar com o atendimento
            </a>
          </div>
        </aside>
        <div>
          <form action="/catalogo" className="catalog-product-search">
            <label className="sr-only" htmlFor="catalog-query">
              Pesquisar no catálogo
            </label>
            <input
              id="catalog-query"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Nome do produto ou modalidade"
              maxLength={100}
            />
            <input type="hidden" name="tipo" value={type} />
            <button aria-label="Pesquisar no catálogo" className="icon-button">
              <Search size={20} />
            </button>
          </form>
          <p className="result-count" role="status">
            {filtered.length} produto(s){query ? ` para “${query}”` : ""}
          </p>
          {!configured && (
            <p className="notice">
              Catálogo em preparação. Valores de referência aguardam confirmação
              comercial.
            </p>
          )}
          <div className="products-grid catalog-products">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} configured={configured} />
            ))}
          </div>
          {!filtered.length && (
            <div className="empty">
              <h2>Nenhum produto encontrado.</h2>
              <p>Tente outro termo ou consulte o atendimento.</p>
              <Link href="/catalogo" className="button secondary">
                Ver todos os produtos
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
