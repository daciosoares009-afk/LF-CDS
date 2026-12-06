import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { ProductVisual } from "./product-visual";
import { money, type Product } from "@/lib/catalog";
export function ProductCard({
  product: p,
  configured,
}: {
  product: Product;
  configured: boolean;
}) {
  return (
    <article className="product-card">
      <Link
        href={`/produtos/${p.slug}`}
        className="product-image-link"
        aria-label={`Conhecer ${p.name}`}
      >
        <ProductVisual product={p} />
      </Link>
      <div className="product-body">
        <p className="product-kind">
          {p.type === "physical"
            ? "Pendrive automotivo"
            : p.type === "digital"
              ? "Repertório digital"
              : "Atualização assistida"}
        </p>
        <h3>
          <Link href={`/produtos/${p.slug}`}>{p.name}</Link>
        </h3>
        <p className="product-description">{p.description}</p>
        <p className="availability">
          {p.available && p.status === "published"
            ? "Disponível no catálogo"
            : "Consulte a disponibilidade"}
        </p>
        <div className="product-price">
          {p.promotional_price_cents && <del>{money(p.price_cents)}</del>}
          <strong>{money(p.promotional_price_cents ?? p.price_cents)}</strong>
          <small>
            {configured
              ? "Preço do catálogo"
              : "Valor de referência · a confirmar"}
          </small>
        </div>
        <Link className="button" href={`/produtos/${p.slug}`}>
          <ShoppingBag size={16} /> Ver detalhes
        </Link>
      </div>
    </article>
  );
}
