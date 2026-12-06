"use client";
import Link from "next/link";
import { ShoppingBag, Trash2, LockKeyhole } from "lucide-react";
import { useCart, updateCart } from "./cart-store";
import { ProductVisual } from "./product-visual";
import { Checkout } from "./checkout";
import { WhatsAppLogo } from "./whatsapp-logo";
import { money, whatsapp, type Product } from "@/lib/catalog";
export function CartView({
  products,
  configured,
  paymentsEnabled,
  review = false,
}: {
  products: Product[];
  configured: boolean;
  paymentsEnabled: boolean;
  review?: boolean;
}) {
  const ids = useCart();
  const selected = ids.map((id) => products.find((p) => p.id === id));
  const valid = selected.filter((p): p is Product => Boolean(p));
  const missing = ids.length - valid.length;
  const total = valid.reduce(
    (sum, p) => sum + (p.promotional_price_cents ?? p.price_cents),
    0,
  );
  const eligible =
    valid.length > 0 &&
    !missing &&
    valid.every(
      (p) =>
        p.available &&
        p.status === "published" &&
        p.type === "digital" &&
        p.version,
    );
  const ready = configured && paymentsEnabled && eligible;
  if (!ids.length)
    return (
      <div className="empty cart-empty">
        <ShoppingBag size={44} strokeWidth={1.3} />
        <h2>Seu carrinho está vazio.</h2>
        <p>
          Conheça os pendrives e repertórios da LF CDs e escolha seu formato.
        </p>
        <Link className="button" href="/catalogo">
          Explorar os produtos
        </Link>
      </div>
    );
  return (
    <div className="cart-layout">
      <div className="cart-items">
        {!configured && (
          <p className="notice">
            Valores de referência do site anterior. A disponibilidade e as
            condições comerciais aguardam confirmação.
          </p>
        )}
        {missing > 0 && (
          <div className="notice" role="alert">
            <p>
              Há {missing} item(ns) fora do catálogo atual. Remova-os antes de
              continuar.
            </p>
            <button
              className="text-link"
              onClick={() => updateCart(valid.map((p) => p.id))}
            >
              Remover itens indisponíveis
            </button>
          </div>
        )}
        {valid.map((p) => (
          <article className="cart-item" key={p.id}>
            <ProductVisual product={p} />
            <div>
              <p className="product-kind">
                {p.type === "physical"
                  ? "Pendrive físico"
                  : "Repertório / atualização"}
              </p>
              <h2>
                <Link href={`/produtos/${p.slug}`}>{p.name}</Link>
              </h2>
              <p>
                {p.available
                  ? "Disponível no catálogo"
                  : "Disponibilidade a confirmar"}
              </p>
              <button
                className="remove-item"
                aria-label={`Remover ${p.name}`}
                onClick={() => updateCart(ids.filter((id) => id !== p.id))}
              >
                <Trash2 size={15} /> Remover
              </button>
            </div>
            <strong>{money(p.promotional_price_cents ?? p.price_cents)}</strong>
          </article>
        ))}
        <Link className="text-link" href="/catalogo">
          Continuar escolhendo
        </Link>
      </div>
      <aside className="order-summary">
        <h2>{review ? "Revise sua compra" : "Resumo do carrinho"}</h2>
        <dl>
          <div>
            <dt>Itens selecionados</dt>
            <dd>{ids.length}</dd>
          </div>
          <div className="total">
            <dt>{configured ? "Subtotal" : "Subtotal de referência"}</dt>
            <dd>{money(total)}</dd>
          </div>
        </dl>
        <p className="muted">
          Cada repertório digital é adquirido uma vez por pedido. Frete e
          entrega física precisam ser confirmados com o atendimento.
        </p>
        {!ready && (
          <p className="notice">
            {!configured || !paymentsEnabled
              ? "A venda online ainda não está habilitada. Consulte a LF CDs para confirmar sua seleção."
              : !eligible
                ? "O checkout aceita repertórios digitais disponíveis e com versão publicada. Itens físicos ou indisponíveis devem ser confirmados com o atendimento."
                : ""}
          </p>
        )}
        {review ? (
          <>
            <Checkout key={ids.join(",")} productIds={ids} enabled={ready} />
            <p className="checkout-trust">
              <LockKeyhole size={15} /> Pagamento no ambiente do provedor
            </p>
            <p className="muted">
              Você precisará entrar com seu e-mail verificado. A liberação
              depende da confirmação do pagamento.
            </p>
            <Link href="/carrinho" className="text-link">
              Voltar ao carrinho
            </Link>
          </>
        ) : (
          <Link className="button" href="/checkout">
            Revisar compra
          </Link>
        )}
        <a
          href={whatsapp(
            `Olá! Quero confirmar estes produtos: ${valid.map((p) => p.name).join(", ")}.`,
          )}
          className="button secondary"
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppLogo size={17} /> Confirmar pelo WhatsApp
        </a>
      </aside>
    </div>
  );
}
