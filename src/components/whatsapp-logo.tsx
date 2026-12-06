import Image from "next/image";

export function WhatsAppLogo({
  size = 20,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src="/social/whatsapp.png"
      alt=""
      width={size}
      height={size}
      className={`whatsapp-logo ${className ?? ""}`}
    />
  );
}
