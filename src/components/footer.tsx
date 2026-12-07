import Link from "next/link";
import Image from "next/image";
import { whatsapp } from "@/lib/catalog";
import { WhatsAppLogo } from "./whatsapp-logo";
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-top">
          <div className="footer-brand">
            <Link href="/" aria-label="LF CDs, início">
              <Image
                src="/logo-lf.jpeg"
                alt="Logo original LF CDs"
                width={88}
                height={88}
              />
            </Link>
            <div>
              <h2>LF CDs</h2>
              <p>
                Potência & Qualidade.
                <br />
                Bertolínia, Piauí.
              </p>
            </div>
            <p>
              Repertórios musicais e pendrives
              <br />
              para quem tem identidade no som.
            </p>
          </div>
          <div>
            <h3>COMPRE NA LF CDs</h3>
            <Link href="/catalogo?tipo=physical">Pendrives automotivos</Link>
            <Link href="/catalogo?tipo=digital">Repertórios digitais</Link>
            <Link href="/catalogo?tipo=update">Atualizações</Link>
            <Link href="/conta">Minha conta e pedidos</Link>
            <Link href="/carrinho">Meu carrinho</Link>
          </div>
          <div>
            <h3>INFORMAÇÕES</h3>
            {[
              ["termos", "Termos de uso"],
              ["privacidade", "Privacidade"],
              ["trocas", "Trocas e devoluções"],
              ["entrega", "Entrega"],
              ["acesso", "Acesso aos repertórios"],
              ["contato", "Contato"],
            ].map(([slug, title]) => (
              <Link key={slug} href={`/informacoes/${slug}`}>
                {title}
              </Link>
            ))}
          </div>
          <div>
            <h3>FALE COM A LF CDs</h3>
            <a
              className="footer-whatsapp"
              href={whatsapp()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppLogo
                size={28}
                className="footer-social-logo footer-whatsapp-logo"
              />
              (89) 99400-7120
            </a>
            <p>Atendimento em Bertolínia–PI.</p>
            <div className="footer-social">
              <a
                href="https://instagram.com/lf_cds_oficiall"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Image
                  src="/social/instagram.png"
                  alt=""
                  width={36}
                  height={36}
                  className="footer-social-logo footer-instagram-logo"
                />
                Instagram
              </a>
              <a
                href="https://youtube.com/@lf_cds_oficiall"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Image
                  src="/social/youtube.png"
                  alt=""
                  width={36}
                  height={23}
                  className="footer-social-logo footer-youtube-logo"
                />
                YouTube
              </a>
              <a
                href="https://tiktok.com/@lf_cds_oficiall"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Image
                  src="/social/tiktok.png"
                  alt=""
                  width={36}
                  height={36}
                  className="footer-social-logo footer-tiktok-logo"
                />
                TikTok
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} LF CDs — Potência & Qualidade.
          </span>
          <span>Conteúdo musical sujeito às autorizações dos titulares.</span>
        </div>
        <p className="photo-credit">
          Fotografia de contexto:{" "}
          <a
            href="https://unsplash.com/photos/2HLXfEHYCW4"
            target="_blank"
            rel="noopener noreferrer"
          >
            Paul Esch-Laurent / Unsplash
          </a>
          . Equipamento ilustrativo do segmento, não integra o catálogo.
        </p>
      </div>
    </footer>
  );
}
