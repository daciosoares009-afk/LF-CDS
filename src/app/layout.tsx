import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PwaServiceWorker } from "@/components/pwa-service-worker";
import "@fontsource-variable/inter";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "./globals.css";
import type { Viewport } from "next";
export const viewport: Viewport = {
  themeColor: "#101010",
};
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: { default: "LF CDs — Potência & Qualidade", template: "%s | LF CDs" },
  description:
    "Pendrives automotivos e repertórios musicais organizados por estilo. Conheça a LF CDs, de Bertolínia, Piauí.",
  applicationName: "LF CDs",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "LF CDs",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    locale: "pt_BR",
    type: "website",
    siteName: "LF CDs",
    images: [
      {
        url: "/logo-lf.jpeg",
        width: 1254,
        height: 1254,
        alt: "LF CDs — Potência & Qualidade",
      },
    ],
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>
        <PwaServiceWorker />
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
