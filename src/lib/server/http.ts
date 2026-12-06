import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { HttpError, adminDb } from "./db";
import { siteUrl } from "./env";
export function sameOrigin(req: Request) {
  if (req.headers.get("origin") !== siteUrl())
    throw new HttpError(403, "Origem da requisição não permitida.");
}
export async function limited(key: string, limit: number, seconds = 60) {
  const { data, error } = await adminDb().rpc("consume_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_seconds: seconds,
  });
  if (error) throw new HttpError(503, "Serviço temporariamente indisponível.");
  if (!data)
    throw new HttpError(429, "Muitas tentativas. Aguarde e tente novamente.");
}
export async function body(req: Request) {
  if (Number(req.headers.get("content-length") || 0) > 16384)
    throw new HttpError(413, "Solicitação muito grande.");
  const reader = req.body?.getReader();
  if (!reader) throw new HttpError(400, "JSON inválido.");
  const decoder = new TextDecoder();
  let raw = "",
    bytes = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > 16384) {
        await reader.cancel();
        throw new HttpError(413, "Solicitação muito grande.");
      }
      raw += decoder.decode(chunk.value, { stream: true });
    }
    raw += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpError(400, "JSON inválido.");
  }
}
export function failure(error: unknown) {
  if (error instanceof HttpError)
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  if (error instanceof ZodError)
    return NextResponse.json(
      { error: "Confira os campos informados." },
      { status: 400 },
    );
  console.error(
    "operation_failed",
    error instanceof Error ? error.name : "unknown",
  );
  return NextResponse.json(
    {
      error: "Não foi possível concluir. Tente novamente ou fale com a LF CDs.",
    },
    { status: 503 },
  );
}
