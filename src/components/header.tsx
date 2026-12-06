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
import { useState } from "react";
import { useCart } from "./cart-store";
import { whatsapp } from "@/lib/catalog";
import { WhatsAppLogo } from "./whatsapp-logo";
export function Header() {
  const [open, setOpen] = useState(false);
  const ids = useCart();
  return (
    <>
      <div className="institutional-bar">
        <div className="shell">
          <span>LF CDs — Potência & Qualidade</span>
          <a href={whatsapp()} target="_blank" rel="noopener noreferrer">
            <WhatsAppLogo size={18} />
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
          <form action="/catalogo" role="search" className="header-search">
            <label htmlFor="store-search" className="sr-only">
              Buscar produtos
            </label>
            <input
              id="store-search"
              name="q"
              type="search"
              placeholder="O que você procura para o seu som?"
              maxLength={100}
            />
            <button aria-label="Buscar produtos" type="submit">
              <Search size={21} />
            </button>
          </form>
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
              <WhatsAppLogo size={16} /> Atendimento
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
