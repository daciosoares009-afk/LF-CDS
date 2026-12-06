import { it, expect } from "vitest";
import { parseCart, MAX_CART_ITEMS } from "../src/lib/cart";
it("o carrinho só armazena IDs válidos e elimina repetição e preços adulterados", () => {
  const id = "22222222-2222-4222-8222-222222222222";
  expect(
    parseCart(JSON.stringify([id, id, { id, price: 1 }, "invalid"])),
  ).toEqual([id]);
  expect(parseCart("invalid")).toEqual([]);
  expect(parseCart('{"price":1}')).toEqual([]);
});
it("limita a seleção para evitar payloads abusivos", () => {
  const ids = Array.from(
    { length: 25 },
    (_, i) => `${String(i).padStart(8, "0")}-1111-4111-8111-111111111111`,
  );
  expect(parseCart(JSON.stringify(ids))).toHaveLength(MAX_CART_ITEMS);
});
