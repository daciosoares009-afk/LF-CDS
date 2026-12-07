"use client";
import Link from "next/link";
import Image from "next/image";
import {
  Menu,
  X,
  UserRound,
  ShoppingCart,
  Search,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./cart-store";
import { categories, slugify, whatsapp, type Product } from "@/lib/catalog";
import { WhatsAppLogo } from "./whatsapp-logo";
type SearchProduct = Pick<Product, "id" | "slug" | "name" | "type">;
export function Header() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [suggestionsClosing, setSuggestionsClosing] = useState(false);
  const [productMatches, setProductMatches] = useState<{ query: string; products: SearchProduct[] }>({ query: "", products: [] });
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const suggestionsVisible = useRef(false);
  const openSuggestions = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    suggestionsVisible.current = true;
    setSuggestionsClosing(false);
    setSuggestionsOpen(true);
  };
  const closeSuggestions = () => {
    if (!suggestionsVisible.current) return;
    suggestionsVisible.current = false;
    setSuggestionsOpen(false);
    setSuggestionsClosing(true);
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setSuggestionsClosing(false), 130);
  };
  const normalizedQuery = slugify(query.trim());
  const products = productMatches.query === normalizedQuery ? productMatches.products : [];
  const searching = Boolean(normalizedQuery) && productMatches.query !== normalizedQuery;
  const matchingCategories = normalizedQuery
    ? categories.filter((category) => slugify(category.name).includes(normalizedQuery)).slice(0, 5)
    : [];
  const results = [
    ...products.map((product) => ({
      key: `product-${product.id}`,
      label: product.name,
      detail: product.type === "physical" ? "Pendrive automotivo" : product.type === "digital" ? "Repertório digital" : "Atualização",
      href: `/produtos/${product.slug}`,
      kind: "Produto",
    })),
    ...matchingCategories.map((category) => ({
      key: `category-${category.id}`,
      label: category.name,
      detail: "Estilo musical",
      href: `/#repertorios-${category.id}`,
      kind: "Categoria",
    })),
  ];
  const ids = useCart();
  useEffect(() => {
    if (!normalizedQuery) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/catalog/search?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal })
        .then((response) => response.ok ? response.json() as Promise<SearchProduct[]> : [])
        .then((matches) => setProductMatches({ query: normalizedQuery, products: matches }))
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          setProductMatches({ query: normalizedQuery, products: [] });
        });
    }, 180);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [normalizedQuery, query]);
  useEffect(() => {
    const closeOnOutside = (event: PointerEvent) => {
      if (!searchRef.current?.contains(event.target as Node)) closeSuggestions();
    };
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, []);
  return (
    <>
      <div className="institutional-bar">
        <div className="shell">
          <span>LF CDs — Potência & Qualidade</span>
          <a href={whatsapp()} target="_blank" rel="noopener noreferrer">
            Atendimento em Bertolínia–PI{" "}
            <span className="institutional-phone">· (89) 99400-7120</span>
          </a>
        </div>
      </div>
      <header className="site-header">
        <div className="shell header-inner">
          <Link href="/" className="brand" aria-label="LF CDs, início">
            <Image
              src="/logo-lf.jpeg"
              alt="Logo original LF CDs — Potência & Qualidade"
              width={76}
              height={76}
              priority
            />
            <span>
              LF <b>CDs</b>
              <small>Potência & Qualidade</small>
            </span>
          </Link>
          <div className="header-search-wrap" ref={searchRef} onKeyDown={(event) => { if (event.key === "Escape") closeSuggestions(); }}>
          <form action="/catalogo" role="search" className="header-search" onSubmit={closeSuggestions}>
            <label htmlFor="store-search" className="sr-only">
              Buscar produtos
            </label>
            <input
              id="store-search"
              name="q"
              type="search"
              role="searchbox"
              value={query}
              autoComplete="off"
              aria-autocomplete="list"
              aria-haspopup="listbox"
              aria-controls="header-search-suggestions"
              aria-activedescendant={activeIndex >= 0 ? `search-result-${activeIndex}` : undefined}
              onFocus={openSuggestions}
              onChange={(event) => { setQuery(event.target.value); setActiveIndex(-1); openSuggestions(); }}
              onKeyDown={(event) => {
                if (event.key === "Escape") { closeSuggestions(); return; }
                if (!suggestionsOpen || !results.length) return;
                if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex((index) => (index + 1) % results.length); }
                if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((index) => (index - 1 + results.length) % results.length); }
                if (event.key === "Enter" && activeIndex >= 0) { event.preventDefault(); window.location.href = results[activeIndex].href; }
              }}
              placeholder="O que você procura para o seu som?"
              maxLength={100}
            />
            <button aria-label="Buscar produtos" type="submit">
              <Search size={21} />
            </button>
          </form>
          {(suggestionsOpen || suggestionsClosing) && <div id="header-search-suggestions" className={`search-suggestions${suggestionsClosing ? " closing" : ""}`} role="region" aria-label="Sugestões de busca">
            {!normalizedQuery ? <>
              <section className="suggestion-section">
                <h2>Mais procurados</h2>
                <div className="suggestion-chips">{categories.slice(0, 5).map((category) => <Link key={category.id} href={`/#repertorios-${category.id}`} onClick={closeSuggestions}><Search size={14} />{category.name}</Link>)}</div>
              </section>
              <section className="suggestion-section">
                <h2>Explore por categoria</h2>
                <div className="suggestion-category-grid">{categories.map((category) => <Link key={category.id} href={`/#repertorios-${category.id}`} onClick={closeSuggestions}><span>{category.name}</span><span aria-hidden="true">›</span></Link>)}</div>
              </section>
            </> : results.length ? <div className="suggestion-results" role="listbox">{results.map((result, index) => <Link key={result.key} id={`search-result-${index}`} href={result.href} role="option" aria-selected={activeIndex === index} className={activeIndex === index ? "active" : ""} onMouseEnter={() => setActiveIndex(index)} onClick={closeSuggestions}><span className="suggestion-result-icon"><Search size={17} /></span><span className="suggestion-result-copy"><strong>{result.label}</strong><small>{result.detail}</small></span><span className="suggestion-result-kind">{result.kind}</span></Link>)}</div> : searching ? <div className="suggestion-empty" role="status">Buscando no catálogo…</div> : <div className="suggestion-empty"><strong>Nenhum resultado por aqui.</strong><span>Tente outro termo ou fale com a gente.</span><a href={whatsapp(`Olá! Não encontrei “${query.trim()}” no catálogo. Podem me ajudar?`)} target="_blank" rel="noopener noreferrer" onClick={closeSuggestions}><WhatsAppLogo size={17} /> Falar pelo WhatsApp</a></div>}
          </div>}
          </div>
          <div className="header-actions">
            <Link
              href="/conta"
              className="account-link"
              aria-label="Minha conta"
            >
              <UserRound size={25} />
              <span>
                Bem-vindo à LF CDs<strong>Minha conta</strong>
              </span>
            </Link>
            <Link
              href="/carrinho"
              className="cart-link"
              aria-label={`Carrinho, ${ids.length} itens`}
            >
              <ShoppingCart size={26} />
              <span className="cart-count">{ids.length}</span>
              <span className="cart-label">Carrinho</span>
            </Link>
            <button
              className="menu-toggle icon-button"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-expanded={open}
              aria-controls="navigation"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <div className="navigation-band">
          <nav
            id="navigation"
            aria-label="Principal"
            className={`shell nav ${open ? "open" : ""}`}
            onClick={() => setOpen(false)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
            }}
          >
            <Link className="all-categories" href="/catalogo">
              <Menu size={17} /> Todos os produtos
            </Link>
            <Link href="/catalogo?tipo=physical">Pendrives automotivos</Link>
            <Link href="/catalogo?tipo=digital">Repertórios digitais</Link>
            <Link href="/catalogo?tipo=update">Atualizações</Link>
            <Link href="/#repertorios">Estilos musicais</Link>
            <Link href="/#duvidas">Dúvidas</Link>
            <a
              className="nav-contact"
              href={whatsapp()}
              target="_blank"
              rel="noopener noreferrer"
            >
              Atendimento
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
