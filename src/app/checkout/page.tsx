import Link from "next/link";
import { getCatalog } from "@/lib/server/catalog";
import { CartView } from "@/components/cart-view";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Finalizar compra",
  robots: { index: false, follow: false },
};
export default async function Review() {
  const { products, configured } = await getCatalog();
  return (
    <main id="conteudo" className="shell section">
      <nav className="breadcrumbs" aria-label="Localização">
        <Link href="/carrinho">Carrinho</Link>
        <span>/</span>
        <span>Revisão da compra</span>
      </nav>
      <div className="page-heading">
        <p className="eyebrow">Checkout LF CDs</p>
        <h1>Finalize sua seleção</h1>
        <p>
          Confira os valores e a disponibilidade. O pagamento acontece no
          checkout hospedado do provedor.
        </p>
      </div>
      <CartView
        products={products}
        configured={configured}
        paymentsEnabled={process.env.PAYMENTS_ENABLED === "true"}
        review
      />
    </main>
  );
}
