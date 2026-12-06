"use client";
import { useState } from "react";
export function ProfileForm({ name }: { name: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="form-panel"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          const res = await fetch("/api/profile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: new FormData(e.currentTarget).get("name"),
            }),
          });
          const data = await res.json();
          setMessage(data.message || data.error);
        } catch {
          setMessage("Não foi possível salvar.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label htmlFor="name">Nome</label>
      <input
        id="name"
        name="name"
        defaultValue={name}
        autoComplete="name"
        maxLength={120}
      />
      <button className="button secondary" disabled={busy}>
        {busy ? "Salvando…" : "Salvar perfil"}
      </button>
      {message && (
        <p role="status" className="form-message">
          {message}
        </p>
      )}
    </form>
  );
}
