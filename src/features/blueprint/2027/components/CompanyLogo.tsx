import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Tour } from "../data/tours";

export default function CompanyLogo({
  company,
  logo,
  className,
}: Pick<Tour, "company" | "logo"> & { className?: string }) {
  if (logo) {
    return (
      <Image
        src={logo}
        alt=""
        width={44}
        height={44}
        className={cn("size-11 shrink-0 rounded-lg object-contain", className)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-lg bg-bp-sunken text-xs font-semibold text-bp-accent",
        className,
      )}
    >
      {company
        .split(" ")
        .map((word) => word[0])
        .join("")}
    </span>
  );
}
