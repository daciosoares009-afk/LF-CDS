"use client";
import { useState } from "react";
export function AdminOrderActions() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="admin-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const action = f.get("action");
        const payload =
          action === "resend"
            ? { action, orderId: f.get("orderId"), reason: f.get("reason") }
            : {
                action,
                orderId: f.get("orderId"),
                carrier: f.get("carrier"),
                tracking: f.get("tracking"),
                status: f.get("status"),
              };
        setBusy(true);
        try {
          const res = await fetch("/api/admin/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          setMessage(data.message || data.error);
        } catch {
          setMessage("Não foi possível registrar a ação.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        ID completo do pedido
        <input name="orderId" required />
      </label>
      <label>
        Ação
        <select name="action">
          <option value="resend">Reenviar e-mail do status atual</option>
          <option value="shipment">Atualizar envio físico</option>
        </select>
      </label>
      <label>
        Justificativa para reenvio
        <input name="reason" maxLength={500} />
      </label>
      <label>
        Transportadora
        <input name="carrier" maxLength={100} />
      </label>
      <label>
        Código de rastreio
        <input name="tracking" maxLength={100} />
      </label>
      <label>
        Etapa de entrega
        <select name="status">
          <option value="preparing">Em preparação</option>
          <option value="shipped">Enviado</option>
          <option value="delivered">Entregue</option>
          <option value="returned">Devolvido</option>
        </select>
      </label>
      <button className="button secondary" disabled={busy}>
        {busy ? "Registrando…" : "Registrar ação"}
      </button>
      {message && (
        <p role="status" className="form-message">
          {message}
        </p>
      )}
    </form>
  );
}
