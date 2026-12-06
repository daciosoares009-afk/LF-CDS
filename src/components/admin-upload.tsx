"use client";
import { useState } from "react";
export function AdminUpload({
  products,
}: {
  products: { id: string; name: string }[];
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <form
      className="admin-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const file = f.get("file");
        if (!(file instanceof File) || !file.size) return;
        if (file.size > 5 * 1024 ** 3) {
          setMessage(
            "Arquivos acima de 5 GiB exigem envio multipart pelo operador.",
          );
          return;
        }
        setBusy(true);
        setMessage("Autorizando upload…");
        try {
          const res = await fetch("/api/admin/uploads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              productId: f.get("productId"),
              version: f.get("version"),
              bytes: file.size,
              sha256: f.get("sha256"),
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error);
          const url = new URL(data.url);
          if (
            url.protocol !== "https:" ||
            !url.hostname.endsWith(".r2.cloudflarestorage.com")
          )
            throw new Error("Destino de upload inválido.");
          setMessage(
            "Enviando diretamente ao armazenamento. Mantenha esta página aberta.",
          );
          const upload = await fetch(url.href, {
            method: "PUT",
            headers: {
              "Content-Type": "application/zip",
              "x-amz-checksum-sha256": data.checksumBase64,
            },
            body: file,
          });
          if (!upload.ok)
            throw new Error(
              "Upload recusado pelo armazenamento. Verifique CORS, checksum e a conexão.",
            );
          setMessage(
            `Arquivo enviado. Versão ${data.versionId} em quarentena. Execute a varredura e o procedimento de publicação em docs/STORAGE.md.`,
          );
        } catch (e) {
          setMessage(e instanceof Error ? e.message : "Falha no upload.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        Produto
        <select name="productId" required>
          {products.map((p) => (
            <option value={p.id} key={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Identificação da versão
        <input
          name="version"
          pattern="[a-zA-Z0-9._-]{1,60}"
          required
          maxLength={60}
        />
      </label>
      <label>
        Arquivo ZIP (até 5 GiB)
        <input name="file" type="file" accept=".zip,application/zip" required />
      </label>
      <label>
        SHA-256 do arquivo
        <input
          name="sha256"
          pattern="[a-f0-9]{64}"
          required
          minLength={64}
          maxLength={64}
        />
      </label>
      <p>
        Calcule o SHA-256 localmente com Get-FileHash no PowerShell. O arquivo
        ficará em quarentena até a verificação de integridade, direitos e
        varredura.
      </p>
      <button className="button secondary" disabled={busy || !products.length}>
        {busy ? "Enviando…" : "Enviar arquivo privado"}
      </button>
      {message && (
        <p className="form-message" role="status">
          {message}
        </p>
      )}
    </form>
  );
}
