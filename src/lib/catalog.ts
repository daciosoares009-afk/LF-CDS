export const categoryNames = [
  "Seleção Hits",
  "Forró Novo",
  "Arrocha",
  "Forró de Favela",
  "Piseiro",
  "Seleção pra Tomar Uma",
  "Funk",
  "Forró Antigo (Médio)",
  "Românticas do Baú",
  "Funk Consciente",
  "Sucessos Atuais do Forró",
  "Brega Funk",
  "Pagodão",
  "Sertanejo",
  "Axé",
  "Brega + Seresta",
  "Gospel",
  "Pé de Serra",
  "Bregadeira",
  "Pagode",
  "Reggae",
  "Rap",
  "Dance",
  "Forró nos Teclados",
  "Racha de Som",
] as const;
export const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const categories = categoryNames.map((name, index) => ({
  id: slugify(name),
  name,
  position: index + 1,
}));
export type Product = {
  version?: string | null;
  version_updated_at?: string | null;
  category_ids?: string[];
  id: string;
  slug: string;
  name: string;
  description: string;
  type: "physical" | "digital" | "update" | "combo";
  price_cents: number;
  promotional_price_cents: number | null;
  capacity_gb: number | null;
  compatibility: string;
  available: boolean;
  status: string;
  updated_at: string | null;
  images: string[];
};
export const legacyProducts: Product[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    slug: "pendrive-16gb",
    name: "Pendrive 16GB",
    description:
      "Pendrive automotivo com repertório organizado por estilo. Envio físico a combinar com a LF CDs.",
    type: "physical",
    price_cents: 6999,
    promotional_price_cents: null,
    capacity_gb: 16,
    compatibility: "Confirme a compatibilidade USB com o seu equipamento.",
    available: false,
    status: "draft",
    updated_at: null,
    images: [],
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    slug: "atualizacao-por-link",
    name: "Atualização por link",
    description:
      "Repertório digital para baixar e transferir para o seu pendrive.",
    type: "digital",
    price_cents: 2499,
    promotional_price_cents: null,
    capacity_gb: null,
    compatibility: "Requer dispositivo para baixar e transferir os arquivos.",
    available: false,
    status: "draft",
    updated_at: null,
    images: [],
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    slug: "atualizacao-assistida",
    name: "Atualização por e-mail / presencial",
    description:
      "Atendimento para atualizar seu repertório. Consulte a modalidade de entrega disponível.",
    type: "update",
    price_cents: 2999,
    promotional_price_cents: null,
    capacity_gb: null,
    compatibility: "Consulte o atendimento antes de escolher esta modalidade.",
    available: false,
    status: "draft",
    updated_at: null,
    images: [],
  },
];
export const money = (cents: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    cents / 100,
  );
export const whatsapp = (
  message = "Olá! Quero saber mais sobre os repertórios da LF CDs.",
) => `https://wa.me/5589994007120?text=${encodeURIComponent(message)}`;
