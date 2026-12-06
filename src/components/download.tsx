"use client";
import { useState } from "react";
export function DownloadButton({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <button
        className="button secondary"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            const res = await fetch("/api/downloads", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ entitlementId: id }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            const url = new URL(data.url);
            if (
              url.protocol !== "https:" ||
              !url.hostname.endsWith(".r2.cloudflarestorage.com")
            )
              throw new Error("Link inválido.");
            window.location.assign(url.href);
          } catch (e) {
            setError(e instanceof Error ? e.message : "Falha no download.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Preparando…" : "Baixar repertório"}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
