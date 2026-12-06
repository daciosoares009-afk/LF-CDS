"use client";
import { useRef, useState } from "react";
export function Checkout({
  productId,
  productIds,
  enabled,
}: {
  productId?: string;
  productIds?: string[];
  enabled: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestKey = useRef<string | null>(null);
  async function buy() {
    setBusy(true);
    setError("");
    try {
      const key = requestKey.current ?? crypto.randomUUID();
      requestKey.current = key;
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": key },
        body: JSON.stringify(productIds ? { productIds } : { productId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      const url = new URL(result.url);
      if (
        url.protocol !== "https:" ||
        !["www.mercadopago.com.br", "sandbox.mercadopago.com.br"].includes(
          url.hostname,
        )
      )
        throw new Error("Checkout não autorizado.");
      window.location.assign(url.href);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Não foi possível abrir o checkout.",
      );
      setBusy(false);
    }
  }
  return (
    <>
      <button className="button" disabled={!enabled || busy} onClick={buy}>
        {busy
          ? "Abrindo checkout…"
          : enabled
            ? "Comprar com segurança"
            : "Venda online indisponível"}
      </button>
      {error && (
        <p role="alert" className="form-message">
          {error}
        </p>
      )}
    </>
  );
}
