import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import QRCode from "qrcode";
import PassCard from "./PassCard";

export default function QrPass({
  name,
  code,
  type,
  action,
}: {
  name: string;
  code: string;
  type: "Attendee" | "Partner";
  action?: ReactNode;
}) {
  const { data: qrCode } = useQuery({
    queryKey: ["blueprint-2027", "qr", code],
    queryFn: () =>
      QRCode.toDataURL(code, {
        width: 448,
        margin: 1,
        color: { dark: "#0c1322" },
      }),
  });

  return (
    <PassCard
      subtitle="January 28–30, 2027"
      footer={
        <>
          {action ?? "Active pass"}
          <span>{type}</span>
        </>
      }
    >
      <div className="flex flex-col items-center py-8 text-center">
        <p className="text-[12px] font-medium uppercase">{type} pass</p>
        <h2 className="mt-1.5 text-xl font-semibold leading-[1.1] tracking-[-0.03em]">
          {name}
        </h2>
        <div className="my-1.5 size-56">
          {qrCode && (
            <Image
              src={qrCode}
              alt={`QR code for pass ${code}`}
              width={224}
              height={224}
              unoptimized
            />
          )}
        </div>
        <p className="text-xs font-semibold text-bp-muted">{code}</p>
      </div>
    </PassCard>
  );
}
