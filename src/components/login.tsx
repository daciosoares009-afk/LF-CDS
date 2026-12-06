"use client";
import { useState } from "react";
export function LoginForm() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setMessage("");
        const email = String(new FormData(e.currentTarget).get("email"));
        try {
          const res = await fetch("/api/auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          });
          const data = await res.json();
          setMessage(data.message || data.error);
        } catch {
          setMessage("Não foi possível enviar o link. Tente novamente.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label htmlFor="email">Seu e-mail</label>
      <input
        name="email"
        id="email"
        type="email"
        required
        maxLength={254}
        autoComplete="email"
        placeholder="voce@exemplo.com"
      />
      <button className="button" disabled={busy}>
        {busy ? "Enviando…" : "Receber link de acesso"}
      </button>
      {message && (
        <p className="form-message" role="status">
          {message}
        </p>
      )}
    </form>
  );
}
