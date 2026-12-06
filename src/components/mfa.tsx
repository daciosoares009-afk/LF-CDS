"use client";
import { useRouter } from "next/navigation";
/* The QR is a data URI returned by Supabase, never rendered as raw HTML. */
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
export function MfaForm() {
  const router = useRouter();
  const [factor, setFactor] = useState("");
  const [qr, setQr] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function request(payload: object) {
    setBusy(true);
    try {
      const res = await fetch("/api/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      return data;
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Não foi possível verificar.",
      );
      return null;
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mfa">
      <h2>Autenticação de dois fatores</h2>
      <p>
        Use um aplicativo autenticador para proteger o acesso administrativo.
      </p>
      {!factor ? (
        <button
          className="button secondary"
          disabled={busy}
          onClick={async () => {
            const data = await request({ action: "enroll" });
            if (data) {
              setFactor(data.factorId);
              if (data.qr?.startsWith("data:image/")) setQr(data.qr);
            }
          }}
        >
          Configurar ou verificar segundo fator
        </button>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const data = await request({
              action: "verify",
              factorId: factor,
              code: new FormData(e.currentTarget).get("code"),
            });
            if (data) {
              setMessage(data.message);
              router.push("/admin");
              router.refresh();
            }
          }}
        >
          {qr && (
            <img
              src={qr}
              alt="QR code para cadastrar no aplicativo autenticador"
            />
          )}
          <label htmlFor="mfa-code">Código de seis dígitos</label>
          <input
            name="code"
            id="mfa-code"
            pattern="[0-9]{6}"
            inputMode="numeric"
            maxLength={6}
            required
            autoComplete="one-time-code"
          />
          <button className="button" disabled={busy}>
            Verificar código
          </button>
        </form>
      )}
      {message && (
        <p role="status" className="form-message">
          {message}
        </p>
      )}
    </div>
  );
}
