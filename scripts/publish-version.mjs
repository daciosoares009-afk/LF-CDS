// Run only after scanning the exact ZIP and verifying its licensing.
// node --env-file=.env.local scripts/publish-version.mjs VERSION_UUID SCAN_RECEIPT
import { createClient } from "@supabase/supabase-js";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { createHash } from "node:crypto";
const [versionId, receipt] = process.argv.slice(2);
if (!/^[a-f0-9-]{36}$/.test(versionId || "") || !receipt || receipt.length < 20)
  throw new Error(
    "Informe VERSION_UUID e comprovante de varredura com pelo menos 20 caracteres.",
  );
const required = (name) => {
  if (!process.env[name]) throw new Error(`Configuração ausente: ${name}`);
  return process.env[name];
};
const db = createClient(
  required("NEXT_PUBLIC_SUPABASE_URL"),
  required("SUPABASE_SERVICE_ROLE_KEY"),
  { auth: { persistSession: false } },
);
const { data: version, error } = await db
  .from("repertoire_versions")
  .select("object_key,sha256,bytes,status")
  .eq("id", versionId)
  .single();
if (error || !version || version.status !== "quarantine")
  throw new Error("Versão não encontrada ou fora da quarentena.");
const client = new S3Client({
  region: "auto",
  endpoint: `https://${required("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: required("R2_ACCESS_KEY_ID"),
    secretAccessKey: required("R2_SECRET_ACCESS_KEY"),
  },
});
const object = await client.send(
  new GetObjectCommand({
    Bucket: required("R2_BUCKET"),
    Key: version.object_key,
  }),
);
const hash = createHash("sha256");
let bytes = 0;
for await (const chunk of object.Body) {
  hash.update(chunk);
  bytes += chunk.length;
}
const sha = hash.digest("hex");
if (sha !== version.sha256 || bytes !== Number(version.bytes))
  throw new Error("Integridade divergente. Publicação bloqueada.");
const { error: publishError } = await db.rpc("publish_version", {
  p_version_id: versionId,
  p_sha256: sha,
  p_bytes: bytes,
  p_scan_receipt: receipt,
});
if (publishError)
  throw new Error(
    "Publicação recusada. Verifique autorizações e registro da versão.",
  );
console.log("Versão verificada e publicada com registro de auditoria.");
