import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductVisual } from "@/components/product-visual";
import { getCatalog } from "@/lib/server/catalog";
import { money, whatsapp } from "@/lib/catalog";
import { WhatsAppLogo } from "@/components/whatsapp-logo";
import { Checkout } from "@/components/checkout";
import { AddToCart } from "@/components/add-to-cart";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await getCatalog();
  const p = products.find((p) => p.slug === slug);
  return {
    title: p?.name || "Produto não encontrado",
    description: p?.description,
  };
}
export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { products, configured } = await getCatalog();
  const p = products.find((p) => p.slug === slug);
  if (!p) notFound();
  return (
    <main id="conteudo" className="shell section">
      {configured && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: p.name,
              description: p.description,
              sku: p.id,
              brand: { "@type": "Brand", name: "LF CDs" },
              ...(p.images.length ? { image: p.images } : {}),
              offers: {
                "@type": "Offer",
                priceCurrency: "BRL",
                price: (
                  (p.promotional_price_cents ?? p.price_cents) / 100
                ).toFixed(2),
                availability: `https://schema.org/${p.available ? "InStock" : "OutOfStock"}`,
                url: `${process.env.NEXT_PUBLIC_SITE_URL}/produtos/${p.slug}`,
              },
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <nav className="breadcrumbs" aria-label="Localização">
        <Link href="/">Início</Link>
        <span>/</span>
        <Link href="/catalogo">Catálogo</Link>
        <span>/</span>
        <span>{p.name}</span>
      </nav>
      <div className="product-detail">
        <ProductVisual product={p} detail />
        <article>
          <p className="eyebrow">
            LF CDs ·{" "}
            {p.type === "physical" ? "Produto físico" : "Repertório digital"}
          </p>
          <h1>{p.name}</h1>
          <p>{p.description}</p>
          <p className="detail-price">
            {money(p.promotional_price_cents ?? p.price_cents)}
          </p>
          {!configured && (
            <p className="notice">
              Valor de referência do site anterior, sujeito à confirmação. Venda
              online ainda não habilitada.
            </p>
          )}
          <dl>
            <div>
              <dt>Compatibilidade</dt>
              <dd>{p.compatibility}</dd>
            </div>
            <div>
              <dt>Disponibilidade</dt>
              <dd>{p.available ? "Disponível" : "A confirmar"}</dd>
            </div>
            <div>
              <dt>Última atualização</dt>
              <dd>
                {p.updated_at
                  ? new Date(p.updated_at).toLocaleDateString("pt-BR", {
                      timeZone: "America/Fortaleza",
                    })
                  : "Ainda não informada"}
              </dd>
            </div>
            <div>
              <dt>Versão publicada</dt>
              <dd>{p.version || "Ainda não informada"}</dd>
            </div>
          </dl>
          <div className="product-purchase">
            <AddToCart productId={p.id} />
            <Checkout
              productId={p.id}
              enabled={
                configured &&
                p.available &&
                p.status === "published" &&
                process.env.PAYMENTS_ENABLED === "true" &&
                p.type === "digital"
              }
            />
          </div>
          <p className="muted">
            A compra requer acesso com e-mail verificado. Frete e atendimento
            presencial são confirmados com a equipe.
          </p>
          <a
            className="button secondary"
            href={whatsapp(`Olá! Quero informações sobre ${p.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppLogo size={18} /> Consultar pelo WhatsApp
          </a>
        </article>
      </div>
    </main>
  );
}
