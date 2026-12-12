import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "LF CDs — Potência & Qualidade",
    short_name: "LF CDs",
    description:
      "Conheça os repertórios e produtos da LF CDs, com identidade para o seu som.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#101010",
    theme_color: "#101010",
    categories: ["shopping", "music"],
    icons: [
      {
        src: "/icons/lf-cds-install-192-v2.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/lf-cds-install-512-v2.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/lf-cds-install-maskable-512-v2.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
