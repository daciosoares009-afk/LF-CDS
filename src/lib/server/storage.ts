import "server-only";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { required } from "./env";
export const r2 = () =>
  new S3Client({
    region: "auto",
    endpoint: `https://${required("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: required("R2_ACCESS_KEY_ID"),
      secretAccessKey: required("R2_SECRET_ACCESS_KEY"),
    },
  });
export async function signedDownload(key: string) {
  return getSignedUrl(
    r2(),
    new GetObjectCommand({
      Bucket: required("R2_BUCKET"),
      Key: key,
      ResponseContentDisposition:
        'attachment; filename="LF-CDs-repertorio.zip"',
      ResponseContentType: "application/zip",
    }),
    { expiresIn: 120 },
  );
}
export async function signedUpload(key: string, checksum: string) {
  return getSignedUrl(
    r2(),
    new PutObjectCommand({
      Bucket: required("R2_BUCKET"),
      Key: key,
      ContentType: "application/zip",
      ChecksumSHA256: Buffer.from(checksum, "hex").toString("base64"),
    }),
    { expiresIn: 300 },
  );
}
export async function inspectObject(key: string) {
  return r2().send(
    new HeadObjectCommand({
      Bucket: required("R2_BUCKET"),
      Key: key,
      ChecksumMode: "ENABLED",
    }),
  );
}
