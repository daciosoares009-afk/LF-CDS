"use client";
import Link from "next/link";
import { ShoppingCart, Check } from "lucide-react";
import { useCart, updateCart } from "./cart-store";
import { MAX_CART_ITEMS } from "@/lib/cart";
export function AddToCart({ productId }: { productId: string }) {
  const ids = useCart();
  const added = ids.includes(productId);
  if (added)
    return (
      <Link className="button secondary" href="/carrinho">
        <Check size={18} /> Ver no carrinho
      </Link>
    );
  return (
    <button
      className="button"
      disabled={ids.length >= MAX_CART_ITEMS}
      onClick={() => updateCart([...ids, productId])}
    >
      <ShoppingCart size={18} />
      {ids.length >= MAX_CART_ITEMS
        ? "Carrinho completo"
        : "Adicionar ao carrinho"}
    </button>
  );
}
