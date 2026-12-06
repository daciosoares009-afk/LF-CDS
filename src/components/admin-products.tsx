"use client";
import { useState } from "react";
import { categories, type Product } from "@/lib/catalog";
type AdminProduct = Product & {
  rights_confirmed: boolean;
  product_categories?: { category_id: string }[];
};
export function AdminProducts({ products }: { products: AdminProduct[] }) {
  const [selected, setSelected] = useState<AdminProduct | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <label htmlFor="edit-product">Editar um produto ou cadastrar</label>
      <select
        id="edit-product"
        onChange={(e) => {
          setSelected(products.find((p) => p.id === e.target.value) || null);
          setMessage("");
        }}
      >
        <option value="">Novo produto</option>
        {products.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name} · {p.status}
          </option>
        ))}
      </select>
      <form
        key={selected?.id || "new"}
        className="admin-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const cents = (name: string) =>
            Math.round(Number(String(f.get(name)).replace(",", ".")) * 100);
          const payload = {
            ...(selected ? { id: selected.id } : {}),
            slug: f.get("slug"),
            name: f.get("name"),
            description: f.get("description"),
            type: f.get("type"),
            price_cents: cents("price"),
            promotional_price_cents: f.get("promotion")
              ? cents("promotion")
              : null,
            capacity_gb: f.get("capacity") ? Number(f.get("capacity")) : null,
            compatibility: f.get("compatibility"),
            available: f.get("available") === "on",
            status: f.get("status"),
            rights_confirmed: f.get("rights") === "on",
            images: String(f.get("images") || "")
              .split("\n")
              .map((value) => value.trim())
              .filter(Boolean),
            categories: f.getAll("categories"),
          };
          setBusy(true);
          try {
            const res = await fetch("/api/admin/products", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            const data = await res.json();
            setMessage(data.message || data.error);
          } catch {
            setMessage("Falha ao salvar o produto.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Nome
          <input
            name="name"
            required
            maxLength={150}
            defaultValue={selected?.name}
          />
        </label>
        <label>
          URL amigável
          <input
            name="slug"
            required
            pattern="[a-z0-9-]+"
            defaultValue={selected?.slug}
          />
        </label>
        <label>
          Descrição
          <textarea
            name="description"
            maxLength={5000}
            defaultValue={selected?.description}
          />
        </label>
        <label>
          Modalidade
          <select name="type" defaultValue={selected?.type || "digital"}>
            <option value="digital">Digital</option>
            <option value="physical">Pendrive físico</option>
            <option value="update">Atualização</option>
            <option value="combo">Combo</option>
          </select>
        </label>
        <label>
          Preço em reais
          <input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            required
            defaultValue={selected ? selected.price_cents / 100 : ""}
          />
        </label>
        <label>
          Preço promocional em reais (opcional)
          <input
            name="promotion"
            type="number"
            min="0.01"
            step="0.01"
            defaultValue={
              selected?.promotional_price_cents
                ? selected.promotional_price_cents / 100
                : ""
            }
          />
        </label>
        <label>
          Capacidade em GB (opcional)
          <input
            name="capacity"
            type="number"
            min="1"
            step="1"
            defaultValue={selected?.capacity_gb || ""}
          />
        </label>
        <label>
          Compatibilidade
          <textarea
            name="compatibility"
            defaultValue={selected?.compatibility}
          />
        </label>
        <label>
          Status
          <select name="status" defaultValue={selected?.status || "draft"}>
            <option value="draft">Rascunho</option>
            <option value="published">Publicado</option>
            <option value="archived">Desativado</option>
          </select>
        </label>
        <label>
          Imagens do produto (um caminho por linha)
          <textarea
            name="images"
            defaultValue={selected?.images.join("\n") || ""}
            placeholder="/products/nome-do-produto.webp"
          />
        </label>
        <p>
          Use fotografias autorizadas em public/products. Caminhos externos e
          SVG não são aceitos.
        </p>
        <fieldset>
          <legend>Categorias musicais do produto</legend>
          <div className="category-checks">
            {categories.map((category) => (
              <label key={category.id}>
                <input
                  type="checkbox"
                  name="categories"
                  value={category.id}
                  defaultChecked={selected?.product_categories?.some(
                    (c) => c.category_id === category.id,
                  )}
                />
                {category.name}
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          <input
            style={{ width: 20, minHeight: 20 }}
            type="checkbox"
            name="available"
            defaultChecked={selected?.available}
          />{" "}
          Disponível
        </label>
        <label>
          <input
            style={{ width: 20, minHeight: 20 }}
            type="checkbox"
            name="rights"
            defaultChecked={selected?.rights_confirmed}
          />{" "}
          Autorizações dos titulares verificadas e condições comerciais
          aprovadas
        </label>
        <button className="button" disabled={busy}>
          {busy ? "Salvando…" : "Salvar produto"}
        </button>
        {message && (
          <p role="status" className="form-message">
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
