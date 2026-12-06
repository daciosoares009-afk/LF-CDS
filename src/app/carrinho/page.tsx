import Link from "next/link";
import { getCatalog } from "@/lib/server/catalog";
import { CartView } from "@/components/cart-view";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Meu carrinho",
  robots: { index: false, follow: false },
};
export default async function Cart() {
  const { products, configured } = await getCatalog();
  return (
    <main id="conteudo" className="shell section">
      <nav className="breadcrumbs" aria-label="Localização">
        <Link href="/">Início</Link>
        <span>/</span>
        <span>Carrinho</span>
      </nav>
      <div className="page-heading">
        <p className="eyebrow">Sua seleção LF CDs</p>
        <h1>Meu carrinho</h1>
        <p>Confira os produtos antes de seguir para a compra.</p>
      </div>
      <CartView
        products={products}
        configured={configured}
        paymentsEnabled={process.env.PAYMENTS_ENABLED === "true"}
      />
    </main>
  );
}
