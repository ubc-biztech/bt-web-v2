import type { ReactNode } from "react";
import PersonAvatar from "./PersonAvatar";

export default function PersonIdentity({
  name,
  subtitle,
  children,
}: {
  name: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <PersonAvatar name={name} />
      <div>
        {children ?? (
          <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
            {name}
          </h3>
        )}
        <p className="text-xs leading-[1.45] text-bp-muted">{subtitle}</p>
      </div>
    </div>
  );
}
