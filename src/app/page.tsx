import Image from "next/image";
import Link from "next/link";
import {
  Usb,
  Download,
  Headphones,
  FolderOpen,
  UserRound,
  PackageCheck,
} from "lucide-react";
import { getCatalog } from "@/lib/server/catalog";
import { whatsapp } from "@/lib/catalog";
import { RepertoireCatalog } from "@/components/catalog";
import { ProductCard } from "@/components/product-card";
import { Faqs } from "@/components/faqs";
import { WhatsAppLogo } from "@/components/whatsapp-logo";
import { BrandIntro } from "@/components/brand-intro";
import { PwaInstallButton } from "@/components/pwa-install-button";
export const dynamic = "force-dynamic";
export default async function Home() {
  const { products, configured } = await getCatalog();
  return (
    <>
      <BrandIntro />
      <main id="conteudo">
      <section className="hero">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">REPERTÓRIOS PARA SOM AUTOMOTIVO</p>
            <h1>
              SEU REPERTÓRIO.
              <br />
              NA POTÊNCIA
              <br />
              <span>CERTA.</span>
            </h1>
            <p className="hero-description">
              No carro, no paredão ou na resenha. Escolha seu repertório e leve
              a identidade da LF CDs para o seu som.
            </p>
            <div className="actions">
              <Link className="button" href="/catalogo">
                Escolher meu repertório
              </Link>
              <a className="text-link" href="#repertorios">
                Conhecer os estilos
              </a>
              <PwaInstallButton />
            </div>
            <p className="hero-signature">
              LF CDs <span>Potência & Qualidade</span>
            </p>
          </div>
          <figure className="hero-photograph">
            <Image
              src="/images/lf-cds-paredao.jpeg"
              alt="Paredão automotivo montado em um reboque, com caixas de som iluminadas em roxo"
              fill
              priority
              sizes="(max-width: 760px) 100vw, 55vw"
            />
            <figcaption>
              Seu som tem personalidade.<strong>Seu repertório também.</strong>
            </figcaption>
          </figure>
        </div>
      </section>
      <div className="service-strip">
        <div className="shell">
          <div>
            <Usb />
            <span>
              Pendrive automotivo<small>Formato físico para o seu som</small>
            </span>
          </div>
          <div>
            <FolderOpen />
            <span>
              Repertórios por estilo<small>25 categorias para conhecer</small>
            </span>
          </div>
          <div>
            <UserRound />
            <span>
              Área do cliente<small>Pedidos e repertórios adquiridos</small>
            </span>
          </div>
          <a href={whatsapp()} target="_blank" rel="noopener noreferrer">
            <WhatsAppLogo size={22} />
            <span>
              Atendimento LF CDs<small>(89) 99400-7120</small>
            </span>
          </a>
        </div>
      </div>
      <section className="section shell" id="loja">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ESCOLHA O SEU FORMATO</p>
            <h2>
              O PRÓXIMO REPERTÓRIO
              <br />
              DO SEU SOM ESTÁ AQUI.
            </h2>
          </div>
          <Link className="text-link" href="/catalogo">
            Ver catálogo completo
          </Link>
        </div>
        <div className="format-navigation" aria-label="Modalidades de produto">
          <Link href="/catalogo?tipo=physical">
            <Usb size={21} />
            <span>Pendrive físico</span>
          </Link>
          <Link href="/catalogo?tipo=digital">
            <Download size={21} />
            <span>Repertório digital</span>
          </Link>
          <Link href="/catalogo?tipo=update">
            <Headphones size={21} />
            <span>Atualização assistida</span>
          </Link>
        </div>
        {!configured && (
          <p className="notice">
            Catálogo em preparação. Os valores abaixo vêm do site anterior e
            aguardam confirmação. Consulte o atendimento antes de comprar.
          </p>
        )}
        <div className="products-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} configured={configured} />
          ))}
        </div>
        {!products.length && (
          <div className="empty">
            <h3>Novos produtos serão publicados aqui.</h3>
            <p>Consulte os repertórios disponíveis com a LF CDs.</p>
            <a className="button" href={whatsapp()}>
              <WhatsAppLogo size={18} /> Consultar atendimento
            </a>
          </div>
        )}
      </section>
      <section className="catalog-section" id="repertorios">
        <div className="shell section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">DO FORRÓ AO GRAVE DO PAREDÃO</p>
              <h2>
                QUAL É O ESTILO
                <br />
                DO SEU SOM?
              </h2>
            </div>
            <p>
              Conheça as 25 categorias da LF CDs.
              <br />
              Encontre o ritmo que acompanha você.
            </p>
          </div>
          <RepertoireCatalog products={products} />
        </div>
      </section>
      <section id="como-funciona" className="section shell">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FÍSICO OU DIGITAL</p>
            <h2>
              ESCOLHA COMO
              <br />
              LEVAR A SUA SELEÇÃO.
            </h2>
          </div>
          <p>
            Compare os formatos e confirme os detalhes
            <br />
            antes de fechar sua compra.
          </p>
        </div>
        <div className="comparison">
          <article>
            <Usb size={30} />
            <h3>PENDRIVE AUTOMOTIVO</h3>
            <p>Para quem prefere receber a mídia física gravada.</p>
            <dl>
              <div>
                <dt>Como recebe</dt>
                <dd>Envio físico a combinar</dd>
              </div>
              <div>
                <dt>Compatibilidade</dt>
                <dd>Confirme a entrada USB do equipamento</dd>
              </div>
              <div>
                <dt>Frete e prazo</dt>
                <dd>Consulte antes da compra</dd>
              </div>
            </dl>
            <Link href="/catalogo?tipo=physical" className="text-link">
              Ver pendrives
            </Link>
          </article>
          <article>
            <Download size={30} />
            <h3>REPERTÓRIO DIGITAL</h3>
            <p>Para quem já tem pendrive e prefere transferir os arquivos.</p>
            <dl>
              <div>
                <dt>Como recebe</dt>
                <dd>Acesso pela área do cliente</dd>
              </div>
              <div>
                <dt>Liberação</dt>
                <dd>Após confirmação do pagamento</dd>
              </div>
              <div>
                <dt>Recuperação</dt>
                <dd>Conforme as condições da compra</dd>
              </div>
            </dl>
            <Link href="/catalogo?tipo=digital" className="text-link">
              Ver repertórios digitais
            </Link>
          </article>
        </div>
        <div className="preview-note">
          <PackageCheck size={26} />
          <div>
            <h3>Confirme a escolha certa para o seu equipamento.</h3>
            <p>
              Ainda não há prévias musicais autorizadas publicadas. Fale com a
              LF CDs sobre repertórios e compatibilidade.
            </p>
          </div>
          <a
            className="text-link"
            href={whatsapp(
              "Olá! Quero confirmar a compatibilidade do repertório com meu equipamento.",
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppLogo size={18} /> Consultar atendimento
          </a>
        </div>
      </section>
      <div className="faq-background">
        <Faqs />
      </div>
      <section className="contact-banner">
        <div className="shell contact-inner">
          <div>
            <p className="eyebrow">LF CDs · BERTOLÍNIA–PI</p>
            <h2>
              POTÊNCIA NO SOM.
              <br />
              IDENTIDADE NO REPERTÓRIO.
            </h2>
            <p>Converse com a LF CDs e encontre sua próxima seleção.</p>
          </div>
          <a
            className="button"
            href={whatsapp()}
            target="_blank"
            rel="noopener noreferrer"
          >
            Falar com a LF CDs
          </a>
          <Link className="home-feedback-link" href="/feedbacks">
            Enviar feedback
          </Link>
        </div>
      </section>
      </main>
    </>
  );
}
