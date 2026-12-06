"use client";
import { useMemo, useSyncExternalStore } from "react";
import { CART_KEY, parseCart } from "@/lib/cart";
let memory = "[]";
const eventName = "lf-cart-change";
function subscribe(listener: () => void) {
  window.addEventListener(eventName, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(eventName, listener);
    window.removeEventListener("storage", listener);
  };
}
function snapshot() {
  try {
    return localStorage.getItem(CART_KEY) || memory;
  } catch {
    return memory;
  }
}
export function useCart() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  return useMemo(() => parseCart(raw), [raw]);
}
export function updateCart(ids: string[]) {
  memory = JSON.stringify(parseCart(JSON.stringify(ids)));
  try {
    localStorage.setItem(CART_KEY, memory);
  } catch {
    /* Keep the cart in memory if browser storage is unavailable. */
  }
  window.dispatchEvent(new Event(eventName));
}
