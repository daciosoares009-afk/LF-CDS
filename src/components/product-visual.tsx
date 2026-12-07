"use client";
import Image from "next/image";
import { useState } from "react";
import { Usb, Download, Headphones } from "lucide-react";
import type { Product } from "@/lib/catalog";
export function ProductVisual({
  product,
  detail = false,
}: {
  product: Product;
  detail?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = product.images[0];
  const image =
    src &&
    /^\/products\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(src) &&
    !failed;
  const Icon =
    product.type === "physical"
      ? Usb
      : product.type === "digital"
        ? Download
        : Headphones;
  return (
    <div className="product-visual">
      {image ? (
        <Image
          className="product-photo"
          src={src}
          alt={product.name}
          width={600}
          height={600}
          sizes={
            detail
              ? "(max-width: 760px) 90vw, 45vw"
              : "(max-width: 760px) 125px, (max-width: 960px) 30vw, (max-width: 1240px) 28vw, 360px"
          }
          onError={() => setFailed(true)}
        />
      ) : (
        <>
          <Icon size={detail ? 160 : 84} strokeWidth={1} />
          <span>
            {detail
              ? "Fotografia do produto ainda não fornecida"
              : product.type === "physical"
                ? "Pendrive físico"
                : product.type === "digital"
                  ? "Repertório digital"
                  : "Atualização assistida"}
          </span>
        </>
      )}
    </div>
  );
}
