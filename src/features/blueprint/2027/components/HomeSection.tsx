import type { ReactNode } from "react";
import Link from "next/link";
import { BLUEPRINT_2027_PATH } from "../constants";

export default function HomeSection({
  title,
  link,
  children,
}: {
  title: string;
  link?: { page: string; label: string };
  children: ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-md font-semibold leading-tight tracking-[-0.02em]">
          {title}
        </h2>
        {link && (
          <Link
            href={`${BLUEPRINT_2027_PATH}/${link.page}`}
            className="text-xs font-semibold text-bp-accent"
          >
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
