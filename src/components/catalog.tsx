"use client";
import { useState } from "react";
import { Search, Folder, SlidersHorizontal } from "lucide-react";
import { categories, slugify, type Product } from "@/lib/catalog";
export function RepertoireCatalog({ products = [] }: { products?: Product[] }) {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const filtered = categories.filter(
    (c) =>
      (!genre || c.id === genre) && slugify(c.name).includes(slugify(query)),
  );
  return (
    <>
      <div className="catalog-controls">
        <label className="search">
          <Search size={19} />
          <span className="sr-only">Pesquisar repertório</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Encontre seu estilo musical"
            type="search"
          />
        </label>
        <label className="filter">
          <SlidersHorizontal size={18} />
          <span className="sr-only">Filtrar por gênero</span>
          <select value={genre} onChange={(e) => setGenre(e.target.value)}>
            <option value="">Todos os estilos</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="result-count" role="status">
        {filtered.length} de 25 categorias · Catálogo público
      </p>
      <div className="repertoire-grid">
        {filtered.map((c) => {
          const product = products
            .filter((p) => p.category_ids?.includes(c.id) && p.version)
            .sort((a, b) =>
              (b.version_updated_at || "").localeCompare(
                a.version_updated_at || "",
              ),
            )[0];
          return (
            <article id={`repertorios-${c.id}`} key={c.id} className="repertoire-card">
              <Folder size={23} strokeWidth={1.4} />
              <div>
                <h3>{c.name}</h3>
                <p>
                  {product
                    ? `${product.version} · ${product.available ? "Disponível" : "Indisponível"} · ${new Date(product.version_updated_at!).toLocaleDateString("pt-BR", { timeZone: "America/Fortaleza" })}`
                    : "Versão e atualização a confirmar"}
                </p>
              </div>
            </article>
          );
        })}
      </div>
      {!filtered.length && (
        <div className="empty">
          <h3>Nenhum estilo encontrado</h3>
          <p>Tente outro nome ou remova o filtro.</p>
          <button
            onClick={() => {
              setQuery("");
              setGenre("");
            }}
            className="button secondary"
          >
            Limpar filtros
          </button>
        </div>
      )}
      <p className="muted catalog-note">
        As categorias apresentam os estilos da LF CDs. Arquivos, versões e
        prévias só são publicados após autorização e cadastro.
      </p>
    </>
  );
}
