import Image from "next/image";
import type { Tour } from "../data/tours";

export default function CompanyLogo({
  company,
  logo,
}: Pick<Tour, "company" | "logo">) {
  if (logo) {
    return (
      <Image
        src={logo}
        alt=""
        width={44}
        height={44}
        className="size-11 shrink-0 rounded-lg object-contain"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-bp-sunken text-xs font-semibold text-bp-accent"
    >
      {company
        .split(" ")
        .map((word) => word[0])
        .join("")}
    </span>
  );
}
