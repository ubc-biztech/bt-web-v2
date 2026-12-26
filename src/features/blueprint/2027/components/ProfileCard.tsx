import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { SURFACE } from "../constants";

export default function ProfileCard({
  title,
  rows,
  children,
}: {
  title: string;
  rows?: Record<string, string>;
  children?: ReactNode;
}) {
  return (
    <section className={cn("rounded-2xl px-4 py-3.5", SURFACE)}>
      <h2 className="text-[12px] font-medium text-bp-muted">{title}</h2>
      {rows && (
        <dl className="divide-y divide-bp-border text-xs leading-[1.45]">
          {Object.entries(rows).map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 py-2.5">
              <dt className="text-bp-muted">{label}</dt>
              <dd className="min-w-0 break-words text-right font-medium">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </section>
  );
}
